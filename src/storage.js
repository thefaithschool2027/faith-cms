/* The Faith School CMS — image storage
   Developed by Syed Muhammad Tayyab

   Vercel:  Vercel Blob (set BLOB_READ_WRITE_TOKEN by connecting a Blob store to the project).
   Local:   files saved to public/uploads and served by Express. */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ALLOWED = { 'image/webp': 'webp', 'image/jpeg': 'jpg', 'image/png': 'png', 'image/gif': 'gif', 'image/svg+xml': 'svg' };
const MAX_BYTES = 3 * 1024 * 1024; // Keeps base64 JSON payload safely under Vercel's 4.5 MB function limit.

function slug(s) {
  return String(s || 'image').toLowerCase().replace(/\.[a-z0-9]+$/, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'image';
}

function parseDataUrl(dataUrl) {
  const m = /^data:([a-z0-9.+\/-]+);base64,(.+)$/i.exec(dataUrl || '');
  if (!m) throw new Error('Invalid image data.');
  const type = m[1].toLowerCase();
  if (!ALLOWED[type]) throw new Error('Only WebP, JPG, PNG, GIF or SVG images are allowed.');
  const buf = Buffer.from(m[2], 'base64');
  if (buf.length > MAX_BYTES) throw new Error('Image is too large (max 3 MB).');
  if (type === 'image/svg+xml' && /<script|on\w+\s*=|javascript:|<foreignObject|data:text\/html/i.test(buf.toString('utf8'))) throw new Error('SVG contains scripts and was rejected.');
  return { type, buf, ext: ALLOWED[type] };
}

async function saveImage(name, dataUrl) {
  const { type, buf, ext } = parseDataUrl(dataUrl);
  const file = `${slug(name)}-${crypto.randomBytes(4).toString('hex')}.${ext}`;
  if (process.env.BLOB_READ_WRITE_TOKEN) {
    const { put } = require('@vercel/blob');
    const blob = await put(`faith/${file}`, buf, { access: 'public', contentType: type, addRandomSuffix: false });
    return { url: blob.url, size: buf.length, storage: 'blob' };
  }
  if (process.env.VERCEL) throw new Error('Image uploads need Vercel Blob. Connect a Blob store to this project (Storage → Blob) and redeploy.');
  const dir = path.join(__dirname, '..', 'public', 'uploads');
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, file), buf);
  return { url: `/uploads/${file}`, size: buf.length, storage: 'local' };
}

async function deleteImage(url, storage) {
  try {
    if (storage === 'blob' && process.env.BLOB_READ_WRITE_TOKEN) { const { del } = require('@vercel/blob'); await del(url); }
    else if (storage === 'local' && url.startsWith('/uploads/')) fs.unlinkSync(path.join(__dirname, '..', 'public', url));
  } catch (e) { /* already gone */ }
}

module.exports = { saveImage, deleteImage };
