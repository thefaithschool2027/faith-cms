// Reset all website content to the original seed (admins and enquiries are kept).
// Usage: npm run seed:reset            -> resets every section
//        npm run seed:reset -- home    -> resets only the given section(s)
// Developed by Syed Muhammad Tayyab
require('../src/env').loadEnv();
const db = require('../src/db');
(async () => {
  await db.getDb();
  const keys = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(db.seed);
  for (const k of keys) {
    if (!db.seed[k]) { console.log('skip unknown section', k); continue; }
    await db.saveContent(k, db.seed[k], 'reset-script');
    console.log('reset', k);
  }
  console.log('Done. Database mode:', db.dbMode());
  await db.closeDb();
  process.exit(0);
})().catch(async e => { console.error(e); await db.closeDb().catch(() => {}); process.exit(1); });
