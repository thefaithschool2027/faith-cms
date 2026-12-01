/* Lightweight .env.local / .env loader for local development and CLI scripts.
   Never overrides environment variables already set by the host (e.g. Vercel).
   Developed by Syed Muhammad Tayyab */
const fs = require('fs');
const path = require('path');

function loadEnvFile(filePath) {
  let raw;
  try {
    raw = fs.readFileSync(filePath, 'utf8');
  } catch {
    return;
  }
  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const match = trimmed.match(/^(?:export\s+)?([A-Z0-9_]+)\s*=\s*(.*)$/);
    if (!match) continue;
    const key = match[1];
    if (process.env[key] !== undefined && process.env[key] !== '') continue;
    let val = match[2].trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    process.env[key] = val;
  }
}

function loadEnv(rootDir = path.join(__dirname, '..')) {
  // Load .env.local first so it takes precedence over .env while preserving OS/Vercel env vars.
  loadEnvFile(path.join(rootDir, '.env.local'));
  loadEnvFile(path.join(rootDir, '.env'));
}

module.exports = { loadEnv };
