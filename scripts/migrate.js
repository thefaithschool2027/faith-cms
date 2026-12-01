/* Database migration & validation CLI for Neon PostgreSQL.
   Usage:
     npm run db:migrate    -> apply pending SQL migrations (uses DIRECT_URL, falls back to DATABASE_URL) and seed missing defaults
     npm run db:validate   -> verify connectivity, applied migrations, tables, and row counts (read-only)
   Developed by Syed Muhammad Tayyab */
require('../src/env').loadEnv();
const fs = require('fs');
const path = require('path');
const db = require('../src/db');

const MIGRATIONS_DIR = path.join(__dirname, '..', 'migrations');
const REQUIRED_TABLES = ['schema_migrations', 'content', 'admins', 'enquiries', 'media', 'activity'];

function getMigrationFiles() {
  if (!fs.existsSync(MIGRATIONS_DIR)) return [];
  return fs
    .readdirSync(MIGRATIONS_DIR)
    .filter(f => /^\d+_.*\.sql$/i.test(f))
    .sort();
}

function maskUrl(url) {
  try {
    const u = new URL(url);
    return `${u.protocol}//${u.hostname}${u.pathname}`;
  } catch {
    return '(invalid URL)';
  }
}

function splitSqlStatements(sql) {
  return sql
    .split('\n')
    .filter(line => !line.trim().startsWith('--'))
    .join('\n')
    .split(';')
    .map(s => s.trim())
    .filter(Boolean);
}

async function applySqlMigrations(queryFn) {
  await queryFn(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      version TEXT PRIMARY KEY,
      applied_at TIMESTAMPTZ NOT NULL DEFAULT now()
    )
  `);
  const appliedRows = await queryFn('SELECT version FROM schema_migrations');
  const applied = new Set(appliedRows.map(r => r.version));
  const files = getMigrationFiles();

  for (const file of files) {
    if (applied.has(file)) {
      console.log(`  [skip]  ${file} (already applied)`);
      continue;
    }
    const sql = fs.readFileSync(path.join(MIGRATIONS_DIR, file), 'utf8');
    const statements = splitSqlStatements(sql);
    await queryFn('BEGIN');
    try {
      for (const stmt of statements) {
        await queryFn(stmt);
      }
      await queryFn('INSERT INTO schema_migrations (version) VALUES ($1) ON CONFLICT (version) DO NOTHING', [file]);
      await queryFn('COMMIT');
      console.log(`  [apply] ${file}`);
    } catch (err) {
      await queryFn('ROLLBACK').catch(() => {});
      throw err;
    }
  }
}

async function validateTarget(queryFn, label) {
  console.log(`Validating ${label}...`);
  const versionRows = await queryFn('SELECT version() AS v');
  console.log(`  PostgreSQL: ${versionRows[0].v.split(',')[0]}`);

  const tableRows = await queryFn(
    `SELECT tablename FROM pg_tables WHERE schemaname = 'public'`
  );
  const existing = new Set(tableRows.map(r => r.tablename));
  const missing = REQUIRED_TABLES.filter(t => !existing.has(t));
  if (missing.length) {
    throw new Error(`Missing required tables: ${missing.join(', ')}. Run "npm run db:migrate" first.`);
  }

  const appliedRows = await queryFn('SELECT version, applied_at FROM schema_migrations ORDER BY version');
  const appliedSet = new Set(appliedRows.map(r => r.version));
  const pending = getMigrationFiles().filter(f => !appliedSet.has(f));
  console.log(`  Applied migrations: ${appliedRows.map(r => r.version).join(', ') || 'none'}`);
  if (pending.length) {
    throw new Error(`Pending migrations detected: ${pending.join(', ')}. Run "npm run db:migrate".`);
  }

  const counts = {};
  for (const t of ['content', 'admins', 'enquiries', 'media', 'activity']) {
    const [r] = await queryFn(`SELECT count(*)::int AS n FROM ${t}`);
    counts[t] = r.n;
  }
  console.log('  Table counts:', JSON.stringify(counts));

  const idxRows = await queryFn(
    `SELECT indexname FROM pg_indexes WHERE schemaname = 'public' AND indexname = 'enquiries_created_idx'`
  );
  if (!idxRows.length) {
    throw new Error('Missing index enquiries_created_idx.');
  }
  console.log('  Validation passed.');
}

async function main() {
  const validateOnly = process.argv.includes('--validate');
  const allowLocal = process.argv.includes('--local');
  const url = db.migrationConnectionString();

  if (!url && !allowLocal) {
    console.error(
      'No Neon PostgreSQL connection string found.\n' +
      'Set DIRECT_URL (preferred for migrations) or DATABASE_URL in .env.local or environment variables.\n' +
      'To validate the local development database instead, run: node scripts/migrate.js --validate --local'
    );
    process.exit(1);
  }

  if (url) {
    const usingDirect = !!process.env.DIRECT_URL;
    console.log(
      `Connecting to PostgreSQL (${usingDirect ? 'DIRECT_URL' : 'DATABASE_URL'}): ${maskUrl(url)}`
    );
    const pool = db.createPgPool(url, { max: 2 });
    const queryFn = async (text, params) => (await pool.query(text, params)).rows;
    try {
      if (validateOnly) {
        await validateTarget(queryFn, 'Neon / PostgreSQL');
      } else {
        await applySqlMigrations(queryFn);
        await db.seedDefaults({ query: queryFn });
        await validateTarget(queryFn, 'Neon / PostgreSQL');
      }
    } finally {
      await pool.end();
    }
    return;
  }

  // Local PGlite mode (--local)
  const localDir = process.env.PGLITE_DIR || path.join(__dirname, '..', '.data', 'pg');
  if (!fs.existsSync(localDir)) {
    console.error(`Local database directory not found at ${localDir}`);
    process.exit(1);
  }
  const { PGlite } = await import('@electric-sql/pglite');
  const pg = new PGlite(localDir);
  const queryFn = async (text, params) => (await pg.query(text, params)).rows;
  try {
    if (validateOnly) {
      await validateTarget(queryFn, `local PGlite (${localDir})`);
    } else {
      await applySqlMigrations(queryFn);
      await db.seedDefaults({ query: queryFn });
      await validateTarget(queryFn, `local PGlite (${localDir})`);
    }
  } finally {
    await pg.close();
  }
}

if (require.main === module) {
  main().catch(err => {
    console.error('Migration failed:', err.message);
    process.exit(1);
  });
}

module.exports = { applySqlMigrations, validateTarget, getMigrationFiles };
