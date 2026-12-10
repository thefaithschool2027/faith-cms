/* Pre-deployment verification & build script (runs cleanly with no DB credentials).
   Usage:
     npm run build
     npm run lint
   Developed by Syed Muhammad Tayyab */
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const root = path.join(__dirname, '..');
const syntaxOnly = process.argv.includes('--syntax-only');

const jsFiles = [
  'api/index.js',
  'server.js',
  'src/app.js',
  'src/auth.js',
  'src/db.js',
  'src/env.js',
  'src/render.js',
  'src/resources.js',
  'src/storage.js',
  'scripts/manifest.js',
  'scripts/migrate.js',
  'scripts/migrate-local-to-neon.js',
  'scripts/reset.js',
  'scripts/smoke-test.js',
  'scripts/verify-build.js',
];

console.log('1. Checking JavaScript syntax...');
for (const rel of jsFiles) {
  const full = path.join(root, rel);
  if (!fs.existsSync(full)) throw new Error(`Missing expected file: ${rel}`);
  execFileSync(process.execPath, ['--check', full], { stdio: 'inherit' });
}
console.log(`   Checked ${jsFiles.length} JS files.`);

if (syntaxOnly) process.exit(0);

console.log('2. Validating JSON & configuration files...');
const seed = JSON.parse(fs.readFileSync(path.join(root, 'src', 'seed.json'), 'utf8'));
if (!seed.settings || !seed.home || !seed.campuses) {
  throw new Error('src/seed.json is missing required core sections.');
}
const vercel = JSON.parse(fs.readFileSync(path.join(root, 'vercel.json'), 'utf8'));
if (!vercel.functions || !vercel.functions['api/index.js']) {
  throw new Error('vercel.json is missing api/index.js function configuration.');
}
const gitignore = fs.readFileSync(path.join(root, '.gitignore'), 'utf8');
for (const entry of ['.env', '.env.local', '.data/']) {
  if (!gitignore.includes(entry)) throw new Error(`.gitignore must exclude ${entry}`);
}

console.log('3. Checking SQL migration files...');
const migDir = path.join(root, 'migrations');
const sqlFiles = fs.existsSync(migDir) ? fs.readdirSync(migDir).filter(f => f.endsWith('.sql')).sort() : [];
if (!sqlFiles.length) throw new Error('No SQL migration files found in migrations/.');
for (const f of sqlFiles) {
  const sql = fs.readFileSync(path.join(migDir, f), 'utf8').trim();
  if (!sql) throw new Error(`Migration file ${f} is empty.`);
}
console.log(`   Verified ${sqlFiles.length} migration file(s): ${sqlFiles.join(', ')}`);

console.log('4. Refreshing built-in admin asset & syllabus manifests...');
require('./manifest');
const syllabusItems = require('../src/resources').buildManifest();
console.log(`syllabus-manifest.json: ${syllabusItems.length} resource(s)`);

console.log('5. Verifying Express app and @vercel/blob private storage support...');
const blobSdk = require('@vercel/blob');
if (typeof blobSdk.put !== 'function' || typeof blobSdk.get !== 'function' || typeof blobSdk.del !== 'function') {
  throw new Error('@vercel/blob must support put(), get(), and del() for private blob storage.');
}
const app = require('../src/app');
if (typeof app !== 'function') throw new Error('src/app.js did not export an Express application.');

console.log('Build & verification checks passed.');
