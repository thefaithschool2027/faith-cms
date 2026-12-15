/* The Faith School CMS — server-side page templates
   Every page is rendered from the database content, so admin changes appear everywhere.
   Developed by Syed Muhammad Tayyab */

const { getResources } = require('./resources');

const PAGES = [
  { slug: 'index', path: '/', title: 'Home', nav: 'Home' },
  { slug: 'about', path: '/about', title: 'About Us', group: 'About' },
  { slug: 'faculty', path: '/faculty', title: 'Faculty & Training', group: 'About' },
  { slug: 'faq', path: '/faq', title: 'FAQs', group: 'About' },
  { slug: 'social', path: '/social', title: 'Social Media', group: 'About' },
  { slug: 'academics', path: '/academics', title: 'Academics', nav: 'Academics' },
  { slug: 'study-resources', path: '/study-resources', title: 'Study Resources', nav: 'Study Resources' },
  { slug: 'student-life', path: '/student-life', title: 'Student Life', nav: 'Student Life' },
  { slug: 'uniform', path: '/uniform', title: 'School Uniform', nav: 'Uniform' },
  { slug: 'branches', path: '/branches', title: 'Campuses', nav: 'Branches' },
  { slug: 'admissions', path: '/admissions', title: 'Admissions', nav: 'Admissions' },
  { slug: 'franchise', path: '/franchise', title: 'Franchise', nav: 'Franchise' },
  { slug: 'contact', path: '/contact', title: 'Contact', nav: 'Contact' },
];

/* ---------- "All pages" menu (three-line button) ---------- */
const ALLP = [
  ['Explore', [['index', 'Welcome, programmes and highlights', 'M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z'],
    ['about', 'Vision, values and Advisory Board', 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 16v-4M12 8h.01'],
    ['faculty', 'Teacher training and careers', 'M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM23 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8'],
    ['social', 'Live posts from our campuses', 'M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z'],
    ['faq', 'Answers for parents', 'M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3M12 17h.01M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z']]],
  ['Learning', [['academics', 'Play Group to Year 10', 'M22 10 12 5 2 10l10 5 10-5zM6 12v5c3 2 9 2 12 0v-5'],
    ['study-resources', 'Syllabi & test preparation', 'M4 19.5A2.5 2.5 0 0 1 6.5 17H20M4 19.5V5a2 2 0 0 1 2-2h14v14H6.5A2.5 2.5 0 0 0 4 19.5z'],
    ['student-life', 'Events, sports and facilities', 'M12 2l3 7h7l-5.5 4.5L18.5 21 12 16.5 5.5 21l2-7.5L2 9h7z'],
    ['uniform', 'Uniform shop and policy', 'M16 3l5 4-3 3-2-1v12H8V9l-2 1-3-3 5-4c1 1.5 2.5 2 4 2s3-.5 4-2z']]],
  ['Join us', [['branches', 'Find your nearest campus', 'M12 22s-7-6.2-7-12a7 7 0 0 1 14 0c0 5.8-7 12-7 12zM12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z'],
    ['admissions', 'Steps, fees and enquiry form', 'M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9zM14 3v6h6M9 14l2 2 4-4'],
    ['franchise', 'Open a Faith School campus', 'M3 21h18M5 21V8l7-5 7 5v13M9 21v-6h6v6'],
    ['contact', 'Phones, offices and message', 'M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z']]],
];
function allPages(active, s) {
  const pg = slug => PAGES.find(p => p.slug === slug);
  const ph = arr(s.phones)[0];
  return `<div class="allp" id="allPages" role="dialog" aria-label="All pages" hidden><div class="allp-in">
 <div class="allp-top"><b>All pages</b><button type="button" class="allp-x" aria-label="Close menu">✕</button></div>
 <div class="allp-cols">${ALLP.map(([g, items]) => `<div class="allp-col"><h4>${g}</h4>${items.filter(([sl]) => pg(sl)).map(([sl, d, icon]) => { const p = pg(sl); return `<a href="${p.path}" class="allp-a${sl === active ? ' on' : ''}"${sl === active ? ' aria-current="page"' : ''}><span class="allp-ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icon}"/></svg></span><span><b>${e(p.title)}</b><small>${e(d)}</small></span></a>`; }).join('')}</div>`).join('')}</div>
 <div class="allp-foot"><span>${e(s.tagline || '')}</span><span class="allp-cta">${ph ? `<a class="btn line sm" href="${telHref(ph)}">Call ${e(ph)}</a>` : ''}${pros(s) ? `<button type="button" class="btn line sm" data-pros-open>${BOOK}Prospectus</button>` : ''}<a class="btn gold sm" href="/admissions">Apply Now</a></span></div>
</div></div>`;
}

/* ---------- prospectus: pop-up, reader and buttons ---------- */
let PDF_SIZE = '';
try { const fs = require('fs'), path = require('path'); const st = fs.statSync(path.join(__dirname, '..', 'public', 'prospectus', 'The-Faith-School-Prospectus-2026.pdf')); PDF_SIZE = (st.size / 1048576).toFixed(1) + ' MB'; } catch {}
const BOOK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 4h6a4 4 0 0 1 4 4v13a3 3 0 0 0-3-3H2zM22 4h-6a4 4 0 0 0-4 4v13a3 3 0 0 1 3-3h7z"/></svg>';
const DL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/></svg>';
const pros = s => {
  if (!on(s.prospectusEnabled)) return null;
  const n = Math.max(0, Math.min(80, parseInt(s.prospectusPages, 10) || 0));
  const dir = String(s.prospectusFolder || '/prospectus').replace(/\/$/, '');
  const pdf = url(s.prospectusPdf || '');
  if (!pdf && !n) return null;
  return { n, dir, pdf, title: s.prospectusTitle || 'Prospectus', text: s.prospectusText || '', cover: n ? `${dir}/p01.webp` : logo(s), v: String(s.prospectusVersion || '1') };
};
const prosButtons = (p, cls = '') => `<span class="pros-btns ${cls}">${p.n ? `<button type="button" class="btn gold" data-pros-read>${BOOK}Read Online</button>` : ''}${p.pdf ? `<a class="btn line" href="${p.pdf}" download data-pros-dl>${DL}Download PDF</a>` : ''}</span>`;
function prosBand(s, alt) {
  const p = pros(s); if (!p) return '';
  return `<section class="sec${alt ? ' alt' : ''}"><div class="wrap"><div class="pros-band rv"><button type="button" class="pros-cover" data-pros-open aria-label="Open the ${e(p.title)}"><img src="${p.cover}" alt="${e(p.title)} cover" loading="lazy" width="1100" height="1557"></button><div><span class="eyebrow">Prospectus</span><h2>${e(p.title)}</h2><p>${e(p.text)}</p>${prosButtons(p)}<p class="pros-meta">${p.n ? `${p.n} pages · ` : ''}PDF${PDF_SIZE ? ` · ${PDF_SIZE}` : ''}</p></div></div></div></section>`;
}
function prosShell(s) {
  const p = pros(s); if (!p) return '';
  return `<div class="pros-modal" id="prosModal" role="dialog" aria-modal="true" aria-labelledby="prosT" hidden data-auto="${on(s.prospectusAutoOpen) ? 1 : 0}" data-v="${e(p.v)}"><div class="pros-card"><button type="button" class="pros-x" data-pros-close aria-label="Close">✕</button>
 <div class="pros-art"><img src="${p.cover}" alt="" width="1100" height="1557"></div>
 <div class="pros-body"><span class="eyebrow">New · ${e(s.schoolName)}</span><h2 id="prosT">${e(p.title)}</h2><p>${e(p.text)}</p>${prosButtons(p, 'stack')}<p class="pros-meta">${p.n ? `${p.n} pages · ` : ''}PDF${PDF_SIZE ? ` · ${PDF_SIZE}` : ''}</p><button type="button" class="pros-later" data-pros-close>Maybe later</button></div></div></div>
${p.n ? `<div class="pros-view" id="prosView" role="dialog" aria-modal="true" aria-label="${e(p.title)} reader" hidden data-n="${p.n}" data-dir="${e(p.dir)}">
 <div class="pv-bar"><b>${e(p.title)}</b><span class="pv-count"><span id="pvNum">1</span> / ${p.n}</span><span class="pv-tools">${p.pdf ? `<a class="pv-btn" href="${p.pdf}" download title="Download PDF" aria-label="Download PDF">${DL}</a>` : ''}<button type="button" class="pv-btn" id="pvZoom" title="Zoom" aria-label="Zoom"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3M11 8v6M8 11h6"/></svg></button><button type="button" class="pv-btn" data-pv-close title="Close" aria-label="Close reader">✕</button></span></div>
 <div class="pv-stage" id="pvStage"><button type="button" class="pv-nav prev" id="pvPrev" aria-label="Previous page">‹</button><div class="pv-pages" id="pvPages"></div><button type="button" class="pv-nav next" id="pvNext" aria-label="Next page">›</button></div>
 <div class="pv-thumbs" id="pvThumbs">${Array.from({ length: p.n }, (_, i) => `<button type="button" data-pg="${i + 1}" aria-label="Page ${i + 1}"><img src="${p.dir}/t${String(i + 1).padStart(2, '0')}.webp" alt="" loading="lazy" width="200" height="283"><span>${i + 1}</span></button>`).join('')}</div>
</div>` : ''}
<button type="button" class="pros-fab" data-pros-open aria-label="Open the ${e(p.title)}">${BOOK}<span>Prospectus</span></button>`;
}

/* ---------- helpers ---------- */
const e = v => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const arr = v => (Array.isArray(v) ? v : []);
const on = v => v !== false;
const join = (list, fn) => arr(list).map(fn).join('');
const url = u => { const s = String(u || ''); return /^(https?:\/\/|\/)/.test(s) && !/^\/\//.test(s) ? e(s) : (s ? e('/' + s.replace(/^\.?\/*/, '')) : ''); };
const ext = u => { const s = String(u || '').trim(); return /^https?:\/\//.test(s) ? e(s) : ''; };
const slugify = s => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const telHref = p => 'tel:' + String(p || '').replace(/[^\d+]/g, '');
const paras = list => join(list, p => `<p>${e(p)}</p>`);
const ticks = (list, plain) => `<ul class="ticks${plain ? ' plain' : ''}">${join(list, x => `<li>${e(x)}</li>`)}</ul>`;
const visible = list => arr(list).filter(x => x && on(x.visible));

const SWOOSH = '<svg class="swoosh" viewBox="0 0 1440 120" preserveAspectRatio="none" aria-hidden="true"><path d="M0 64 C360 4 980 4 1440 52 L1440 74 C980 26 360 28 0 90Z" fill="#f7a400"/><path d="M0 92 C360 32 980 30 1440 76 L1440 84 C980 40 360 42 0 100Z" fill="#5aa9ff" opacity=".8"/><path d="M0 102 C360 44 980 44 1440 88 L1440 121 L0 121Z" style="fill:var(--bg)"/></svg>';

function gear(color) {
  const pts = [];
  for (let i = 0; i < 40; i++) { const a = i / 40 * 2 * Math.PI, r = Math.floor(i / 2) % 2 === 0 ? 50 : 42; pts.push(`${(60 + r * Math.cos(a)).toFixed(1)},${(60 + r * Math.sin(a)).toFixed(1)}`); }
  const c = e(color);
  return `<svg viewBox="0 0 120 120" aria-hidden="true"><polygon points="${pts.join(' ')}" fill="${c}"/><circle cx="60" cy="60" r="34" fill="#fff" opacity=".22"/><circle cx="60" cy="60" r="30" fill="${c}"/></svg>`;
}

/* ---------- core values tree (drawn from the admin's values list) ---------- */
function gearAt(cx, cy, r, color, label, key, fs0) {
  const pts = [], n = 48;
  for (let i = 0; i < n; i++) { const a = i / n * 2 * Math.PI, rr = Math.floor(i / 3) % 2 === 0 ? r : r * 0.86; pts.push(`${(cx + rr * Math.cos(a)).toFixed(1)},${(cy + rr * Math.sin(a)).toFixed(1)}`); }
  const words = String(label).toUpperCase().split(/\s+/).filter(Boolean);
  const lines = label.length < 12 ? [words.join(' ')] : words;
  const fs = Math.min(fs0, (r * 1.32) / (Math.max(...lines.map(w => w.length)) * 0.66));
  const ty = cy - (lines.length - 1) * fs * 0.6;
  const txt = lines.map((w, i) => `<tspan x="${cx}" y="${(ty + i * fs * 1.2 + fs * 0.35).toFixed(1)}">${e(w)}</tspan>`).join('');
  return `<g class="vg" data-v="${e(key)}"><g class="spin" style="transform-origin:${cx}px ${cy}px"><polygon points="${pts.join(' ')}" fill="${e(color)}"/></g>` +
    `<circle cx="${cx}" cy="${cy}" r="${(r * 0.7).toFixed(1)}" fill="#fff"/><circle cx="${cx}" cy="${cy}" r="${(r * 0.7).toFixed(1)}" fill="none" stroke="${e(color)}" stroke-width="3" stroke-dasharray="4 5" opacity=".5"/>` +
    `<text text-anchor="middle" font-family="Poppins,Arial,sans-serif" font-weight="700" font-size="${fs.toFixed(1)}" fill="#1b1f7a">${txt}</text></g>`;
}
const ring = (cx, cy, r, c) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${c}" stroke-width="${Math.max(2, Math.round(r * 0.35))}" stroke-dasharray="${(r * 0.5).toFixed(1)} ${(r * 0.3).toFixed(1)}"/><circle cx="${cx}" cy="${cy}" r="${(r * 0.35).toFixed(1)}" fill="${c}"/>`;
const SLOTS = [[268, 78, 58, 13], [120, 150, 56, 12], [420, 150, 58, 12], [268, 238, 62, 12], [118, 300, 58, 12], [418, 300, 58, 12]];
function valueTree(values) {
  const vs = arr(values).slice(0, 6);
  const deco = [[150, 92, 13, '#1b1f7a'], [392, 92, 16, '#d6247a'], [96, 210, 12, '#d6247a'], [440, 210, 13, '#1b1f7a'], [200, 168, 10, '#3fa34d'], [330, 150, 11, '#e2403c'], [60, 300, 14, '#e2403c'], [470, 330, 12, '#3fa34d'], [196, 296, 12, '#1b1f7a'], [332, 300, 10, '#f39200'], [250, 402, 9, '#d6247a'], [420, 420, 10, '#1b1f7a']].map(a => ring(...a)).join('');
  const leaves = '<path d="M300 30 q26 -6 34 14 q-26 8 -34 -14z" fill="#3fa34d"/><path d="M336 34 q18 -18 36 -4 q-18 18 -36 4z" fill="#8dc63f"/><path d="M42 380 q-10 -24 10 -34 q12 22 -10 34z" fill="#3fa34d"/><path d="M470 150 q20 -14 36 2 q-20 14 -36 -2z" fill="#7b3fa0"/><path d="M28 262 q4 -20 24 -18 q-4 20 -24 18z" fill="#7b3fa0"/>';
  const trunk = '<path d="M132 560 Q228 522 240 430 L242 352 L294 352 L296 430 Q308 522 404 560Z" fill="#1b1f7a"/><path d="M252 420 Q196 404 150 346" stroke="#1b1f7a" stroke-width="24" stroke-linecap="round" fill="none"/><path d="M284 420 Q340 404 386 346" stroke="#1b1f7a" stroke-width="24" stroke-linecap="round" fill="none"/><path d="M268 370 V300" stroke="#1b1f7a" stroke-width="26" stroke-linecap="round"/><path d="M172 388 q-22 -4 -30 -24 q24 0 30 24z M364 388 q22 -4 30 -24 q-24 0 -30 24z" fill="#3fa34d"/>';
  const label = '<text x="268" y="498" text-anchor="middle" font-family="Poppins,Arial,sans-serif" font-weight="800" font-size="24" fill="#fff">CORE</text><text x="268" y="528" text-anchor="middle" font-family="Poppins,Arial,sans-serif" font-weight="800" font-size="24" fill="#fff">VALUES</text>';
  const g = vs.map((v, i) => gearAt(...SLOTS[i].slice(0, 3), v.color || '#1f45c4', v.name || '', slugify(v.name), SLOTS[i][3])).join('');
  return `<svg class="tree" viewBox="0 0 540 560" role="img" aria-labelledby="treeT"><title id="treeT">Core values: ${e(vs.map(v => v.name).join(', '))}</title>${deco}${leaves}${trunk}${label}${g}</svg>`;
}

/* ---------- shared layout ---------- */
function navHtml(active) {
  // three category menus (Explore / Learning / Join us) built from the same list as the "All pages" panel + direct Study Resources link
  const groups = ALLP.map(([g, items]) => {
    const list = items.map(([sl, d, icon]) => [PAGES.find(p => p.slug === sl), d, icon]).filter(x => x[0]);
    const isOn = list.some(([p]) => p.slug === active);
    return `<div class="dd${isOn ? ' on' : ''}"><button type="button" aria-expanded="false" aria-haspopup="true">${e(g)}</button><div class="ddm">${list.map(([p, d, icon]) => `<a href="${p.path}"${p.slug === active ? ' class="on" aria-current="page"' : ''}><span class="ddi"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icon}"/></svg></span><span><b>${e(p.title)}</b><small>${e(d)}</small></span></a>`).join('')}</div></div>`;
  }).join('');
  return `${groups}<a href="/study-resources"${active === 'study-resources' ? ' class="on" aria-current="page"' : ''}>Study Resources</a>`;
}

const sloganBand = s => s.tagline ? `<section class="slogan-band" aria-label="Our motto"><div class="wrap"><p class="sb-text">${slogan(s.tagline)}</p><img src="${logo(s)}" alt="" width="120" height="151" loading="lazy"></div></section>` : '';
const logo = s => url(!s.logo || s.logo === '/assets/img/logo.svg' ? '/assets/img/logo.webp' : s.logo);
function slogan(t) {
  const m = String(t || '').match(/^(.*?)\s+(of\s.*)$/i);
  return m ? `<span>${e(m[1])}</span> <em>${e(m[2])}</em>` : `<span>${e(t)}</span>`;
}
function brand(s, cls = '') {
  return `<a class="brand ${cls}" href="/" aria-label="${e(s.schoolName)} — home"><img src="${logo(s)}" alt="" width="48" height="60"><span class="wm" style="display:inline-flex; flex-direction:column; align-items:flex-start; width:fit-content; max-width:100%; font-family:'Trebuchet MS','Arial Black',sans-serif; line-height:1; user-select:none;">
  <b style="display:inline-flex; align-items:flex-end; gap:0.06em; font-weight:900; font-size:clamp(1.75rem, 6vw, 3.5rem); color:#233991;">
    <!-- Custom bent F -->
    <span style="display:inline-flex; align-items:flex-end; height:0.86em; flex-shrink:0;" aria-label="F">
      <svg viewBox="0 0 88 94" style="height:100%; width:auto; display:block; overflow:visible;">
        <path d="M12 88 L22 36 C25 18 39 8 60 8 L82 8 C82 18 74 23 63 23 L56 23 C44 23 39 28 37 38 L28 88 C26 92 14 92 12 88 Z" fill="#1b8ad8"/>
        <rect x="33" y="42" width="42" height="15" rx="7.5" transform="skewX(-11)" fill="#1b8ad8"/>
      </svg>
    </span>

    <!-- Custom rounded loop A (matching the logo's stylized A/q bowl & straight right stem) -->
    <span style="display:inline-flex; align-items:flex-end; height:0.86em; flex-shrink:0;" aria-label="A">
      <svg viewBox="0 0 86 94" style="height:100%; width:auto; display:block; overflow:visible;">
        <path fill-rule="evenodd" d="M47 16 C23 16 8 33 8 54 C8 75 23 90 45 90 C54 90 62 87 68 82 L68 89 L83 89 L83 18 L68 18 L68 25 C62 19 55 16 47 16 Z M46 31 C59 31 68 41 68 53 C68 65 59 75 46 75 C33 75 24 65 24 53 C24 41 33 31 46 31 Z" fill="#1e4ba8"/>
      </svg>
    </span>

    <!-- Remaining letters with consistent spacing -->
    <span style="display:inline-block; line-height:0.86; color:#21429e;">I</span>
    <span style="display:inline-block; line-height:0.86; color:#243891;">T</span>
    <span style="display:inline-block; line-height:0.86; color:#273287;">H</span>
    <span style="display:inline-block; font-size:0.45em; font-weight:700; opacity:0.65; margin-left:0.3em; align-self:center;">${e(s.wordTop)}</span>
  </b>

  <span style="display:block; width:100%; height:clamp(1.5px, 0.35vw, 2.5px); background:#4a4f59; margin:clamp(3px, 0.7vw, 6px) 0;"></span>

  <span style="display:inline-flex; align-items:center; gap:0.5em; width:100%;">
    <span style="display:inline-block; background:#f8c41c; color:#24388d; font-style:italic; font-weight:900; letter-spacing:0.06em; font-size:clamp(1rem, 3.6vw, 2.1rem); padding:clamp(0.18em, 0.5vw, 0.28em) clamp(0.65em, 2vw, 1.2em) clamp(0.18em, 0.5vw, 0.28em) clamp(0.45em, 1.4vw, 0.85em); transform:skewX(-22deg); transform-origin:left center; box-shadow:0 1px 0 rgba(0,0,0,0.08);">
      <span style="display:inline-block; transform:skewX(22deg);">SCHOOL</span>
    </span>
    <span style="font-size:clamp(0.75rem, 2.2vw, 1.1rem); font-weight:600; color:#24388d; opacity:0.75;">${e(s.wordBottom)}</span>
  </span>
</span></a>`;
}

function head(c, title, active, desc) {
  const s = c.settings, campuses = visible(c.campuses.items);
  const schema = {
    '@context': 'https://schema.org', '@type': 'School', name: s.schoolName, url: s.website, slogan: s.tagline,
    description: s.metaDescription, telephone: arr(s.phones)[0] || undefined,
    department: campuses.map(b => ({ '@type': 'School', name: `${s.schoolName} — ${b.name}`, address: { '@type': 'PostalAddress', streetAddress: b.address, addressCountry: 'PK' } })),
  };
  const ann = s.announcementEnabled && s.announcementText
    ? `<div class="announce"><div class="wrap">${e(s.announcementText)}${s.announcementLink ? ` <a href="${url(s.announcementLink)}">Learn more →</a>` : ''}</div></div>` : '';
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${active === 'index' && s.tagline ? `${e(s.schoolName)} | ${e(s.tagline)}` : `${e(title)} | ${e(s.schoolName)}`}</title>
<meta name="description" content="${e(desc || s.metaDescription)}">
<meta name="theme-color" content="#1b1f7a">
<meta property="og:type" content="website"><meta property="og:site_name" content="${e(s.schoolName)}">
<meta property="og:title" content="${e(title)} | ${e(s.schoolName)}"><meta property="og:description" content="${e(desc || s.metaDescription)}">
<meta property="og:image" content="${url(s.ogImage || '/assets/img/og.jpg')}"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.ico" sizes="any"><link rel="icon" type="image/png" href="/assets/img/favicon.png"><link rel="apple-touch-icon" href="/assets/img/apple-touch-icon.png">
<script>try{var t=JSON.parse(localStorage.getItem('faith-theme'));if(t)document.documentElement.dataset.theme=t}catch(e){}try{if(sessionStorage.getItem('faith-intro'))document.documentElement.classList.add('no-intro')}catch(e){}</script>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Audiowide&family=DM+Sans:wght@400;500;700&family=Noto+Nastaliq+Urdu:wght@500&family=Poppins:wght@500;600;700;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/assets/css/style.css?v=2">
<script type="application/ld+json">${JSON.stringify(schema).replace(/</g, '\\u003c')}</script>
</head>
<body>
${on(s.splashEnabled) ? `<div class="splash" id="splash" aria-hidden="true"><div class="sp-in"><img class="sp-crest" src="${logo(s)}" alt="" width="220" height="277"><div class="sp-name">${e(s.schoolName)}</div>${s.tagline ? `<div class="sp-slogan">${slogan(s.tagline)}</div>` : ''}</div><div class="bar"><i></i></div></div>` : ''}
<a class="skip" href="#main">Skip to main content</a>
${ann}
<div class="topbar"><div class="wrap"><div class="c">${arr(s.phones).length ? `<span>Admissions: ${arr(s.phones).map(p => `<b>${e(p)}</b>`).join(' · ')}</span>` : ''}${s.websiteLabel ? `<span>${e(s.websiteLabel)}</span>` : ''}${s.urdu ? `<span class="urdu" style="font-size:14px;line-height:1.6;color:#ffd36b">${e(s.urdu)}</span>` : ''}</div>${pros(s) ? `<button type="button" class="tb-pros" data-pros-open>${BOOK}${e(pros(s).title)}</button>` : ''}<span class="credit">${credit(s)}</span></div></div>
<header class="site">
 <div class="wrap nav">
  ${brand(s)}
  <nav class="menu" id="menu" aria-label="Main">${navHtml(active)}</nav>
  <div class="tools">
   <button class="tgl" id="theme" type="button" aria-label="Switch theme" title="Light / dark theme"></button>
   <a class="btn gold" href="/admissions">Apply Now</a>
   <button class="tgl burger" id="burger" type="button" aria-label="All pages" title="All pages" aria-expanded="false" aria-controls="allPages" aria-haspopup="dialog"><svg viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" fill="none" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button>
  </div>
 </div>
</header>
${allPages(active, s)}
${prosShell(s)}
<main id="main">
`;
}

function foot(c) {
  const s = c.settings;
  const bl = join(visible(c.campuses.items), b => `<li><a href="/branches#${e(b.id)}">${e(b.name)}</a></li>`);
  const soc = [[s.facebook, 'Facebook', 'f'], [s.instagram, 'Instagram', 'ig'], [s.youtube, 'YouTube', 'yt'], [s.whatsapp ? 'https://wa.me/' + String(s.whatsapp).replace(/\D/g, '') : '', 'WhatsApp', 'wa'], [s.website, 'Website', 'www']]
    .filter(x => ext(x[0])).map(([h, l, t]) => `<a href="${ext(h)}" aria-label="${l}" rel="noopener">${t}</a>`).join('');
  const contacts = join(s.footerContacts, f => `<li><b style="color:#fff">${e(f.title)}</b><br>${e(f.text)}${arr(f.phones).length ? `<br>${arr(f.phones).map(e).join(' · ')}` : ''}</li>`);
  return `</main>
<footer class="site">
 <div class="wrap fgrid">
  <div>${brand(s)}
   ${s.tagline ? `<p class="f-slogan">${slogan(s.tagline)}</p>` : ''}
   <p style="margin-top:10px">${e(s.footerAbout)}</p>
   ${s.urdu ? `<p class="urdu" style="text-align:left;direction:ltr;unicode-bidi:plaintext;margin:0">${e(s.urdu)}</p>` : ''}
   <p style="color:#fff;font-weight:500;margin-top:10px">${credit(s)}</p>
   <div class="soc">${soc}</div></div>
  <div><h4>Explore</h4><ul>${PAGES.filter(p => p.slug !== 'index').map(p => `<li><a href="${p.path}">${e(p.title)}</a></li>`).join('')}</ul></div>
  <div><h4>Campuses</h4><ul>${bl}</ul></div>
  <div><h4>Contact</h4><ul>${contacts}${ext(s.facebook) ? `<li><a href="${ext(s.facebook)}" rel="noopener">${e(String(s.facebook).replace(/^https?:\/\/(www\.)?/, ''))}</a></li>` : ''}${ext(s.website) ? `<li><a href="${ext(s.website)}">${e(s.websiteLabel || s.website)}</a></li>` : ''}</ul></div>
 </div>
 <div class="wrap copy"><span class="copy-r"><span>© ${new Date().getFullYear()} ${e(s.schoolName)}. All rights reserved.</span>${on(s.showAdminButton) ? `<a class="admin-btn" href="/admin/" rel="nofollow"><svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 1a5 5 0 0 0-5 5v3H6a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V11a2 2 0 0 0-2-2h-1V6a5 5 0 0 0-5-5Zm-3 8V6a3 3 0 0 1 6 0v3H9Z"/></svg>Admin Panel</a>` : ''}</span><span>${credit(s, true)}</span></div>
</footer>
<div class="lightbox" id="lightbox" role="dialog" aria-modal="true" aria-label="Photo viewer" hidden><button type="button" class="lb-x" aria-label="Close">✕</button><button type="button" class="lb-p" aria-label="Previous photo">‹</button><img alt=""><button type="button" class="lb-n" aria-label="Next photo">›</button><span class="lb-c"></span></div>
<button class="top-btn" id="topBtn" type="button" aria-label="Back to top">↑</button>
<script src="/assets/js/main.js?v=2"></script>
</body>
</html>`;
}

const banner = (title, crumb, sub) => `<section class="banner"><h1>${e(title)}</h1><nav class="crumb" aria-label="Breadcrumb"><ol><li><a href="/">Home</a></li><li aria-current="page">${e(crumb)}</li></ol></nav>${sub ? `<p style="max-width:620px;margin:12px auto 0">${e(sub)}</p>` : ''}${SWOOSH}</section>`;

/* ---------- reusable blocks ---------- */
const strip = words => { const t = join([...arr(words), ...arr(words)], w => `<span>${e(w)}</span>`); return arr(words).length ? `<div class="strip" aria-hidden="true"><div class="t">${t}${t}</div></div>` : ''; };
const stats = list => arr(list).length ? `<div class="wrap"><div class="stats">${join(list, x => `<div><b>${e(x.value)}</b><span>${e(x.label)}</span></div>`)}</div></div>` : '';
const featCards = list => join(list, (f, n) => `<div class="card feat rv"><span class="n">${String(n + 1).padStart(2, '0')}</span><div class="ic"><img src="${url(f.icon)}" alt=""></div><h3>${e(f.title)}</h3><p>${e(f.text)}</p></div>`);
const miniCards = list => join(list, f => `<div class="card mini rv"><div class="ic"><img src="${url(f.icon)}" alt=""></div><h3>${e(f.title)}</h3><p>${e(f.text)}</p></div>`);
const credit = (s, bold) => {
  const t = e(s.credit), u = ext(s.creditUrl), name = 'Syed Muhammad Tayyab';
  if (!u) return bold ? t.replace(name, `<b>${name}</b>`) : t;
  const a = `<a class="dev" href="${u}" target="_blank" rel="noopener" title="Developer portfolio">${bold ? `<b>${name}</b>` : name}</a>`;
  return t.includes(name) ? t.replace(name, a) : `<a class="dev" href="${u}" target="_blank" rel="noopener">${t}</a>`;
};
const center = (eyebrow, title, text) => `<div class="center rv">${eyebrow ? `<span class="eyebrow">${e(eyebrow)}</span>` : ''}<h2>${e(title)}</h2>${text ? `<p>${e(text)}</p>` : ''}</div>`;
const lb = (img, alt, group) => `<button type="button" class="lbb" data-lb="${e(group)}" data-src="${url(img)}" aria-label="Open photo: ${e(alt)}"><img src="${url(img)}" alt="${e(alt)}" loading="lazy"></button>`;
const gal = (imgs, group, alt, cls = '') => arr(imgs).length ? `<div class="gal ${cls}">${join(imgs, (im, i) => typeof im === 'string' ? lb(im, alt || 'Photo', group) : lb(im.image, im.caption || alt || 'Photo', group))}</div>` : '';

function aboutBlock(h, btn) {
  return `<div class="wrap two">
 <div class="photo rv"><img src="${url(h.aboutImage)}" alt="${e(h.aboutTitle)}" loading="lazy" style="aspect-ratio:4/3;object-fit:cover">${h.aboutBadgeTitle ? `<div class="float"><i>★</i><div><b>${e(h.aboutBadgeTitle)}</b><small>${e(h.aboutBadgeText)}</small></div></div>` : ''}</div>
 <div class="rv"><span class="eyebrow">About ${e(h._school)}</span><h2>${e(h.aboutTitle)}</h2>${paras(h.aboutParagraphs)}${ticks(h.aboutPoints)}${btn ? '<a class="btn" href="/about">More About Us ↗</a>' : ''}</div>
</div>`;
}

function valuesSection(a) {
  const vs = arr(a.values).slice(0, 6);
  if (!vs.length) return '';
  const cards = join(vs, v => `<div class="vcard rv" data-v="${e(slugify(v.name))}" tabindex="0"><span class="vdot">${gear(v.color || '#1f45c4')}</span><div><h3>${e(v.name)}</h3><p>${e(v.text)}</p></div></div>`);
  return `<section class="sec"><div class="wrap">${center('What we stand for', a.valuesTitle, a.valuesIntro)}<div class="values-wrap"><div class="tree-box rv">${valueTree(vs)}</div><div class="vgrid">${cards}</div></div></div></section>`;
}

const leaders = list => join(list, l => `<div class="card quote leader rv"><img src="${url(l.photo)}" alt="${e(l.name)}" loading="lazy" width="1400" height="1045"><div><blockquote>“${e(l.quote)}”</blockquote><cite><b>${e(l.name)}</b>${e(l.role)}</cite></div></div>`);
const stageId = n => slugify(n);
const stageCards = list => join(list, s => `<a class="card course rv" href="/academics#${stageId(s.name)}"><div class="im"><span class="tag">${e(s.age)}</span><img src="${url(s.image)}" alt="${e(s.name)} students" loading="lazy"></div><div class="bd"><h3>${e(s.name)}</h3><div class="years">${join(s.years, y => `<span>${e(y)}</span>`)}</div><span class="more">Learn more →</span></div></a>`);
const campusCards = list => join(list, b => `<a class="card course camp rv" href="/branches#${e(b.id)}"><div class="im"><span class="tag">${e(b.tag || b.region || 'Campus')}</span><img src="${url(b.image)}"${b.imagePosition ? ` style="object-position:${e(b.imagePosition)}"` : ''} alt="Students at ${e(b.name)}" loading="lazy"></div><div class="bd"><h3>${e(b.name)}</h3><p>📍 ${e(b.address)}</p><div class="meta"><span>PG – Year 10</span><span>${e(b.region || 'Faith School')}</span></div><span class="more">View campus →</span></div></a>`);
const opts = (list, valueKey = 'id') => join(list, b => `<option value="${e(b[valueKey])}">${e(b.name)}</option>`);

function cta(c) {
  const s = c.settings;
  return `<section class="sec"><div class="wrap"><div class="cta rv"><div><span class="eyebrow">${e(s.ctaEyebrow)}</span><h2>${e(s.ctaTitle)}</h2><p>${e(s.ctaText)}${arr(s.phones).length ? ` Call ${arr(s.phones).map(e).join(' or ')}.` : ''}</p></div><div style="display:flex;gap:12px;flex-wrap:wrap;justify-content:flex-end"><a class="btn gold" href="/admissions">Apply for Admission ↗</a><a class="btn ghost" href="/contact">Contact Us</a></div></div></div></section>`;
}

/* ---------- uniform shop blocks ---------- */
function product(p, u) {
  const sizes = p.sized ? arr(u.sizes) : [];
  const sz = sizes.length ? sizes.map(s => `<button type="button" aria-pressed="false" aria-label="Size ${e(s)}">${e(s)}</button>`).join('') : '<button type="button" aria-pressed="true">One size</button>';
  const badge = p.badge ? `<span class="badge${/new/i.test(p.badge) ? ' new' : ''}">${e(p.badge)}</span>` : '';
  const sw = join(p.colors, c => `<i style="background:${e(c.hex)}" title="${e(c.name)}"></i>`);
  const price = u.showPrices && p.price ? `<span class="price">${e(p.price)}</span>` : '';
  return `<article class="prod" data-id="${e(p.id)}" data-g="${e(arr(p.groups).join(' '))}"><div class="pim">${badge}<img src="${url(p.image)}" alt="${e(p.name)}" loading="lazy"${/\.svg($|\?)/.test(p.image) ? ' class="art"' : ''}><button class="fav" type="button" aria-pressed="false" aria-label="Save ${e(p.name)}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 21s-8-5-8-11a4 4 0 0 1 8-1 4 4 0 0 1 8 1c0 6-8 11-8 11z"/></svg></button></div>
<div class="pb"><span class="pc">${e(p.category)}</span><h3>${e(p.name)}</h3><p class="pd">${e(p.text)}</p>${price}<div class="swatch">${sw}<span>${e(arr(p.colors).map(c => c.name).join(' / '))}</span></div><div class="sizes" role="group" aria-label="Size (age)">${sz}</div><button class="add" type="button">Add to checklist</button></div></article>`;
}
function rail(c, title, sub) {
  const ps = visible(c.uniform.products);
  if (!ps.length) return '';
  return `<div class="rail-wrap"><div class="shop-head rv"><div><span class="eyebrow">Trending in uniform</span><h2 style="margin:0">${e(title)}</h2><p style="margin:6px 0 0">${e(sub)}</p></div>
<div class="rail-nav"><button type="button" data-dir="prev" aria-label="Previous items">←</button><button type="button" class="pp" aria-pressed="false">❚❚ Pause</button><button type="button" data-dir="next" aria-label="Next items">→</button></div></div>
<div class="rail" aria-label="Uniform items, scrolling">${ps.map(p => product(p, c.uniform)).join('')}</div></div>`;
}
function drawer(c) {
  const ph = arr(c.settings.phones)[0];
  return `<button class="cart-btn" id="cartBtn" type="button" aria-label="Open uniform checklist">🧾 <span class="lbl">Checklist</span> <span class="cnt" id="cartCnt">0</span></button>
<div class="drawer" id="drawer" role="dialog" aria-modal="true" aria-labelledby="dTitle"><div class="scrim" data-close></div><div class="panel" tabindex="-1">
<div style="display:flex;justify-content:space-between;align-items:center"><h3 id="dTitle" style="margin:0">Your Uniform Checklist</h3><button class="x" type="button" data-close>Close ✕</button></div>
<p style="margin:0;font-size:14px">Plan what your child needs, then take this list to the school office${ph ? ` or call ${e(ph)}` : ''}.</p>
<div id="listBox"></div><div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:auto"><button class="btn" type="button" id="copyList">Copy list</button><button class="btn line" type="button" id="clearList">Clear</button><a class="btn gold" href="/contact">Ask the office</a></div></div></div>`;
}

/* ---------- events ---------- */
function eventCards(items) {
  return join(visible(items), (ev, n) => {
    const imgs = arr(ev.images), g = `ev${n}`;
    if (!imgs.length) return '';
    const thumbs = imgs.slice(1, 4).map(i => lb(i, ev.title, g)).join('');
    const more = imgs.length > 4 ? `<span class="more-n">+${imgs.length - 4}</span>` : '';
    const hidden = imgs.slice(4).map(i => `<span hidden data-lb="${g}" data-src="${url(i)}"></span>`).join('');
    return `<article class="card ev rv"><div class="ev-main">${lb(imgs[0], ev.title, g)}${ev.tag ? `<span class="tag">${e(ev.tag)}</span>` : ''}</div><div class="ev-th">${thumbs}${more}</div>${hidden}<div class="bd"><h3>${e(ev.title)}</h3><p>${e(ev.text)}</p></div></article>`;
  });
}

function studyPromoBand() {
  const { items } = getResources();
  if (!items.length) return '';
  const grades = items.slice(0, 8).map(it => `<a class="sr-pill" href="/study-resources#${e(it.id)}">${e(it.grade)}</a>`).join('');
  return `<section class="sec alt"><div class="wrap"><div class="study-promo rv">
 <div class="sp-copy"><span class="eyebrow">Study Resources &amp; Test Preparation</span><h2>Prepare Better. Learn Smarter.</h2><p>Access your class syllabi, test preparation materials, and essential academic resources in one convenient place.</p>
  <div class="sp-pills">${grades}</div>
  <div class="sp-actions"><a class="btn gold" href="/study-resources">Explore Study Resources →</a><a class="btn line" href="/admissions">Admission Process</a></div>
 </div>
 <div class="sp-box">
  <div class="sp-stat"><b>${items.length}</b><span>Official Syllabi</span></div>
  <div class="sp-stat"><b>Prep – 7</b><span>Classes Covered</span></div>
  <div class="sp-stat"><b>3</b><span>Core Subjects</span></div>
  <div class="sp-note">View syllabus topics online or download original documents anytime.</div>
 </div>
</div></div></section>`;
}
const R = {};

R.index = c => {
  const h = { ...c.home, _school: c.settings.schoolName }, s = c.settings, camp = visible(c.campuses.items);
  const imgs = arr(h.heroImages);
  return `<section class="hero"><div class="wrap">
 <div><div class="crest"><img src="${logo(s)}" alt="${e(s.schoolName)} crest" width="64" height="80"><span class="wm"><b>${e(s.wordTop)}</b><span>${e(s.wordBottom)}</span></span></div>
 <h1>${e(h.heroTitleStart)} <em>${e(h.heroHighlight)}</em> ${e(h.heroTitleEnd)}</h1>
 ${s.urdu ? `<p class="urdu">${e(s.urdu)}</p>` : ''}
 <p class="lead">${e(h.heroLead)}</p>
 ${camp.length ? `<form class="search" id="find" aria-label="Find a campus" style="display:flex;gap:8px;background:#fff;padding:8px;border-radius:40px;max-width:480px;margin:22px 0 18px"><label class="sr" for="findSel">Choose a campus</label><select id="findSel" style="flex:1;border:0;background:transparent;font:16px DM Sans,sans-serif;color:#141a66;padding:0 14px;min-height:46px">${opts(camp)}</select><button class="btn gold" type="submit">Find Campus</button></form>` : ''}
 <div class="ctas"><a class="btn gold" href="/admissions">Apply for Admission</a><a class="btn ghost" href="/uniform">Shop Uniform</a></div></div>
 <div class="hero-art duo">${imgs[0] ? `<figure class="kid k1"><img src="${url(imgs[0])}" alt="${e(s.schoolName)} student"></figure>` : ''}${imgs[1] ? `<figure class="kid k2"><img src="${url(imgs[1])}" alt="${e(s.schoolName)} student"></figure>` : ''}${h.heroBadgeTitle && on(s.admissionsOpen) ? `<div class="float f1"><i>★</i><div><b>${e(h.heroBadgeTitle)}</b><small>${e(h.heroBadgeText)}</small></div></div>` : ''}</div>
</div>${SWOOSH}</section>
${stats(h.stats)}
<div style="margin-top:50px"></div>
${strip(h.strip)}
<section class="sec"><div class="wrap">${center('Why families choose us', h.featuresTitle, h.featuresText)}<div class="grid g4">${featCards(h.features)}</div></div></section>
<section class="sec" style="padding-top:0">${aboutBlock(h, true)}</section>
<div class="alt">${valuesSection(c.about)}</div>
${sloganBand(s)}
${prosBand(s)}
<section class="sec"><div class="wrap"><div class="headrow rv"><div><span class="eyebrow">Academics</span><h2>${e(h.academicsTitle)}</h2></div><a class="btn" href="/academics">View Academics ↗</a></div><div class="grid g4">${stageCards(c.academics.stages)}</div></div></section>
${studyPromoBand()}
<section class="sec"><div class="wrap">${rail(c, h.uniformTitle, h.uniformText)}<div style="text-align:center;margin-top:10px"><a class="btn" href="/uniform">See Full Uniform Guide ↗</a></div></div></section>
<section class="sec"><div class="wrap"><div class="headrow rv"><div><span class="eyebrow">Campuses</span><h2>${e(h.campusesTitle)}</h2></div><a class="btn" href="/branches">All Campuses ↗</a></div><div class="grid g3">${campusCards(camp)}</div></div></section>
<section class="sec alt"><div class="wrap">${center(c.about.leadersEyebrow || 'Advisory Board', c.about.leadersTitle || 'Our Advisory Board', c.about.leadersIntro)}<div class="grid g2">${leaders(c.about.leaders)}</div></div></section>
<section class="sec"><div class="wrap two">
 <div class="rv"><span class="eyebrow">Parent – School Partnership</span><h2>${e(h.partnershipTitle)}</h2><p>${e(h.partnershipText)}</p>${ticks(h.partnershipPoints)}<a class="btn" href="/about#partnership">Our Approach ↗</a></div>
 <div class="photo rv"><img src="${url(h.partnershipImage)}" alt="${e(h.partnershipTitle)}" loading="lazy" style="aspect-ratio:4/5;object-fit:cover"></div>
</div></section>
${arr(h.momentsImages).length ? `<section class="sec moments-sec"><div class="wrap"><div class="headrow rv"><div><span class="eyebrow">Moments at Faith</span><h2>${e(h.momentsTitle)}</h2></div><a class="btn" href="/student-life#events">See All Events ↗</a></div></div><div class="moments" aria-hidden="true"><div class="mt">${join([...h.momentsImages, ...h.momentsImages], m => `<img src="${url(m)}" alt="" loading="lazy">`)}</div></div></section>` : ''}
<section class="sec alt"><div class="wrap"><div class="headrow rv"><div><span class="eyebrow">Beyond the classroom</span><h2>Student Life</h2></div><a class="btn line" href="/student-life">Explore Student Life ↗</a></div><div class="grid g3">${join(h.lifeCards, l => `<a class="card course rv" href="/student-life#events"><div class="im"><img src="${url(l.image)}" alt="" loading="lazy"></div><div class="bd"><h3>${e(l.title)}</h3><p>${e(l.text)}</p><span class="more">Explore →</span></div></a>`)}</div></div></section>
${cta(c)}${drawer(c)}`;
};

R.about = c => {
  const a = c.about, h = { ...c.home, _school: c.settings.schoolName };
  return `${banner('About Us', 'About Us', a.bannerText)}
<section class="sec">${aboutBlock(h, false)}</section>
<section class="sec alt"><div class="wrap"><div class="grid g3">
 <div class="card feat rv"><div class="ic"><img src="/assets/img/icon6.webp" alt=""></div><h3>Our Vision</h3><p>${e(a.vision)}</p></div>
 <div class="card feat rv"><div class="ic"><img src="/assets/img/icon2.webp" alt=""></div><h3>Our Mission</h3><p>${e(a.mission)}</p></div>
 <div class="card feat rv"><div class="ic"><img src="/assets/img/icon8.webp" alt=""></div><h3>${e(a.quranTitle)}</h3><p>${e(a.quranText)}</p></div>
</div></div></section>
${sloganBand(c.settings)}
${valuesSection(a)}
<section class="sec alt"><div class="wrap">${center(a.leadersEyebrow || 'Advisory Board', a.leadersTitle || 'Our Advisory Board', a.leadersIntro)}<div class="grid g2">${leaders(a.leaders)}</div></div></section>
<section class="sec"><div class="wrap two" style="align-items:start">
 <div class="rv"><span class="eyebrow">Social Responsibility</span><h2>${e(a.socialTitle)}</h2>${paras(a.socialParagraphs)}</div>
 <div class="rv" id="partnership"><span class="eyebrow">Parent – School Partnership</span><h2>${e(a.partnershipTitle)}</h2>${paras(a.partnershipParagraphs)}${gal(a.partnershipImages, 'ptm', 'Parent-teacher meeting')}</div>
</div></section>
<div class="sec alt" style="padding-top:110px">${stats(c.home.stats)}</div>
${cta(c)}`;
};

R.academics = c => {
  const a = c.academics;
  const stages = join(a.stages, s => `<div class="card stage rv" id="${stageId(s.name)}"><img src="${url(s.image)}" alt="${e(s.name)} student" loading="lazy"><div class="bd"><span class="eyebrow">${e(s.age)}</span><h2>${e(s.name)}</h2><div class="years">${join(s.years, y => `<span>${e(y)}</span>`)}</div>${paras(s.paragraphs)}${arr(s.steps).length ? `<ol class="steps">${join(s.steps, st => `<li><b>${e(st.title)}</b> — ${e(st.text)}</li>`)}</ol>` : ''}</div></div>`);
  return `${banner('Academics', 'Academics', a.bannerText)}
<section class="sec"><div class="wrap">${center('Programmes', 'Find out by popular Programmes')}<div class="grid g6">${join(a.tiles, t => `<a class="cat rv" href="/academics"><img src="${url(t.icon)}" alt="">${e(t.title)}</a>`)}</div></div></section>
<section class="sec alt"><div class="wrap">${stages}</div></section>
<section class="sec"><div class="wrap two" style="align-items:start">
 <div class="rv"><span class="eyebrow">IPC</span><h2>${e(a.ipcTitle)}</h2>${paras(a.ipcParagraphs)}</div>
 <div class="photo rv"><img src="${url(a.ipcImage)}" alt="${e(a.ipcTitle)}" loading="lazy" style="max-height:520px;object-fit:cover"></div>
</div></section>
<section class="sec alt"><div class="wrap">${center('CCGP', a.ccgpTitle, a.ccgpText)}<div class="chips rv" style="justify-content:center;max-width:920px;margin:0 auto">${join(a.ccgp, p => `<span style="font-size:15px;padding:9px 16px">${e(p)}</span>`)}</div></div></section>
<section class="sec"><div class="wrap"><div class="grid g3">${miniCards(a.programs)}</div></div></section>
${cta(c)}`;
};

R.branches = c => {
  const cp = c.campuses, items = visible(cp.items), helpline = arr(c.settings.phones);
  const tabs = join(items, (b, n) => `<button role="tab" type="button" data-b="${e(b.id)}" aria-selected="${n === 0}" aria-controls="p-${e(b.id)}">${e(b.short || b.name)}</button>`);
  const panels = join(items, (b, n) => {
    const own = arr(b.phones).filter(Boolean), phones = own.length ? own : (b.showHelpline ? helpline : []);
    const plabel = own.length ? 'Campus phone' : 'Admission helpline';
    return `<div class="bpanel" id="p-${e(b.id)}" role="tabpanel"${n ? ' hidden' : ''}>
 <div class="ph"><img src="${url(b.image)}"${b.imagePosition ? ` style="object-position:${e(b.imagePosition)}"` : ''} alt="Students at ${e(b.name)}"><div class="cap"><span class="tag" style="position:static;display:inline-block;margin-bottom:8px">${e(c.settings.schoolName)}</span><h3>${e(b.name)}</h3><p style="margin:0">📍 ${e(b.address)}</p></div></div>
 <div class="binfo"><p>${e(b.blurb)}</p>
  <div class="kv"><div><small>Location</small><b>${e(b.address)}</b></div>${b.region ? `<div><small>Region</small><b>${e(b.region)}</b></div>` : ''}<div><small>Classes</small><b>${e(cp.classes)}</b></div><div><small>Medium</small><b>${e(cp.medium)}</b></div>${phones.map(p => `<div><small>${plabel}</small><b><a href="${telHref(p)}">${e(p)}</a></b></div>`).join('')}</div>
  <h4>Programmes</h4><div class="chips">${join(cp.programmes, p => `<span>${e(p)}</span>`)}</div>
  <h4>At every campus</h4><div class="chips">${join(cp.everyCampus, p => `<span>${e(p)}</span>`)}</div>
  <div style="display:flex;gap:10px;flex-wrap:wrap"><a class="btn" href="/admissions#${e(b.id)}">Apply to ${e(b.short || b.name)} ↗</a><a class="btn line" href="https://www.google.com/maps/search/?api=1&amp;query=${encodeURIComponent(c.settings.schoolName + ' ' + b.address)}" rel="noopener">Open in Maps</a>${ext(b.facebook) ? `<a class="btn line" href="${ext(b.facebook)}" rel="noopener">Facebook page</a>` : ''}</div></div>
</div>`;
  });
  const dir = join(items, b => `<tr><td data-l="Campus"><a href="/branches#${e(b.id)}" style="color:var(--pri);font-weight:600">${e(b.name)}</a></td><td data-l="Location">${e(b.address)}</td><td data-l="Region">${e(b.region || '—')}</td></tr>`);
  return `${banner('Our Campuses', 'Campuses', cp.bannerText)}
<section class="sec"><div class="wrap">${center('Choose a campus', cp.title, cp.intro)}
<div class="tabs" role="tablist" aria-label="Campuses">${tabs}</div>${panels}
${cp.note ? `<p class="note">${e(cp.note)}</p>` : ''}</div></section>
<section class="sec alt"><div class="wrap">${center('Campus directory', 'Our Branches at a Glance')}<table class="tbl stack rv"><thead><tr><th scope="col">Campus</th><th scope="col">Location</th><th scope="col">Region</th></tr></thead><tbody>${dir}</tbody></table></div></section>
<section class="sec"><div class="wrap"><div class="grid g3">${campusCards(items)}</div></div></section>
${cta(c)}`;
};

R.faculty = c => {
  const f = c.faculty, icons = [1, 5, 3, 2, 4, 6, 7, 8, 9];
  return `${banner('Faculty & Training', 'Faculty & Training', f.bannerText)}
<section class="sec"><div class="wrap">${center(c.about.leadersEyebrow || 'Advisory Board', c.about.leadersTitle || 'Our Advisory Board', c.about.leadersIntro)}<div class="grid g2">${leaders(c.about.leaders)}</div></div></section>
<section class="sec alt"><div class="wrap">${center('Professional development', 'Teacher Training', f.trainingIntro)}<div class="grid g4">${join(f.training, (t, n) => `<div class="card feat rv"><span class="n">${String(n + 1).padStart(2, '0')}</span><div class="ic"><img src="/assets/img/icon${icons[n % icons.length]}.webp" alt=""></div><h3>${e(t.title)}</h3><p>${e(t.text)}</p></div>`)}</div></div></section>
<section class="sec"><div class="wrap two">
 <div class="photo rv"><img src="${url(f.careerImage)}" alt="${e(f.careerTitle)}" loading="lazy"></div>
 <div class="rv"><span class="eyebrow">Career Counselling Services</span><h2>${e(f.careerTitle)}</h2>${paras(f.careerParagraphs)}</div>
</div></section>
${cta(c)}`;
};

R['student-life'] = c => {
  const s = c.studentLife, ev = c.events;
  return `${banner('Student Life', 'Student Life', s.bannerText)}
<section class="sec"><div class="wrap">${center('Campus facilities', s.facilitiesTitle, s.facilitiesText)}<div class="grid g3">${miniCards(s.facilities)}</div></div></section>
<section class="sec alt" id="events"><div class="wrap">${center('Events & celebrations', ev.title, ev.intro)}<div class="grid g3 evgrid">${eventCards(ev.items)}</div></div></section>
<section class="sec"><div class="wrap two">
 <div class="rv"><span class="eyebrow">Sports</span><h2>${e(s.sportsTitle)}</h2><p>${e(s.sportsText)}</p></div>
 <div class="photo rv"><img src="${url(s.sportsImage)}" alt="${e(s.sportsTitle)}" loading="lazy"></div>
</div></section>
<section class="sec alt"><div class="wrap two">
 <div class="photo rv"><img src="${url(s.housesImage)}" alt="${e(s.housesTitle)}" loading="lazy"></div>
 <div class="rv"><span class="eyebrow">School Houses</span><h2>${e(s.housesTitle)}</h2><p>${e(s.housesText)}</p><div class="chips">${join(s.houses, h => `<span style="font-size:15px">${e(h)}</span>`)}</div></div>
</div></section>
<section class="sec"><div class="wrap">${center('Competitions', s.competitionsTitle, s.competitionsText)}${gal(s.competitionsImages, 'cmp', s.competitionsTitle)}</div></section>
<section class="sec alt"><div class="wrap two" style="align-items:start">
 <div class="rv"><span class="eyebrow">Creative Development</span><h2>${e(s.creativeTitle)}</h2>${paras(s.creativeParagraphs)}</div>
 <div class="rv"><span class="eyebrow">Leadership</span><h2>${e(s.leadershipTitle)}</h2>${paras(s.leadershipParagraphs)}</div>
</div><div class="wrap">${gal(s.leadershipImages, 'asm', s.leadershipTitle)}</div></section>
<section class="sec"><div class="wrap two" style="align-items:start">
 <div class="rv"><span class="eyebrow">Library &amp; Computer Technology</span><h2>${e(s.libraryTitle)}</h2>${paras(s.libraryParagraphs)}${gal(s.libraryImages, 'lib', s.libraryTitle)}</div>
 <div class="rv"><span class="eyebrow">Summer Programme</span><h2>${e(s.summerTitle)}</h2><p>${e(s.summerText)}</p>
 <span class="eyebrow" style="margin-top:14px">Medical Facility</span><h2>${e(s.medicalTitle)}</h2><p>${e(s.medicalText)}</p>${gal(s.medicalImages, 'med', s.medicalTitle)}</div>
</div></section>
${arr(s.partners).length ? `<section class="sec alt"><div class="wrap">${center('With thanks', 'Our Medical Partners')}<div class="grid g2">${join(s.partners, p => `<div class="partner rv"><h3>${e(p.name)}</h3><p style="margin:0">${e(p.text)}</p></div>`)}</div></div></section>` : ''}
${cta(c)}`;
};

R.uniform = c => {
  const u = c.uniform, ps = visible(u.products);
  const groups = [['all', 'All items'], ['boys', 'Boys'], ['girls', 'Girls'], ['hifz', 'Hifz'], ['summer', 'Summer'], ['winter', 'Winter']].filter(([k]) => k === 'all' || ps.some(p => arr(p.groups).includes(k)));
  const filters = groups.map(([k, v]) => `<button type="button" data-f="${k}" aria-pressed="${k === 'all'}">${v}</button>`).join('');
  return `${banner('School Uniform', 'Uniform', u.bannerText)}
${u.featureTitle ? `<section class="sec"><div class="wrap feature-prod">
 <div class="pic rv"><img src="${url(u.featureImage)}" alt="${e(u.featureTitle)}"></div>
 <div class="rv"><span class="eyebrow">${e(u.featureEyebrow)}</span><h2>${e(u.featureTitle)}</h2><p>${e(u.featureText)}</p>${ticks(u.featurePoints)}
 ${u.featureProduct ? `<div class="prod" data-id="${e(u.featureProduct)}" style="box-shadow:none;border:0;background:transparent"><div class="pb" style="padding:0"><span class="pc">Choose size (age)</span><div class="sizes" role="group" aria-label="Size (age)">${join(u.sizes, s => `<button type="button" aria-pressed="false">${e(s)}</button>`)}</div><button class="add" type="button" style="max-width:280px">Add to checklist</button></div></div>` : ''}</div>
</div></section>` : ''}
${strip(c.home.strip)}
<section class="sec alt"><div class="wrap">${rail(c, 'Trending Uniform Items', 'Moves on its own — hover to pause, drag to browse, or use the arrows.')}</div></section>
<section class="sec"><div class="wrap"><div class="shop-head rv"><div><span class="eyebrow">Shop by group</span><h2 style="margin:0">Complete Uniform List</h2></div><div class="filters" role="group" aria-label="Filter uniform items">${filters}</div></div>
<div class="pgrid" id="pgrid">${ps.map(p => product(p, u)).join('')}</div>
${u.note ? `<p class="note">${e(u.note)}</p>` : ''}</div></section>
${arr(u.realLife).length ? `<section class="sec"><div class="wrap">${center('Worn with pride', 'Our Uniform in Real Life', u.realLifeText)}${gal(u.realLife, 'uni', 'School uniform', 'five')}</div></section>` : ''}
<section class="sec alt"><div class="wrap">${center('Uniform policy', 'What Each Student Wears', u.policyText)}<div class="grid g4">${join(u.policy, p => `<div class="card rv"><h3>${e(p.group)}</h3>${ticks(p.items, true).replace('class="ticks plain"', 'class="ticks plain" style="margin:0"')}</div>`)}</div></div></section>
${cta(c)}${drawer(c)}`;
};

R.admissions = c => {
  const a = c.admissions, s = c.settings, camp = visible(c.campuses.items), icons = [7, 4, 1, 6, 2, 3];
  const fees = join(a.fees, f => `<tr><td data-l="Charge"><b>${e(f.charge)}</b></td><td data-l="Details">${e(f.details)}</td><td data-l="When" class="r">${e(f.when)}</td></tr>`);
  return `${banner('Admissions', 'Admissions', a.bannerText)}
${on(s.admissionsOpen) ? '' : '<div class="wrap"><p class="closed-note">Admissions are currently closed. You can still send an enquiry and we will contact you when admissions open.</p></div>'}
<section class="sec"><div class="wrap">${center('How it works', `Admission in ${arr(a.steps).length} Steps`)}<div class="grid g4">${join(a.steps, (t, n) => `<div class="card feat rv"><span class="n">${String(n + 1).padStart(2, '0')}</span><div class="ic"><img src="/assets/img/icon${icons[n % icons.length]}.webp" alt=""></div><h3>${e(t.title)}</h3><p>${e(t.text)}</p></div>`)}</div></div></section>
${arr(a.assessment).length ? `<section class="sec alt"><div class="wrap">${center('Assessment', a.assessmentTitle || 'Admission Assessment', a.assessmentText)}<div class="grid g4">${join(a.assessment, (t, n) => `<div class="card feat rv"><span class="n">${String(n + 1).padStart(2, '0')}</span><div class="ic"><img src="/assets/img/icon${icons[(n + 4) % icons.length]}.webp" alt=""></div><h3>${e(t.title)}</h3><p>${e(t.text)}</p></div>`)}</div>${a.assessmentNote ? `<p class="note rv" style="text-align:center;max-width:820px;margin:22px auto 0">${e(a.assessmentNote)}</p>` : ''}</div></section>` : ''}
${prosBand(c.settings)}
<section class="sec"><div class="wrap two" style="align-items:start">
 <div class="rv"><span class="eyebrow">Admission information</span><h2>Documents Required</h2><p>To submit a complete application, parents must provide:</p>${ticks(a.documents, true)}</div>
 <div class="rv"><span class="eyebrow">Tuition fee</span><h2>Fee Policy</h2><table class="tbl stack"><thead><tr><th scope="col">Charge</th><th scope="col">Details</th><th scope="col" class="r">When</th></tr></thead><tbody>${fees}</tbody></table>${a.feeNote ? `<p class="note">${e(a.feeNote)}</p>` : ''}${a.disclaimer ? `<p class="note" style="font-size:13px;opacity:.85"><b>Disclaimer:</b> ${e(a.disclaimer)}</p>` : ''}</div>
</div></section>
<section class="sec alt"><div class="wrap"><div class="cta rv">
 <div><span class="eyebrow">Admission enquiry</span><h2>${e(a.formTitle)}</h2><p>${e(a.formText)}${arr(s.phones).length ? ` Or call ${arr(s.phones).map(e).join(' / ')}.` : ''}</p>${ticks(a.formPoints)}</div>
 <form class="f" data-type="admission" aria-label="Admission enquiry" novalidate>
  <label for="a1">Parent's name</label><input id="a1" name="name" required autocomplete="name" maxlength="120">
  <label for="a2">Phone number</label><input id="a2" name="phone" required type="tel" autocomplete="tel" maxlength="40">
  <label for="branchSel">Campus</label><select name="campus" id="branchSel">${opts(camp)}</select>
  <label for="a4">Class</label><select id="a4" name="className">${join(a.classes, k => `<option>${e(k)}</option>`)}</select>
  <label for="a5">Message (optional)</label><textarea id="a5" name="message" maxlength="2000"></textarea>
  <input type="text" name="website" tabindex="-1" autocomplete="off" class="hp" aria-hidden="true">
  <button class="btn gold" type="submit">Request a Call Back</button>
  <div class="ok" role="status" aria-live="polite"></div>
 </form></div></div></section>`;
};

R.faq = c => {
  const f = c.faq;
  return `${banner('Frequently Asked Questions', 'FAQs', f.bannerText)}
<section class="sec faq"><div class="wrap two" style="align-items:start"><div class="photo rv"><img src="${url(f.image)}" alt="${e(c.settings.schoolName)} student" loading="lazy"></div><div>${join(f.items, q => `<details class="rv"><summary>${e(q.q)}</summary><p>${e(q.a)}</p></details>`)}<p style="margin-top:20px">Still have a question? <a href="/contact" style="color:var(--pri);font-weight:600">Contact us →</a></p></div></div></section>`;
};

R.contact = c => {
  const k = c.contact, s = c.settings, camp = visible(c.campuses.items);
  const locs = join(k.locations, l => `<div class="card rv"><span class="eyebrow">${e(l.label)}</span><h3>${e(l.title)}</h3><div class="info"><i>⌂</i><div><b>Address</b>${e(l.address)}</div></div>${arr(l.phones).length ? `<div class="info"><i>☎</i><div><b>Phone</b>${arr(l.phones).map(p => `<a href="${telHref(p)}">${e(p)}</a>`).join(' · ')}</div></div>` : ''}<a class="btn line" href="https://www.google.com/maps/search/?api=1&amp;query=${encodeURIComponent(s.schoolName + ' ' + l.address)}" rel="noopener">Open in Maps</a></div>`);
  return `${banner('Contact Us', 'Contact', k.bannerText)}
<section class="sec"><div class="wrap"><div class="grid g2">${locs}</div></div></section>
<section class="sec" style="padding-top:0"><div class="wrap">${center('Our campuses', 'Find Your Nearest Campus')}<div class="grid g4">${join(camp, b => `<a class="card mini rv" href="/branches#${e(b.id)}" style="padding:22px"><h3 style="font-size:17px">${e(b.name)}</h3><p style="margin:0 0 6px;font-size:14px">📍 ${e(b.address)}</p><p style="margin:0;font-size:14px;color:var(--pri);font-weight:600">View campus →</p></a>`)}</div></div></section>
<section class="sec alt"><div class="wrap two" style="align-items:start">
 <div class="rv"><span class="eyebrow">Get in touch</span><h2>Send Us a Message</h2><p>${e(k.formText)}</p>
  ${arr(s.phones).length ? `<div class="info"><i>☎</i><div><b>Admissions</b>${arr(s.phones).map(p => `<a href="${telHref(p)}">${e(p)}</a>`).join(' · ')}</div></div>` : ''}
  ${arr(k.otherPhones).length ? `<div class="info"><i>☎</i><div><b>Also</b>${arr(k.otherPhones).map(p => `<a href="${telHref(p)}">${e(p)}</a>`).join(' · ')}</div></div>` : ''}
  ${ext(s.website) ? `<div class="info"><i>@</i><div><b>Website</b><a href="${ext(s.website)}">${e(s.websiteLabel || s.website)}</a></div></div>` : ''}
  ${k.hours ? `<div class="info"><i>◷</i><div><b>Office hours</b>${e(k.hours)}</div></div>` : ''}</div>
 <div class="card rv"><form class="f" data-type="contact" aria-label="Contact form" novalidate>
  <label for="c1">Your name</label><input id="c1" name="name" required autocomplete="name" maxlength="120">
  <label for="c2">Phone</label><input id="c2" name="phone" type="tel" required autocomplete="tel" maxlength="40">
  <label for="branchSel">Campus</label><select id="branchSel" name="campus">${opts(camp)}</select>
  <label for="c4">Message</label><textarea id="c4" name="message" maxlength="2000"></textarea>
  <input type="text" name="website" tabindex="-1" autocomplete="off" class="hp" aria-hidden="true">
  <button class="btn" type="submit">Send Message</button><div class="ok" role="status" aria-live="polite"></div></form></div>
</div></section>`;
};


/* ---------- social media embeds (only Facebook / Instagram addresses are embedded) ---------- */
const isFb = u => /^https:\/\/(www\.|web\.|m\.)?(facebook\.com|fb\.watch)\//i.test(String(u || '').trim());
const isIg = u => /^https:\/\/(www\.)?instagram\.com\/(p|reel|tv)\/[A-Za-z0-9_-]+/i.test(String(u || '').trim());
const fbCanon = u => String(u).trim().replace(/^https:\/\/(web\.|m\.)?facebook\.com/i, 'https://www.facebook.com');
function postEmbed(u) {
  const s = String(u || '').trim();
  if (isIg(s)) {
    const m = s.match(/instagram\.com\/(p|reel|tv)\/([A-Za-z0-9_-]+)/i);
    return `<div class="post-card ig rv"><iframe src="https://www.instagram.com/${m[1] === 'reel' ? 'reel' : 'p'}/${e(m[2])}/embed/captioned/" title="Instagram post" loading="lazy" allowtransparency="true" allow="encrypted-media; picture-in-picture; web-share" height="640"></iframe><a class="post-open" href="${e(s)}" target="_blank" rel="noopener">View on Instagram ↗</a></div>`;
  }
  if (isFb(s)) {
    const video = /\/(videos|reel|watch)\b|fb\.watch/i.test(s);
    const src = `https://www.facebook.com/plugins/${video ? 'video' : 'post'}.php?href=${encodeURIComponent(fbCanon(s))}&show_text=true&width=350`;
    return `<div class="post-card fb rv"><iframe src="${e(src)}" title="Facebook post" loading="lazy" allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share" allowfullscreen height="${video ? 470 : 600}"></iframe><a class="post-open" href="${e(fbCanon(s))}" target="_blank" rel="noopener">View on Facebook ↗</a></div>`;
  }
  return '';
}
const ICONS = {
  facebook: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M13.5 21v-7.5h2.6l.4-3h-3V8.6c0-.9.3-1.5 1.5-1.5h1.6V4.4c-.3 0-1.2-.1-2.3-.1-2.3 0-3.9 1.4-3.9 4v2.2H7.8v3h2.6V21h3.1Z"/></svg>',
  instagram: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 7.3A4.7 4.7 0 1 0 12 16.7 4.7 4.7 0 0 0 12 7.3Zm0 7.7a3 3 0 1 1 0-6 3 3 0 0 1 0 6Zm6-7.9a1.1 1.1 0 1 1-2.2 0 1.1 1.1 0 0 1 2.2 0ZM21 7.4c-.1-1.6-.4-3-1.6-4.1-1.2-1.2-2.6-1.5-4.1-1.6-1.6-.1-6.4-.1-8 0-1.6.1-3 .4-4.1 1.6C2 4.4 1.7 5.8 1.6 7.4c-.1 1.6-.1 6.4 0 8 .1 1.6.4 3 1.6 4.1 1.2 1.2 2.6 1.5 4.1 1.6 1.6.1 6.4.1 8 0 1.6-.1 3-.4 4.1-1.6 1.2-1.2 1.5-2.6 1.6-4.1.1-1.6.1-6.4 0-8Zm-2.1 9.8a3.2 3.2 0 0 1-1.8 1.8c-1.3.5-4.3.4-5.6.4s-4.4.1-5.6-.4a3.2 3.2 0 0 1-1.8-1.8c-.5-1.3-.4-4.3-.4-5.6s-.1-4.4.4-5.6A3.2 3.2 0 0 1 5.9 4.2c1.3-.5 4.3-.4 5.6-.4s4.4-.1 5.6.4a3.2 3.2 0 0 1 1.8 1.8c.5 1.3.4 4.3.4 5.6s.1 4.3-.4 5.6Z"/></svg>',
  youtube: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M23 7.2a3 3 0 0 0-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 0 0 1 7.2 31 31 0 0 0 .5 12a31 31 0 0 0 .5 4.8 3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1 31 31 0 0 0 .5-4.8 31 31 0 0 0-.5-4.8ZM9.8 15V9l5.8 3-5.8 3Z"/></svg>',
  whatsapp: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M20.5 3.5A11.8 11.8 0 0 0 1.9 17.7L.5 23.5l6-1.6a11.8 11.8 0 0 0 5.6 1.4c6.5 0 11.8-5.3 11.8-11.8 0-3.1-1.2-6.1-3.4-8Zm-8.4 18a9.8 9.8 0 0 1-5-1.4l-.4-.2-3.6.9.9-3.5-.2-.4a9.8 9.8 0 1 1 8.3 4.6Zm5.4-7.3c-.3-.1-1.8-.9-2-1s-.5-.1-.7.1-.8 1-.9 1.2-.3.2-.6.1a8 8 0 0 1-4-3.5c-.3-.5.3-.5.9-1.6.1-.2 0-.4 0-.5l-.9-2.2c-.2-.6-.5-.5-.7-.5h-.6a1.1 1.1 0 0 0-.8.4 3.4 3.4 0 0 0-1 2.5 5.9 5.9 0 0 0 1.2 3.1c.2.2 2.1 3.2 5.1 4.5 1.9.8 2.6.9 3.6.7.6-.1 1.8-.7 2-1.5s.3-1.3.2-1.5c0-.1-.3-.2-.6-.3Z"/></svg>',
};
function socialLinks(s, cls = '') {
  const items = [];
  if (ext(s.facebook)) items.push(['facebook', 'Facebook', ext(s.facebook)]);
  if (ext(s.instagram)) items.push(['instagram', 'Instagram', ext(s.instagram)]);
  if (ext(s.youtube)) items.push(['youtube', 'YouTube', ext(s.youtube)]);
  if (s.whatsapp) items.push(['whatsapp', 'WhatsApp', 'https://wa.me/' + e(String(s.whatsapp).replace(/\D/g, ''))]);
  return items.length ? `<div class="soc-links ${cls}">${items.map(([k, l, h]) => `<a class="sl ${k}" href="${h}" target="_blank" rel="noopener">${ICONS[k]}<span>${l}</span></a>`).join('')}</div>` : '';
}

R.social = c => {
  const so = c.social || {}, s = c.settings;
  const pages = visible(so.pages).filter(p => isFb(p.url));
  const feat = arr(so.featured).filter(x => x && on(x.visible) && (isFb(x.url) || isIg(x.url)));
  const ig = arr(so.instaPosts).filter(x => x && on(x.visible) && isIg(x.url));
  const igUrl = ext(so.instagramUrl) || ext(s.instagram);
  const wall = pages.length ? `<section class="sec"><div class="wrap">${center(so.eyebrow, so.title, so.intro)}${socialLinks(s, 'center-row rv')}
<div class="fbwall rv" id="fbwall">
 <div class="fb-list" role="tablist" aria-label="Campus Facebook pages">${pages.map((p, i) => `<button type="button" role="tab" class="fb-tab" aria-selected="${i === 0}" data-href="${e(fbCanon(p.url))}" data-feed="${on(p.feed) ? 1 : 0}"><span class="fb-ic">${ICONS.facebook}</span><span class="fb-t"><b>${e(p.name)}</b><small>${e(p.region || '')}</small></span><span class="fb-go">›</span></button>`).join('')}
  <p class="fb-note">${e(so.fbText || '')}</p></div>
 <div class="fb-stage"><div class="fb-head"><span class="live"><i></i>${e(so.fbTitle || 'Latest from Facebook')}</span><a class="btn line sm" id="fbOpen" href="${e(fbCanon(pages[0].url))}" target="_blank" rel="noopener">Open page ↗</a></div>
  <div class="fb-frame" id="fbFrame"><div class="fb-loading"><span class="spin"></span>Loading posts…</div><noscript><a class="btn" href="${e(fbCanon(pages[0].url))}">View our Facebook page</a></noscript></div>
  <p class="fb-fallback">Posts not showing? Your browser may be blocking Facebook content — <a id="fbOpen2" href="${e(fbCanon(pages[0].url))}" target="_blank" rel="noopener">open the page on Facebook</a>.</p></div>
</div></div></section>` : '';
  const featured = feat.length ? `<section class="sec alt"><div class="wrap">${center('Highlights', so.featuredTitle || 'Featured Posts', so.featuredText)}<div class="post-grid">${feat.map(x => postEmbed(x.url)).join('')}</div></div></section>` : '';
  const insta = (ig.length || igUrl) ? `<section class="sec${feat.length ? '' : ' alt'}"><div class="wrap">${center('Instagram', so.instaTitle || 'On Instagram', so.instaText)}${ig.length ? `<div class="post-grid">${ig.map(x => postEmbed(x.url)).join('')}</div>` : ''}${igUrl ? `<div style="text-align:center;margin-top:26px" class="rv"><a class="btn ig-btn" href="${igUrl}" target="_blank" rel="noopener">${ICONS.instagram} Follow us on Instagram</a></div>` : ''}</div></section>` : '';
  return `${banner('Social Media', 'Social Media', so.bannerText)}${wall}${featured}${insta}${cta(c)}`;
};

R.franchise = c => {
  const f = c.franchise || {}, s = c.settings;
  const models = arr(f.models);
  return `${banner('Franchise', 'Franchise', f.bannerText)}
<section class="sec"><div class="wrap two">
 <div class="rv"><span class="eyebrow">${e(f.eyebrow || 'Franchise')}</span><h2>${e(f.title)}</h2>${paras(f.paragraphs)}${ticks(f.points)}
  <div class="ctas" style="margin-top:22px"><a class="btn gold" href="#franchise-form">Send an Enquiry</a>${arr(s.phones)[0] ? `<a class="btn line" href="${telHref(arr(s.phones)[0])}">Call ${e(arr(s.phones)[0])}</a>` : ''}</div></div>
 <div class="rv fr-img">${f.image ? `<img src="${url(f.image)}" alt="${e(s.schoolName)} students" loading="lazy">` : ''}<div class="fr-badge"><img src="${logo(s)}" alt="" width="46" height="58"><div><b>${e(s.schoolName)}</b><small>${e(s.tagline || '')}</small></div></div></div>
</div></section>
${arr(f.highlights).length ? stats(f.highlights) : ''}
<section class="sec"><div class="wrap">${center('Why us', f.whyTitle, f.whyText)}<div class="grid g3">${join(f.why, w => `<div class="card feat rv">${w.icon ? `<div class="ic"><img src="${url(w.icon)}" alt=""></div>` : ''}<h3>${e(w.title)}</h3><p>${e(w.text)}</p></div>`)}</div></div></section>
${models.length ? `<section class="sec alt"><div class="wrap">${center('Choose your model', f.modelsTitle, f.modelsText)}<div class="grid g3">${join(models, m => `<div class="card fr-model rv${m.badge ? ' hl' : ''}">${m.badge ? `<span class="fr-tag">${e(m.badge)}</span>` : ''}<h3>${e(m.name)}</h3><p class="fr-classes">${e(m.classes)}</p><p>${e(m.text)}</p>${ticks(m.points)}<a class="btn ${m.badge ? 'gold' : 'line'}" href="#franchise-form" data-model="${e(m.name)}">Enquire about this model</a></div>`)}</div></div></section>` : ''}
<section class="sec"><div class="wrap">${center('Full support', f.supportTitle, f.supportText)}<div class="grid g4">${join(f.support, (x, i) => `<div class="card fr-sup rv"><span class="n">${String(i + 1).padStart(2, '0')}</span><h3>${e(x.title)}</h3><p>${e(x.text)}</p></div>`)}</div></div></section>
<section class="sec alt"><div class="wrap two" style="align-items:start">
 <div class="rv"><span class="eyebrow">Requirements</span><h2>${e(f.requirementsTitle || 'Who Can Apply')}</h2>${ticks(f.requirements)}</div>
 <div class="card fr-invest rv"><span class="eyebrow">Investment</span><h3>${e(f.investmentTitle || 'Investment & Fees')}</h3><p>${e(f.investmentText)}</p><a class="btn gold" href="#franchise-form">Request the details</a></div>
</div></section>
<section class="sec"><div class="wrap">${center('Step by step', f.stepsTitle || 'How It Works')}<ol class="fr-steps">${join(f.steps, (x, i) => `<li class="rv"><span class="num">${i + 1}</span><h3>${e(x.title)}</h3><p>${e(x.text)}</p></li>`)}</ol></div></section>
<section class="sec alt" id="franchise-form"><div class="wrap two" style="align-items:start">
 <div class="rv"><span class="eyebrow">Get started</span><h2>${e(f.formTitle || 'Franchise Enquiry')}</h2><p>${e(f.formText)}</p>${ticks(f.formPoints)}
  ${arr(f.faq).length ? `<h3 style="margin-top:30px">${e(f.faqTitle || 'FAQs')}</h3><div class="faq">${join(f.faq, q => `<details class="rv"><summary>${e(q.q)}</summary><p>${e(q.a)}</p></details>`)}</div>` : ''}</div>
 <div class="card rv"><form class="f" data-type="franchise" aria-label="Franchise enquiry form" novalidate>
  <label for="fr1">Full name</label><input id="fr1" name="name" required autocomplete="name" maxlength="120">
  <div class="row2"><div><label for="fr2">Phone / WhatsApp</label><input id="fr2" name="phone" type="tel" required autocomplete="tel" maxlength="40"></div>
  <div><label for="fr3">Email (optional)</label><input id="fr3" name="email" type="email" autocomplete="email" maxlength="160"></div></div>
  <div class="row2"><div><label for="fr4">Proposed city / area</label><input id="fr4" name="city" required maxlength="80" placeholder="e.g. Taxila, Wah Cantt"></div>
  <div><label for="fr5">Campus model</label><select id="fr5" name="model">${models.map(m => `<option>${e(m.name)}</option>`).join('')}<option>Not sure yet</option></select></div></div>
  <div class="row2"><div><label for="fr6">Building</label><select id="fr6" name="building"><option>I own a building</option><option>I will rent a building</option><option>Looking for a building</option><option>I run an existing school</option></select></div>
  <div><label for="fr7">Your background</label><input id="fr7" name="background" maxlength="120" placeholder="e.g. teacher, business owner"></div></div>
  <label for="fr8">Message (optional)</label><textarea id="fr8" name="message" maxlength="1500"></textarea>
  <input type="text" name="website" tabindex="-1" autocomplete="off" class="hp" aria-hidden="true">
  <button class="btn gold" type="submit">Send Franchise Enquiry</button><div class="ok" role="status" aria-live="polite"></div></form></div>
</div></section>`;
};

const FILE_ICONS = {
  pdf: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="M9 15h6M9 11h3"/></svg>',
  docx: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="M8 13h8M8 17h6M8 9h2"/></svg>',
  img: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/></svg>',
};
function fileIcon(extName) {
  if (extName === 'pdf') return FILE_ICONS.pdf;
  if (['png', 'jpg', 'jpeg', 'webp'].includes(extName)) return FILE_ICONS.img;
  return FILE_ICONS.docx;
}

R['study-resources'] = c => {
  const { items, categories } = getResources();
  const payload = {};
  for (const it of items) {
    if (it.sections && it.sections.length) {
      payload[it.id] = { title: it.title, grade: it.grade, url: it.url, filename: it.filename, size: it.size, extLabel: it.extLabel, summary: it.summary, sections: it.sections };
    }
  }
  const catTabs = categories.length > 1
    ? `<button type="button" data-res-cat="all" aria-pressed="true">All Resources (${items.length})</button>${categories.map(cat => `<button type="button" data-res-cat="${e(cat.id)}" aria-pressed="false">${e(cat.name)} (${cat.items.length})</button>`).join('')}`
    : '';

  const renderCard = it => {
    const viewBtn = it.ext === 'pdf' || ['png', 'jpg', 'jpeg', 'webp'].includes(it.ext)
      ? `<a class="btn sm" href="${e(it.url)}" target="_blank" rel="noopener">${BOOK}View Online</a>`
      : it.canViewInline
        ? `<button type="button" class="btn sm" data-res-open="${e(it.id)}">${BOOK}View Syllabus</button>`
        : '';
    return `<article class="card res-card rv" id="${e(it.id)}" data-cat="${e(it.categoryId)}" data-q="${e((it.title + ' ' + it.grade + ' ' + it.subjects.join(' ') + ' ' + it.filename).toLowerCase())}">
 <div class="res-top">
  <span class="res-ic ${e(it.ext)}">${fileIcon(it.ext)}</span>
  <div class="res-badges"><span class="res-grade">${e(it.grade)}</span><span class="res-ext">${e(it.extLabel)}${it.size ? ` · ${e(it.size)}` : ''}</span></div>
 </div>
 <h3>${e(it.title)}</h3>
 <p class="res-desc">${e(it.summary)}</p>
 ${it.subjects.length ? `<div class="chips res-chips">${it.subjects.map(s => `<span>${e(s)}</span>`).join('')}</div>` : ''}
 <div class="res-actions">${viewBtn}<a class="btn line sm" href="${e(it.url)}" download="${e(it.filename)}">${DL}Download</a></div>
</article>`;
  };

  const sectionsHtml = categories.length
    ? categories.map((cat, idx) => `<div class="res-group" data-cat-group="${e(cat.id)}">
 <div class="res-ghead rv"><div><span class="eyebrow">Category ${String(idx + 1).padStart(2, '0')}</span><h2>${e(cat.name)}</h2><p>${e(cat.description)}</p></div><span class="res-count">${cat.items.length} ${cat.items.length === 1 ? 'document' : 'documents'}</span></div>
 <div class="grid g3">${cat.items.map(renderCard).join('')}</div>
</div>`).join('')
    : `<div class="card res-empty"><h3>No Study Resources Available</h3><p>Study resources and syllabi will appear here as soon as they are uploaded.</p></div>`;

  return `${banner('Study Resources & Test Preparation', 'Study Resources', 'Access your class syllabi, admission test preparation materials, and academic resources in one convenient place.')}
<section class="sec"><div class="wrap">
 ${items.length ? `<div class="res-toolbar rv">
  <div class="filters res-filters" role="group" aria-label="Filter resources by level">${catTabs}</div>
  <div class="res-search"><label class="sr" for="resSearch">Search syllabi by class or subject</label><input id="resSearch" type="search" placeholder="Search class, grade, or subject…" autocomplete="off"></div>
 </div>` : ''}
 <div id="resGroups">${sectionsHtml}</div>
 <div class="card res-empty" id="resEmpty" hidden>
  <h3>No matching resources found</h3>
  <p>Try clearing your search or selecting a different class category.</p>
  <button type="button" class="btn sm" id="resReset">Show All Resources</button>
 </div>
</div></section>
<div class="res-modal" id="resModal" role="dialog" aria-modal="true" aria-labelledby="resModalTitle" hidden>
 <div class="res-box">
  <div class="res-mhead">
   <div><span class="res-grade" id="resModalGrade"></span><h2 id="resModalTitle"></h2></div>
   <div class="res-mtools"><a class="btn gold sm" id="resModalDl" href="#" download>${DL}Download</a><button type="button" class="res-mx" id="resModalClose" aria-label="Close syllabus viewer">✕</button></div>
  </div>
  <div class="res-mbody" id="resModalBody"></div>
 </div>
</div>
<script id="resData" type="application/json">${JSON.stringify(payload).replace(/</g, '\\u003c')}</script>
${cta(c)}`;
};

R['404'] = c => `${banner('Page Not Found', '404', 'The page you are looking for does not exist or has moved.')}<section class="sec"><div class="wrap" style="text-align:center"><a class="btn" href="/">Go to the Home Page</a></div></section>`;

const DESC = {
  about: 'About {s} — vision, mission, core values and advisory board.',
  academics: 'Academics at {s} — Early Years, Primary, Lower Secondary and Secondary, IPC, CCGP and 300 Concepts.',
  'study-resources': 'Study resources, admission assessment syllabi, and test preparation materials for {s} (Prep to Grade 7).',
  branches: 'Campuses of {s} across Islamabad, Rawalpindi and Attock.',
  faculty: 'Faculty development at {s} — teacher training programmes and career counselling.',
  'student-life': 'Student life at {s} — facilities, events, sports, houses, competitions, library and medical care.',
  uniform: '{s} uniform — summer polo, winter coat and sweater, and full lists for boys, girls and the Hifz section.',
  admissions: 'Admissions at {s} — process, required documents, fee policy and enquiry form.',
  faq: 'Frequently asked questions about {s}.',
  contact: 'Contact {s} — head office, campuses and enquiry form.',
};

function renderPage(slug, content) {
  const page = PAGES.find(p => p.slug === slug) || { slug: '404', title: 'Page Not Found' };
  const s = content.settings;
  const desc = DESC[slug] ? DESC[slug].replace('{s}', s.schoolName) : s.metaDescription;
  return head(content, page.title, page.slug, desc) + R[page.slug === '404' ? '404' : slug](content) + foot(content);
}

module.exports = { renderPage, PAGES };
