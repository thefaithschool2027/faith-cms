/* Non-destructive migration of existing local PGlite data (./.data/pg) to Neon PostgreSQL.
   - Preserves all existing content, admin accounts (including password hashes), enquiries, media, and activity logs.
   - Preserves IDs and resets PostgreSQL SERIAL sequences.
   - Never deletes, resets, or overwrites existing records in Neon (uses ON CONFLICT DO NOTHING).
   Usage: npm run db:migrate-local
   Developed by Syed Muhammad Tayyab */
require('../src/env').loadEnv();
const fs = require('fs');
const path = require('path');
const db = require('../src/db');
const { applySqlMigrations, validateTarget } = require('./migrate');

async function resetSequence(queryFn, table) {
  await queryFn(
    `SELECT setval(pg_get_serial_sequence($1, 'id'), COALESCE((SELECT MAX(id) FROM ${table}), 1), (SELECT COUNT(*) > 0 FROM ${table}))`,
    [table]
  );
}

async function main() {
  const url = db.migrationConnectionString();
  if (!url) {
    console.error(
      'Missing DIRECT_URL or DATABASE_URL.\n' +
      'Add your Neon DIRECT_URL and DATABASE_URL to .env.local before running npm run db:migrate-local.'
    );
    process.exit(1);
  }

  const localDir = process.env.PGLITE_DIR || path.join(__dirname, '..', '.data', 'pg');
  if (!fs.existsSync(localDir)) {
    console.error(`No local database found at ${localDir}. Nothing to migrate from local storage.`);
    process.exit(1);
  }

  const { PGlite } = await import('@electric-sql/pglite');
  const localPg = new PGlite(localDir);
  const pool = db.createPgPool(url, { max: 2 });
  const targetQuery = async (text, params) => (await pool.query(text, params)).rows;

  try {
    console.log('1. Applying schema migrations to Neon...');
    await applySqlMigrations(targetQuery);

    console.log('2. Reading existing records from local database...');
    const contentRows = (await localPg.query('SELECT key, value, updated_at, updated_by FROM content ORDER BY key')).rows;
    const adminRows = (await localPg.query('SELECT id, email, name, password_hash, role, must_change, last_login, created_at FROM admins ORDER BY id')).rows;
    const enquiryRows = (await localPg.query('SELECT id, type, name, phone, email, campus, class_name, message, status, notes, created_at FROM enquiries ORDER BY id')).rows;
    const mediaRows = (await localPg.query('SELECT id, url, name, size, storage, created_at FROM media ORDER BY id')).rows;
    const activityRows = (await localPg.query('SELECT id, actor, action, detail, created_at FROM activity ORDER BY id')).rows;

    console.log(
      `   Found: ${contentRows.length} content sections, ${adminRows.length} admins, ` +
      `${enquiryRows.length} enquiries, ${mediaRows.length} media items, ${activityRows.length} activity logs.`
    );

    console.log('3. Copying records to Neon (non-destructive)...');
    let inserted = { content: 0, admins: 0, enquiries: 0, media: 0, activity: 0 };

    await targetQuery('BEGIN');
    try {
      for (const r of contentRows) {
        const res = await targetQuery(
          `INSERT INTO content (key, value, updated_at, updated_by)
           VALUES ($1, $2, $3, $4)
           ON CONFLICT (key) DO NOTHING
           RETURNING key`,
          [r.key, JSON.stringify(r.value), r.updated_at, r.updated_by]
        );
        if (res.length) inserted.content++;
      }

      for (const r of adminRows) {
        const res = await targetQuery(
          `INSERT INTO admins (id, email, name, password_hash, role, must_change, last_login, created_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
           ON CONFLICT (email) DO NOTHING
           RETURNING id`,
          [r.id, r.email, r.name, r.password_hash, r.role, r.must_change, r.last_login, r.created_at]
        );
        if (res.length) inserted.admins++;
      }

      for (const r of enquiryRows) {
        const res = await targetQuery(
          `INSERT INTO enquiries (id, type, name, phone, email, campus, class_name, message, status, notes, created_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
           ON CONFLICT (id) DO NOTHING
           RETURNING id`,
          [r.id, r.type, r.name, r.phone, r.email, r.campus, r.class_name, r.message, r.status, r.notes, r.created_at]
        );
        if (res.length) inserted.enquiries++;
      }

      for (const r of mediaRows) {
        const res = await targetQuery(
          `INSERT INTO media (id, url, name, size, storage, created_at)
           VALUES ($1, $2, $3, $4, $5, $6)
           ON CONFLICT (id) DO NOTHING
           RETURNING id`,
          [r.id, r.url, r.name, r.size, r.storage, r.created_at]
        );
        if (res.length) inserted.media++;
      }

      for (const r of activityRows) {
        const res = await targetQuery(
          `INSERT INTO activity (id, actor, action, detail, created_at)
           VALUES ($1, $2, $3, $4, $5)
           ON CONFLICT (id) DO NOTHING
           RETURNING id`,
          [r.id, r.actor, r.action, r.detail, r.created_at]
        );
        if (res.length) inserted.activity++;
      }

      for (const table of ['admins', 'enquiries', 'media', 'activity']) {
        await resetSequence(targetQuery, table);
      }

      await targetQuery('COMMIT');
    } catch (err) {
      await targetQuery('ROLLBACK').catch(() => {});
      throw err;
    }

    // Ensure any newly introduced seed sections or initial admin exist if still missing.
    await db.seedDefaults({ query: targetQuery });

    console.log('   Inserted new rows:', JSON.stringify(inserted));
    const localMedia = mediaRows.filter(m => m.storage === 'local' || String(m.url || '').startsWith('/uploads/'));
    if (localMedia.length) {
      console.warn(
        `\nWARNING: ${localMedia.length} media item(s) reference local /uploads/ files. ` +
        'Local uploads do not exist on Vercel; re-upload them in Admin -> Media Library after connecting Vercel Blob.'
      );
    }

    await validateTarget(targetQuery, 'Neon / PostgreSQL');
    console.log('\nLocal-to-Neon migration completed successfully.');
  } finally {
    await localPg.close().catch(() => {});
    await pool.end().catch(() => {});
  }
}

main().catch(err => {
  console.error('Local-to-Neon migration failed:', err.message);
  process.exit(1);
});
