/* Builds public/admin/assets.json — the list of built-in site images shown in the admin image picker.
   Developed by Syed Muhammad Tayyab */
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..', 'public');
const out = [];
(function walk(dir) {
  for (const f of fs.readdirSync(dir)) {
    const p = path.join(dir, f);
    if (fs.statSync(p).isDirectory()) walk(p);
    else if (/\.(webp|jpe?g|png|svg|gif)$/i.test(f)) out.push('/' + path.relative(root, p).split(path.sep).join('/'));
  }
})(path.join(root, 'assets', 'img'));
fs.writeFileSync(path.join(root, 'admin', 'assets.json'), JSON.stringify(out.sort()));
console.log(`assets.json: ${out.length} images`);
