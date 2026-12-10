/* The Faith School CMS — database layer
   Developed by Syed Muhammad Tayyab

   Production (Vercel): Neon PostgreSQL via pooled DATABASE_URL (and DIRECT_URL for migrations).
   Local development:   embedded PGlite (real Postgres in WASM) stored in ./.data/pg — no setup needed. */
const path = require('path');
const fs = require('fs');
const bcrypt = require('bcryptjs');
const seed = require('./seed.json');

let dbPromise = null;
let activeDb = null;
let mode = 'unknown';


function connectionString() {
  return (
    process.env.DATABASE_URL ||
    process.env.POSTGRES_URL ||
    process.env.POSTGRES_PRISMA_URL ||
    process.env.DIRECT_URL ||
    ''
  ).trim();
}

function migrationConnectionString() {
  return (
    process.env.DIRECT_URL ||
    process.env.DATABASE_URL ||
    process.env.POSTGRES_URL ||
    process.env.POSTGRES_PRISMA_URL ||
    ''
  ).trim();
}

function createPgPool(url, { max } = {}) {
  const { Pool } = require('pg');
  const local = /localhost|127\.0\.0\.1/.test(url) || /sslmode=disable/i.test(url);
  const pool = new Pool({
    connectionString: url,
    ssl: local ? false : { rejectUnauthorized: false },
    max: max || (process.env.VERCEL ? 2 : 5),
    idleTimeoutMillis: 10000,
    connectionTimeoutMillis: 10000,
    allowExitOnIdle: true,
  });
  // Prevent unhandled idle socket errors (e.g. Neon compute auto-suspend) from crashing the process.
  pool.on('error', err => {
    console.error('PostgreSQL pool error:', err.message);
  });
  return pool;
}

async function connect() {
  const url = connectionString();
  if (url) {
    const pool = createPgPool(url);
    mode = 'postgres';
    return {
      query: async (text, params) => (await pool.query(text, params)).rows,
      close: () => pool.end(),
    };
  }
  const { PGlite } = await import('@electric-sql/pglite');
  // Vercel's filesystem is read-only except /tmp — data there is temporary (demo only).
  const dir = process.env.VERCEL ? '/tmp/faith-pg' : (process.env.PGLITE_DIR || path.join(__dirname, '..', '.data', 'pg'));
  fs.mkdirSync(dir, { recursive: true });
  const pg = new PGlite(dir);
  mode = process.env.VERCEL ? 'temporary' : 'local';
  return {
    query: async (text, params) => (await pg.query(text, params)).rows,
    close: () => pg.close(),
  };
}

const SCHEMA = `
CREATE TABLE IF NOT EXISTS schema_migrations (
  version TEXT PRIMARY KEY,
  applied_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS content (
  key TEXT PRIMARY KEY,
  value JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_by TEXT
);
CREATE TABLE IF NOT EXISTS admins (
  id SERIAL PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL DEFAULT 'Administrator',
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'admin',
  must_change BOOLEAN NOT NULL DEFAULT false,
  last_login TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS enquiries (
  id SERIAL PRIMARY KEY,
  type TEXT NOT NULL DEFAULT 'admission',
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT,
  campus TEXT,
  class_name TEXT,
  message TEXT,
  status TEXT NOT NULL DEFAULT 'new',
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS media (
  id SERIAL PRIMARY KEY,
  url TEXT NOT NULL,
  name TEXT,
  size INTEGER,
  storage TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS activity (
  id SERIAL PRIMARY KEY,
  actor TEXT,
  action TEXT NOT NULL,
  detail TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS enquiries_created_idx ON enquiries (created_at DESC);
`;

async function seedDefaults(db) {
  // Seed any content section that does not exist yet (safe under concurrent cold starts).
  const have = new Set((await db.query('SELECT key FROM content')).map(r => r.key));
  for (const [key, value] of Object.entries(seed)) {
    if (!have.has(key)) {
      await db.query(
        'INSERT INTO content (key, value, updated_by) VALUES ($1, $2, $3) ON CONFLICT (key) DO NOTHING',
        [key, JSON.stringify(value), 'seed']
      );
    }
  }
  // First admin account (created only when the admins table has zero accounts).
  const admins = await db.query('SELECT count(*)::int AS n FROM admins');
  if (!admins[0].n) {
    const email = (process.env.ADMIN_EMAIL || 'admin@thefaithschool.com').toLowerCase().trim();
    const pass = process.env.ADMIN_PASSWORD || 'FaithAdmin@123';
    const hash = await bcrypt.hash(pass, 10);
    await db.query(
      'INSERT INTO admins (email, name, password_hash, role, must_change) VALUES ($1, $2, $3, $4, $5) ON CONFLICT (email) DO NOTHING',
      [email, process.env.ADMIN_NAME || 'Super Admin', hash, 'super', !process.env.ADMIN_PASSWORD]
    );
  }
}

async function migrate(db) {
  for (const stmt of SCHEMA.split(';').map(s => s.trim()).filter(Boolean)) await db.query(stmt);
  await db.query(
    'INSERT INTO schema_migrations (version) VALUES ($1) ON CONFLICT (version) DO NOTHING',
    ['001_initial_schema.sql']
  );
  await seedDefaults(db);
}

async function getDb() {
  if (!dbPromise) {
    dbPromise = (async () => {
      const db = await connect();
      await migrate(db);
      activeDb = db;
      return db;
    })();
    dbPromise.catch(() => {
      dbPromise = null;
      activeDb = null;
    });
  }
  return dbPromise;
}

async function closeDb() {
  if (activeDb && typeof activeDb.close === 'function') {
    await activeDb.close();
  }
  activeDb = null;
  dbPromise = null;
}

async function query(text, params) { return (await getDb()).query(text, params); }

/* ---- content with a short in-memory cache (each serverless instance) ---- */
let cache = null, cacheAt = 0;
const TTL = Number(process.env.CONTENT_CACHE_MS || 5000);

async function getAllContent(fresh = false) {
  if (!fresh && cache && Date.now() - cacheAt < TTL) return cache;
  const rows = await query('SELECT key, value FROM content');
  const out = JSON.parse(JSON.stringify(seed));            // defaults first, so new fields always exist
  for (const r of rows) out[r.key] = deepMerge(out[r.key], typeof r.value === 'string' ? JSON.parse(r.value) : r.value);
  cache = out; cacheAt = Date.now();
  return out;
}

function deepMerge(base, over) {
  if (Array.isArray(over) || typeof over !== 'object' || over === null) return over === undefined ? base : over;
  const res = { ...(base && typeof base === 'object' && !Array.isArray(base) ? base : {}) };
  for (const [k, v] of Object.entries(over)) res[k] = deepMerge(res[k], v);
  return res;
}

async function saveContent(key, value, actor) {
  await query(`INSERT INTO content (key, value, updated_at, updated_by) VALUES ($1, $2, now(), $3)
               ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = now(), updated_by = EXCLUDED.updated_by`,
    [key, JSON.stringify(value), actor || null]);
  cache = null;
}

async function log(actor, action, detail) {
  try { await query('INSERT INTO activity (actor, action, detail) VALUES ($1, $2, $3)', [actor || null, action, detail || null]); } catch (e) { /* non-fatal */ }
}

function dbMode() { return mode; }

module.exports = {
  getDb,
  closeDb,
  query,
  getAllContent,
  saveContent,
  log,
  dbMode,
  seed,
  seedDefaults,
  connectionString,
  migrationConnectionString,
  createPgPool,
  clearCache: () => { cache = null; },
};
