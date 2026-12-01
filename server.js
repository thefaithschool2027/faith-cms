/* Local development server: npm run dev → http://localhost:3000  (admin: /admin)
   Developed by Syed Muhammad Tayyab */
require('./src/env').loadEnv();
const app = require('./src/app');
const { getDb, dbMode } = require('./src/db');
const port = process.env.PORT || 3000;
getDb().then(() => app.listen(port, () => {
  console.log(`\n  The Faith School is running → http://localhost:${port}`);
  console.log(`  Admin panel                 → http://localhost:${port}/admin`);
  console.log(`  Database: ${dbMode()}\n`);
})).catch(err => { console.error('Could not start database:', err); process.exit(1); });
