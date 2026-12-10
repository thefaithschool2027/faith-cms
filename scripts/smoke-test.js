// End-to-end smoke test for the Faith School CMS.
// Usage: BASE=http://localhost:3000 ADMIN_EMAIL=... ADMIN_PASSWORD=... npm test
// Developed by Syed Muhammad Tayyab
const BASE = (process.env.BASE || 'http://localhost:3000').replace(/\/$/, '');
const EMAIL = process.env.ADMIN_EMAIL || 'admin@thefaithschool.com';
const PASS = process.env.ADMIN_PASSWORD || 'FaithAdmin@123';
let cookie = '', pass = 0, fail = 0;
const ok = (c, m) => { if (c) { pass++; console.log('  ✓', m); } else { fail++; console.log('  ✗', m); } };
async function req(path, opts = {}) {
  const r = await fetch(BASE + path, { method: opts.method || 'GET', redirect: 'manual', headers: { 'Content-Type': 'application/json', 'X-Requested-With': opts.noCsrf ? '' : 'FaithAdmin', cookie }, body: opts.body ? JSON.stringify(opts.body) : undefined });
  const sc = r.headers.get('set-cookie'); if (sc) cookie = sc.split(';')[0];
  const text = await r.text(); let json; try { json = JSON.parse(text); } catch {}
  return { status: r.status, text, json };
}
(async () => {
  console.log('Testing', BASE);
  console.log('Public pages');
  for (const p of ['/', '/about', '/faculty', '/faq', '/academics', '/study-resources', '/student-life', '/uniform', '/branches', '/admissions', '/franchise', '/social', '/contact', '/admin/', '/robots.txt', '/sitemap.xml', '/api/health'])
    ok((await req(p)).status === 200, `GET ${p} → 200`);
  ok((await req('/no-such-page')).status === 404, '404 page');

  console.log('Enquiry form');
  ok((await req('/api/enquiry', { method: 'POST', body: { type: 'admission', name: '' } })).status === 400, 'rejects empty form');
  ok((await req('/api/enquiry', { method: 'POST', body: { type: 'admission', name: 'Smoke Test Parent', phone: '03001234567', campus: 'Test Campus', className: 'Grade 1', message: 'automated test' } })).status === 200, 'accepts valid enquiry');

  ok((await req('/api/enquiry', { method: 'POST', body: { type: 'franchise', name: 'Smoke Test Partner', phone: '03001234567', campus: 'Taxila — Primary Campus', className: 'I own a building', message: 'automated test' } })).status === 200, 'accepts franchise enquiry');
  console.log('Admin security');
  ok((await req('/api/admin/content')).status === 401, 'content blocked without login');
  ok((await req('/api/admin/login', { method: 'POST', body: { email: EMAIL, password: 'wrong-password' } })).status === 401, 'wrong password rejected');
  ok((await req('/api/admin/login', { method: 'POST', noCsrf: true, body: { email: EMAIL, password: PASS } })).status === 403, 'login without CSRF header blocked');
  const login = await req('/api/admin/login', { method: 'POST', body: { email: EMAIL, password: PASS } });
  ok(login.status === 200 && cookie, 'admin login');
  if (login.status !== 200) { console.log('Cannot continue without login:', login.text); process.exit(1); }

  console.log('Admin features');
  const me = await req('/api/admin/me'); ok(me.status === 200, `me → ${me.json && me.json.database} database`);
  ok((await req('/api/admin/stats')).status === 200, 'dashboard stats');
  const content = (await req('/api/admin/content')).json; ok(content && content.home && content.campuses, 'read all content');
  const original = content.settings.announcementText, enabled = content.settings.announcementEnabled;
  const marker = 'Smoke test ' + Date.now() + ' <script>x</script>';
  ok((await req('/api/admin/content/settings', { method: 'PUT', body: { value: { ...content.settings, announcementEnabled: true, announcementText: marker } } })).status === 200, 'save settings');
  const home = await req('/');
  ok(home.text.includes('Smoke test') && !home.text.includes('<script>x</script>'), 'change visible on site & HTML escaped');
  await req('/api/admin/content/settings', { method: 'PUT', body: { value: { ...content.settings, announcementEnabled: enabled, announcementText: original } } });
  const list = (await req('/api/admin/enquiries?q=Smoke')).json || [];
  ok(list.length > 0, 'enquiry in inbox');
  for (const e of list) await req('/api/admin/enquiries/' + e.id, { method: 'DELETE' });
  ok((await req('/api/admin/enquiries.csv')).status === 200, 'CSV export');
  ok((await req('/api/admin/backup')).status === 200, 'backup download');
  ok((await req('/api/admin/media')).status === 200, 'media list');
  ok((await req('/api/admin/admins')).status === 200, 'admin users list');
  ok((await req('/api/admin/logout', { method: 'POST' })).status === 200, 'logout');
  cookie = '';
  ok((await req('/api/admin/stats')).status === 401, 'blocked after logout');

  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
