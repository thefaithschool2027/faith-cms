/* The Faith School CMS — Express application (runs on Vercel and locally)
   Developed by Syed Muhammad Tayyab */
const path = require('path');
const { Readable } = require('stream');
const express = require('express');
const cookieParser = require('cookie-parser');
const bcrypt = require('bcryptjs');
const db = require('./db');
const auth = require('./auth');
const storage = require('./storage');
const render = require('./render');

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 1);
app.use(cookieParser());
app.use(express.json({ limit: '6mb' }));

/* Security headers for every response */
app.use((req, res, next) => {
  res.set('X-Content-Type-Options', 'nosniff');
  res.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.set('X-Frame-Options', 'SAMEORIGIN');
  res.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  next();
});

/* Static files when running locally (on Vercel the CDN serves /public directly) */
if (!process.env.VERCEL) {
  app.use(express.static(path.join(__dirname, '..', 'public'), { extensions: ['html'], maxAge: '1h' }));
}

const KEYS = Object.keys(db.seed);
const clientIp = req => (req.get('x-forwarded-for') || req.ip || '').split(',')[0].trim();
const wrap = fn => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
const clean = (v, max = 500) => String(v == null ? '' : v).replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, max);
const parseId = v => { const n = Number.parseInt(v, 10); return Number.isInteger(n) && n > 0 && String(n) === String(v).trim() ? n : null; };

/* ================= PUBLIC API ================= */

app.get('/api/health', wrap(async (req, res) => {
  await db.getDb();
  res.json({ ok: true, database: db.dbMode(), blob: !!process.env.BLOB_READ_WRITE_TOKEN });
}));

// Private Vercel Blob image proxy (streams blobs stored with access: 'private')
app.get('/api/media/*', wrap(async (req, res) => {
  const pathname = String(req.params[0] || '');
  if (!storage.isSafeBlobPathname(pathname)) return res.status(404).end();
  const result = await storage.getPrivateImage(pathname, req.get('if-none-match'));
  if (!result) return res.status(404).end();
  if (result.blob && result.blob.etag) res.set('ETag', result.blob.etag);
  res.set('Cache-Control', 'public, max-age=31536000, s-maxage=31536000, immutable');
  res.set('X-Content-Type-Options', 'nosniff');
  if (result.statusCode === 304) return res.status(304).end();
  if (result.blob && result.blob.contentType) res.type(result.blob.contentType);
  if (result.blob && result.blob.contentType === 'image/svg+xml') {
    res.set('Content-Security-Policy', "default-src 'none'; style-src 'unsafe-inline'");
  }
  if (result.blob && Number.isFinite(result.blob.size)) {
    res.set('Content-Length', String(result.blob.size));
  }
  const nodeStream = Readable.fromWeb(result.stream);
  nodeStream.on('error', err => {
    console.error('Blob stream error:', err.message);
    if (!res.headersSent) res.status(502).end();
    else res.destroy(err);
  });
  nodeStream.pipe(res);
}));

// Admission & contact form submissions
app.post('/api/enquiry', wrap(async (req, res) => {
  const b = req.body || {};
  if (b.website) return res.json({ ok: true });                       // honeypot: bots fill hidden field
  const name = clean(b.name, 120), phone = clean(b.phone, 40);
  if (name.length < 2) return res.status(400).json({ error: 'Please enter your name.' });
  if (!/^[+\d][\d\s\-()]{6,}$/.test(phone)) return res.status(400).json({ error: 'Please enter a valid phone number.' });
  const type = ['contact', 'franchise'].includes(b.type) ? b.type : 'admission';
  await db.query('INSERT INTO enquiries (type, name, phone, email, campus, class_name, message) VALUES ($1,$2,$3,$4,$5,$6,$7)',
    [type, name, phone, clean(b.email, 160) || null, clean(b.campus, 120) || null, clean(b.className, 120) || null, clean(b.message, 2000) || null]);
  res.json({ ok: true });
}));

/* ================= ADMIN AUTH ================= */

// Every admin write (login included) must come from the admin panel's own script
app.use('/api/admin', (req, res, next) => {
  if (req.method !== 'GET' && req.get('X-Requested-With') !== 'FaithAdmin') return res.status(403).json({ error: 'Blocked request.' });
  next();
});

app.post('/api/admin/login', wrap(async (req, res) => {
  const ip = clientIp(req);
  if (!auth.loginAllowed(ip)) return res.status(429).json({ error: 'Too many attempts. Please wait 15 minutes and try again.' });
  const email = clean(req.body && req.body.email, 160).toLowerCase();
  const password = String((req.body && req.body.password) || '');
  const rows = await db.query('SELECT * FROM admins WHERE email = $1', [email]);
  const admin = rows[0];
  if (!admin || !(await bcrypt.compare(password, admin.password_hash))) {
    auth.loginFailed(ip);
    return res.status(401).json({ error: 'Incorrect email or password.' });
  }
  auth.loginOk(ip);
  await db.query('UPDATE admins SET last_login = now() WHERE id = $1', [admin.id]);
  await auth.issue(res, admin);
  await db.log(admin.email, 'login');
  res.json({ ok: true, user: { email: admin.email, name: admin.name, role: admin.role, mustChange: admin.must_change } });
}));

app.post('/api/admin/logout', (req, res) => { auth.clear(res); res.json({ ok: true }); });

app.get('/api/admin/me', wrap(async (req, res) => {
  const u = await auth.readUser(req);
  if (!u) return res.status(401).json({ error: 'Not signed in' });
  const rows = await db.query('SELECT id, email, name, role, must_change FROM admins WHERE id = $1', [Number(u.sub)]);
  if (!rows[0]) return res.status(401).json({ error: 'Account removed' });
  res.json({ user: { ...rows[0], mustChange: rows[0].must_change }, database: db.dbMode(), blob: !!process.env.BLOB_READ_WRITE_TOKEN, vercel: !!process.env.VERCEL });
}));

const admin = express.Router();
admin.use(auth.requireAdmin());

admin.post('/password', wrap(async (req, res) => {
  const { current, next } = req.body || {};
  if (!next || String(next).length < 8) return res.status(400).json({ error: 'New password must be at least 8 characters.' });
  const rows = await db.query('SELECT * FROM admins WHERE id = $1', [Number(req.admin.sub)]);
  if (!rows[0] || !(await bcrypt.compare(String(current || ''), rows[0].password_hash))) return res.status(400).json({ error: 'Current password is incorrect.' });
  await db.query('UPDATE admins SET password_hash = $1, must_change = false WHERE id = $2', [await bcrypt.hash(String(next), 10), rows[0].id]);
  await db.log(req.admin.email, 'password-changed');
  res.json({ ok: true });
}));

/* ---- dashboard ---- */
admin.get('/stats', wrap(async (req, res) => {
  const c = await db.getAllContent(true);
  const [enq] = await db.query(`SELECT count(*)::int AS total,
      count(*) FILTER (WHERE status = 'new')::int AS fresh,
      count(*) FILTER (WHERE created_at > now() - interval '7 days')::int AS week FROM enquiries`);
  const [med] = await db.query('SELECT count(*)::int AS n FROM media');
  const recent = await db.query('SELECT id, type, name, phone, campus, class_name, status, created_at FROM enquiries ORDER BY created_at DESC LIMIT 6');
  const activity = await db.query('SELECT actor, action, detail, created_at FROM activity ORDER BY created_at DESC LIMIT 10');
  const updated = await db.query('SELECT key, updated_at, updated_by FROM content ORDER BY updated_at DESC LIMIT 5');
  res.json({
    enquiries: enq, media: med.n, recent, activity, updated,
    counts: {
      campuses: c.campuses.items.length, events: c.events.items.length, products: c.uniform.products.length,
      faqs: c.faq.items.length, leaders: c.about.leaders.length,
    },
    database: db.dbMode(), blob: !!process.env.BLOB_READ_WRITE_TOKEN,
  });
}));

/* ---- content ---- */
admin.get('/content', wrap(async (req, res) => res.json(await db.getAllContent(true))));

admin.put('/content/:key', wrap(async (req, res) => {
  const key = req.params.key;
  if (!KEYS.includes(key)) return res.status(404).json({ error: 'Unknown section' });
  const value = req.body && req.body.value;
  if (!value || typeof value !== 'object' || Array.isArray(value)) return res.status(400).json({ error: 'Invalid data' });
  if (JSON.stringify(value).length > 400000) return res.status(413).json({ error: 'Section is too large' });
  await db.saveContent(key, value, req.admin.email);
  await db.log(req.admin.email, 'content-saved', key);
  res.json({ ok: true });
}));

admin.post('/content/:key/reset', wrap(async (req, res) => {
  const key = req.params.key;
  if (!KEYS.includes(key)) return res.status(404).json({ error: 'Unknown section' });
  await db.saveContent(key, db.seed[key], req.admin.email);
  await db.log(req.admin.email, 'content-reset', key);
  res.json({ ok: true, value: db.seed[key] });
}));

/* ---- enquiries inbox ---- */
admin.get('/enquiries', wrap(async (req, res) => {
  const where = [], params = [];
  if (req.query.status && req.query.status !== 'all') { params.push(req.query.status); where.push(`status = $${params.length}`); }
  if (req.query.type && req.query.type !== 'all') { params.push(req.query.type); where.push(`type = $${params.length}`); }
  if (req.query.q) { params.push(`%${req.query.q}%`); where.push(`(name ILIKE $${params.length} OR phone ILIKE $${params.length} OR campus ILIKE $${params.length} OR message ILIKE $${params.length})`); }
  const rows = await db.query(`SELECT * FROM enquiries ${where.length ? 'WHERE ' + where.join(' AND ') : ''} ORDER BY created_at DESC LIMIT 500`, params);
  res.json(rows);
}));

admin.patch('/enquiries/:id', wrap(async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) return res.status(400).json({ error: 'Invalid ID.' });
  const body = req.body || {};
  const status = ['new', 'contacted', 'admitted', 'closed'].includes(body.status) ? body.status : null;
  await db.query('UPDATE enquiries SET status = COALESCE($1, status), notes = COALESCE($2, notes) WHERE id = $3',
    [status, body.notes != null ? clean(body.notes, 2000) : null, id]);
  res.json({ ok: true });
}));

admin.delete('/enquiries/:id', wrap(async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) return res.status(400).json({ error: 'Invalid ID.' });
  await db.query('DELETE FROM enquiries WHERE id = $1', [id]);
  await db.log(req.admin.email, 'enquiry-deleted', String(id));
  res.json({ ok: true });
}));

admin.get('/enquiries.csv', wrap(async (req, res) => {
  const rows = await db.query('SELECT * FROM enquiries ORDER BY created_at DESC');
  const cols = ['id', 'created_at', 'type', 'status', 'name', 'phone', 'email', 'campus', 'class_name', 'message', 'notes'];
  const esc = v => { const s = v == null ? '' : (v instanceof Date ? v.toISOString() : String(v)); return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
  const csv = '﻿' + [cols.join(','), ...rows.map(r => cols.map(c => esc(r[c])).join(','))].join('\n');
  res.set('Content-Type', 'text/csv; charset=utf-8').set('Content-Disposition', 'attachment; filename="faith-school-enquiries.csv"').send(csv);
}));

/* ---- media library ---- */
admin.post('/upload', wrap(async (req, res) => {
  try {
    const out = await storage.saveImage(req.body.name, req.body.data);
    const [row] = await db.query('INSERT INTO media (url, name, size, storage) VALUES ($1,$2,$3,$4) RETURNING *', [out.url, clean(req.body.name, 120), out.size, out.storage]);
    await db.log(req.admin.email, 'image-uploaded', row.name);
    res.json(row);
  } catch (e) { res.status(400).json({ error: e.message }); }
}));

admin.get('/media', wrap(async (req, res) => res.json(await db.query('SELECT * FROM media ORDER BY created_at DESC LIMIT 500'))));

admin.delete('/media/:id', wrap(async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) return res.status(400).json({ error: 'Invalid ID.' });
  const [row] = await db.query('DELETE FROM media WHERE id = $1 RETURNING *', [id]);
  if (row) await storage.deleteImage(row.url, row.storage);
  res.json({ ok: true });
}));

/* ---- admin accounts ---- */
admin.get('/admins', wrap(async (req, res) => res.json(await db.query('SELECT id, email, name, role, last_login, created_at FROM admins ORDER BY id'))));

admin.post('/admins', auth.requireAdmin(['super']), wrap(async (req, res) => {
  const email = clean(req.body.email, 160).toLowerCase(), name = clean(req.body.name, 80) || 'Admin';
  const pass = String(req.body.password || '');
  if (!/^\S+@\S+\.\S+$/.test(email)) return res.status(400).json({ error: 'Enter a valid email.' });
  if (pass.length < 8) return res.status(400).json({ error: 'Password must be at least 8 characters.' });
  const role = req.body.role === 'super' ? 'super' : 'admin';
  try {
    await db.query('INSERT INTO admins (email, name, password_hash, role) VALUES ($1,$2,$3,$4)', [email, name, await bcrypt.hash(pass, 10), role]);
  } catch (e) { return res.status(400).json({ error: 'An admin with this email already exists.' }); }
  await db.log(req.admin.email, 'admin-added', email);
  res.json({ ok: true });
}));

admin.delete('/admins/:id', auth.requireAdmin(['super']), wrap(async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) return res.status(400).json({ error: 'Invalid ID.' });
  if (id === Number(req.admin.sub)) return res.status(400).json({ error: 'You cannot remove your own account.' });
  await db.query('DELETE FROM admins WHERE id = $1', [id]);
  res.json({ ok: true });
}));

/* ---- backup & restore ---- */
admin.get('/backup', wrap(async (req, res) => {
  const content = await db.getAllContent(true);
  res.set('Content-Disposition', `attachment; filename="faith-school-backup-${new Date().toISOString().slice(0, 10)}.json"`);
  res.json({ app: 'faith-school-cms', version: 1, exportedAt: new Date().toISOString(), content });
}));

admin.post('/restore', auth.requireAdmin(['super']), wrap(async (req, res) => {
  const content = req.body && req.body.content;
  if (!content || typeof content !== 'object') return res.status(400).json({ error: 'This is not a Faith School backup file.' });
  let n = 0;
  for (const key of KEYS) if (content[key] && typeof content[key] === 'object') { await db.saveContent(key, content[key], req.admin.email); n++; }
  await db.log(req.admin.email, 'backup-restored', `${n} sections`);
  res.json({ ok: true, sections: n });
}));

app.use('/api/admin', admin);

/* ================= SEO ================= */
app.get('/robots.txt', (req, res) => res.type('text/plain').send(`User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api\nSitemap: ${req.protocol}://${req.get('host')}/sitemap.xml\n`));
app.get('/sitemap.xml', (req, res) => {
  const base = `${req.protocol}://${req.get('host')}`;
  const urls = render.PAGES.map(p => `<url><loc>${base}${p.path}</loc><changefreq>weekly</changefreq></url>`).join('');
  res.type('application/xml').send(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`);
});

/* ================= PUBLIC PAGES (rendered from the database) ================= */
app.get('/admin', (req, res) => res.redirect('/admin/'));

app.get(['/', '/:page', '/:page.html'], wrap(async (req, res, next) => {
  const slug = (req.params.page || 'index').replace(/\.html$/, '');
  const page = render.PAGES.find(p => p.slug === slug);
  if (!page) return next();
  const content = await db.getAllContent();
  res.set('Cache-Control', 'public, max-age=0, s-maxage=10, stale-while-revalidate=60');
  res.type('html').send(render.renderPage(page.slug, content));
}));

app.use(wrap(async (req, res) => {
  if (req.path.startsWith('/api/')) return res.status(404).json({ error: 'Not found' });
  const content = await db.getAllContent().catch(() => db.seed);
  res.status(404).type('html').send(render.renderPage('404', content));
}));

app.use((err, req, res, next) => {
  console.error(err);
  if (req.path.startsWith('/api/')) return res.status(500).json({ error: 'Server error. Please try again.' });
  res.status(500).type('html').send('<h1>Something went wrong</h1><p>Please try again in a moment.</p>');
});

module.exports = app;
