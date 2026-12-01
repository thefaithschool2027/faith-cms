/* The Faith School — Admin Panel (no build step needed)
   Developed by Syed Muhammad Tayyab */
(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = v => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const el = (tag, attrs = {}, ...kids) => {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue;
    if (k === 'class') n.className = v; else if (k === 'html') n.innerHTML = v;
    else if (k.startsWith('on')) n.addEventListener(k.slice(2), v); else n.setAttribute(k, v === true ? '' : v);
  }
  for (const k of kids.flat()) if (k != null && k !== false) n.append(k.nodeType ? k : document.createTextNode(k));
  return n;
};
const add = (n, ...k) => n.append(...k.filter(x => x != null && x !== false));
const clone = o => JSON.parse(JSON.stringify(o));
const slugify = s => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const when = d => { const t = new Date(d); return isNaN(t) ? '' : t.toLocaleString(undefined, { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }); };

/* ---------------- API ---------------- */
async function api(path, opts = {}) {
  const r = await fetch('/api/admin' + path, {
    method: opts.method || 'GET', credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'FaithAdmin' },
    body: opts.body ? JSON.stringify(opts.body) : undefined,
  });
  if (r.status === 401 && path !== '/login') { showLogin(); throw new Error('Please sign in again.'); }
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error || 'Something went wrong.');
  return j;
}
function toast(msg, bad) { const t = $('#toast'); t.textContent = msg; t.className = 'toast show' + (bad ? ' bad' : ''); clearTimeout(t._t); t._t = setTimeout(() => t.className = 'toast', 3200); }

/* ---------------- schema helpers ---------------- */
const T = (k, l, extra) => ({ k, l, t: 'text', ...extra });
const TA = (k, l, extra) => ({ k, l, t: 'textarea', ...extra });
const IMG = (k, l, extra) => ({ k, l, t: 'image', ...extra });
const IMGS = (k, l, extra) => ({ k, l, t: 'images', ...extra });
const LIST = (k, l, extra) => ({ k, l, t: 'list', ...extra });
const TOG = (k, l, extra) => ({ k, l, t: 'toggle', ...extra });
const REP = (k, l, fields, extra) => ({ k, l, t: 'repeat', fields, ...extra });
const G = (title, ...fields) => ({ group: title, fields });
const GROUPS = [['boys', 'Boys'], ['girls', 'Girls'], ['hifz', 'Hifz'], ['summer', 'Summer'], ['winter', 'Winter']];

const SECTIONS = [
  { key: 'settings', title: 'Site Settings', icon: '⚙️', page: '/', desc: 'School name, logo, phone numbers, social links, announcement bar and footer — used on every page.', schema: [
    G('School identity', T('schoolName', 'School name'), T('wordTop', 'Logo wordmark (top)', { help: 'Shown in the header next to the crest, e.g. FAITH' }), T('wordBottom', 'Logo wordmark (bottom)'), T('tagline', 'Slogan', { help: 'Shown on the intro screen, home page, footer and browser tab. Words from "of" onwards are shown in gold.' }), T('urdu', 'Urdu line'), T('motto', 'Motto'), IMG('logo', 'Logo / crest'), TA('metaDescription', 'Google description', { help: 'Shown in Google search results (about 150 characters).' })),
    G('Contact & social links', LIST('phones', 'Admission phone numbers', { help: 'Shown in the top bar, call-to-action and admission form.' }), T('website', 'Website URL'), T('websiteLabel', 'Website label'), T('facebook', 'Facebook URL'), T('instagram', 'Instagram URL'), T('youtube', 'YouTube URL'), T('whatsapp', 'WhatsApp number', { help: 'With country code, e.g. 923001234567' })),
    G('Intro screen', TOG('splashEnabled', 'Show the intro screen (crest + slogan) when the site opens'), IMG('ogImage', 'Sharing image', { help: 'Shown when the website link is shared on WhatsApp or Facebook (1200 × 630).' })),
    G('Prospectus', TOG('prospectusEnabled', 'Show the prospectus (top bar, Home, Admissions and the floating button)'), TOG('prospectusAutoOpen', 'Open the prospectus pop-up automatically on a visitor\'s first visit'), T('prospectusTitle', 'Title'), TA('prospectusText', 'Short description'), T('prospectusPdf', 'PDF link', { help: 'The file visitors download. To publish a new edition, ask your developer to add the new PDF and its page images, then change the version below so everyone sees the pop-up again.' }), T('prospectusVersion', 'Edition / version', { help: 'Change this (e.g. 2027) to show the pop-up again to visitors who already saw it.' })),
    G('Announcement bar', TOG('announcementEnabled', 'Show announcement bar at the top of every page'), T('announcementText', 'Announcement text'), T('announcementLink', 'Link (optional)', { help: 'e.g. /admissions' })),
    G('Admissions & call to action', TOG('admissionsOpen', 'Admissions are open'), T('ctaEyebrow', 'Small heading'), T('ctaTitle', 'Title'), TA('ctaText', 'Text')),
    G('Footer', TA('footerAbout', 'About text'), REP('footerContacts', 'Contact blocks', [T('title', 'Title'), T('text', 'Address / text'), LIST('phones', 'Phones')], { titleKey: 'title' }), T('credit', 'Credit line'), T('creditUrl', 'Credit link', { help: 'The developer name links here.' }), TOG('showAdminButton', 'Show the Admin Panel button in the footer')),
  ] },
  { key: 'home', title: 'Home Page', icon: '🏠', page: '/', desc: 'Everything on the home page, from the hero banner to the student life cards.', schema: [
    G('Hero banner', T('heroTitleStart', 'Title start'), T('heroHighlight', 'Highlighted words (gold)'), T('heroTitleEnd', 'Title end'), TA('heroLead', 'Intro text'), IMGS('heroImages', 'Two hero photos', { help: 'The first two photos are shown side by side.' }), T('heroBadgeTitle', 'Badge title'), T('heroBadgeText', 'Badge text')),
    G('Stats bar', REP('stats', 'Stats', [T('value', 'Value'), T('label', 'Label')], { titleKey: 'value', sub: 'label' })),
    G('Moving gold strip', LIST('strip', 'Words / phrases')),
    G('Why choose us', T('featuresTitle', 'Title'), TA('featuresText', 'Text'), REP('features', 'Feature cards', [IMG('icon', 'Icon'), T('title', 'Title'), TA('text', 'Text')], { titleKey: 'title', imgKey: 'icon' })),
    G('About block', T('aboutTitle', 'Title'), LIST('aboutParagraphs', 'Paragraphs', { long: true }), LIST('aboutPoints', 'Tick points'), IMG('aboutImage', 'Photo'), T('aboutBadgeTitle', 'Badge title'), T('aboutBadgeText', 'Badge text')),
    G('Section headings', T('academicsTitle', 'Academics heading'), T('uniformTitle', 'Uniform heading'), T('uniformText', 'Uniform text'), T('campusesTitle', 'Campuses heading')),
    G('Parent partnership', T('partnershipTitle', 'Title'), TA('partnershipText', 'Text'), LIST('partnershipPoints', 'Tick points'), IMG('partnershipImage', 'Photo')),
    G('Moving photo strip', T('momentsTitle', 'Title'), IMGS('momentsImages', 'Photos')),
    G('Student life cards', REP('lifeCards', 'Cards', [IMG('image', 'Photo'), T('title', 'Title'), TA('text', 'Text')], { titleKey: 'title', imgKey: 'image' })),
  ] },
  { key: 'about', title: 'About & Values', icon: '📖', page: '/about', desc: 'Vision, mission, core values tree and the Advisory Board (shown on Home, About and Faculty).', schema: [
    G('Vision & mission', T('bannerText', 'Banner subtitle'), TA('vision', 'Vision'), TA('mission', 'Mission'), T('quranTitle', 'Third card title'), TA('quranText', 'Third card text')),
    G('Core values', T('valuesTitle', 'Title'), TA('valuesIntro', 'Intro'), REP('values', 'Values (up to 6 — drawn on the tree)', [T('name', 'Value'), { k: 'color', l: 'Gear colour', t: 'color' }, TA('text', 'Description')], { titleKey: 'name', max: 6 })),
    G('Advisory Board', T('leadersEyebrow', 'Small heading'), T('leadersTitle', 'Section title'), TA('leadersIntro', 'Intro text'), REP('leaders', 'Board members', [IMG('photo', 'Photo'), T('name', 'Name'), T('role', 'Role / title'), TA('quote', 'Quote / message')], { titleKey: 'name', imgKey: 'photo' })),
    G('Social responsibility', T('socialTitle', 'Title'), LIST('socialParagraphs', 'Paragraphs', { long: true })),
    G('Parent–school partnership', T('partnershipTitle', 'Title'), LIST('partnershipParagraphs', 'Paragraphs', { long: true }), IMGS('partnershipImages', 'Photos')),
  ] },
  { key: 'academics', title: 'Academics', icon: '🎓', page: '/academics', desc: 'Programmes, school stages, IPC and the grooming programme.', schema: [
    G('Page', T('bannerText', 'Banner subtitle'), REP('tiles', 'Programme tiles', [IMG('icon', 'Icon'), T('title', 'Title')], { titleKey: 'title', imgKey: 'icon' })),
    G('School stages', REP('stages', 'Stages', [T('name', 'Stage name'), T('age', 'Age / years label'), LIST('years', 'Classes'), IMG('image', 'Photo'), LIST('paragraphs', 'Paragraphs', { long: true }), REP('steps', 'Numbered steps (optional)', [T('title', 'Title'), T('text', 'Text')], { titleKey: 'title' })], { titleKey: 'name', imgKey: 'image' })),
    G('International Primary Curriculum', T('ipcTitle', 'Title'), LIST('ipcParagraphs', 'Paragraphs', { long: true }), IMG('ipcImage', 'Photo')),
    G('Complete Child Grooming Programme', T('ccgpTitle', 'Title'), T('ccgpText', 'Text'), LIST('ccgp', 'Activities')),
    G('Programme cards', REP('programs', 'Cards', [IMG('icon', 'Icon'), T('title', 'Title'), TA('text', 'Text')], { titleKey: 'title', imgKey: 'icon' })),
  ] },
  { key: 'campuses', title: 'Campuses', icon: '📍', page: '/branches', desc: 'Add, edit, hide or reorder campuses. Changes show on the campuses page, home page, footer and forms.', schema: [
    G('Campuses', REP('items', 'Campuses', [T('name', 'Campus name'), T('short', 'Short name (tab label)'), T('region', 'City / region'), T('address', 'Address'), T('tag', 'Card label'), IMG('image', 'Photo'), { k: 'imagePosition', l: 'Photo focus', t: 'select', options: [['', 'Centre'], ['50% 15%', 'Top'], ['50% 85%', 'Bottom']] }, TA('blurb', 'Description'), LIST('phones', 'Campus phone numbers'), TOG('showHelpline', 'If no campus phone, show the admission helpline'), T('facebook', 'Facebook page URL'), T('id', 'Link ID', { help: 'Used in links like /branches#model-town. Leave empty to create from the name.' }), TOG('visible', 'Show on website')], { titleKey: 'name', imgKey: 'image', sub: 'region', newItem: () => ({ name: 'New Campus', short: '', region: '', address: '', tag: 'Campus', image: '', imagePosition: '', blurb: '', phones: [], showHelpline: true, facebook: '', id: '', visible: true }) })),
    G('Campus page text', T('title', 'Heading'), T('bannerText', 'Banner subtitle'), TA('intro', 'Intro'), TA('note', 'Note below tabs'), T('classes', 'Classes offered'), T('medium', 'Medium'), LIST('programmes', 'Programmes chips'), LIST('everyCampus', '"At every campus" chips')),
  ] },
  { key: 'events', title: 'Events & Gallery', icon: '📸', page: '/student-life#events', desc: 'Event cards with photo galleries on the Student Life page.', schema: [
    G('Events', T('title', 'Section title'), TA('intro', 'Intro'), REP('items', 'Events', [T('title', 'Event title'), T('tag', 'Label'), TA('text', 'Description'), IMGS('images', 'Photos (first one is the main photo)'), TOG('visible', 'Show on website')], { titleKey: 'title', imgKey: 'images', sub: 'tag', newItem: () => ({ title: 'New Event', tag: '', text: '', images: [], visible: true }) })),
  ] },
  { key: 'studentLife', title: 'Student Life', icon: '⚽', page: '/student-life', desc: 'Facilities, sports, houses, competitions, library, medical care and partners.', schema: [
    G('Facilities', T('bannerText', 'Banner subtitle'), T('facilitiesTitle', 'Title'), TA('facilitiesText', 'Text'), REP('facilities', 'Facilities', [IMG('icon', 'Icon'), T('title', 'Title'), TA('text', 'Text')], { titleKey: 'title', imgKey: 'icon' })),
    G('Sports', T('sportsTitle', 'Title'), TA('sportsText', 'Text'), IMG('sportsImage', 'Photo')),
    G('Houses', T('housesTitle', 'Title'), TA('housesText', 'Text'), LIST('houses', 'Houses'), IMG('housesImage', 'Photo')),
    G('Competitions', T('competitionsTitle', 'Title'), TA('competitionsText', 'Text'), IMGS('competitionsImages', 'Photos')),
    G('Creative development & leadership', T('creativeTitle', 'Creative title'), LIST('creativeParagraphs', 'Creative paragraphs', { long: true }), T('leadershipTitle', 'Leadership title'), LIST('leadershipParagraphs', 'Leadership paragraphs', { long: true }), IMGS('leadershipImages', 'Photos')),
    G('Library, summer & medical', T('libraryTitle', 'Library title'), LIST('libraryParagraphs', 'Library paragraphs', { long: true }), IMGS('libraryImages', 'Library photos'), T('summerTitle', 'Summer title'), TA('summerText', 'Summer text'), T('medicalTitle', 'Medical title'), TA('medicalText', 'Medical text'), IMGS('medicalImages', 'Medical photos')),
    G('Medical partners', REP('partners', 'Partners', [T('name', 'Name'), TA('text', 'Address & phones')], { titleKey: 'name' })),
  ] },
  { key: 'faculty', title: 'Faculty & Training', icon: '👩‍🏫', page: '/faculty', desc: 'Teacher training programmes and career counselling. The Advisory Board is edited under About & Values.', schema: [
    G('Teacher training', T('bannerText', 'Banner subtitle'), TA('trainingIntro', 'Intro'), REP('training', 'Training programmes', [T('title', 'Title'), TA('text', 'Text')], { titleKey: 'title' })),
    G('Career counselling', T('careerTitle', 'Title'), LIST('careerParagraphs', 'Paragraphs', { long: true }), IMG('careerImage', 'Photo')),
  ] },
  { key: 'uniform', title: 'Uniform Shop', icon: '👕', page: '/uniform', desc: 'Products in the moving uniform row, featured item, sizes, prices and the uniform policy.', schema: [
    G('Products', REP('products', 'Uniform items', [T('name', 'Item name'), T('category', 'Category label', { help: 'e.g. Winter · All students' }), { k: 'groups', l: 'Filters', t: 'checks', options: GROUPS }, TA('text', 'Description'), IMG('image', 'Photo'), T('badge', 'Badge', { help: 'e.g. NEW or BESTSELLER (optional)' }), T('price', 'Price (optional)', { help: 'Shown only when "Show prices" is on.' }), REP('colors', 'Colours', [{ k: 'hex', l: 'Colour', t: 'color' }, T('name', 'Colour name')], { titleKey: 'name' }), TOG('sized', 'Has sizes'), T('id', 'Item ID', { help: 'Leave empty to create from the name.' }), TOG('visible', 'Show on website')], { titleKey: 'name', imgKey: 'image', sub: 'category', newItem: () => ({ name: 'New Item', category: '', groups: [], text: '', image: '', badge: '', price: '', colors: [], sized: true, id: '', visible: true }) }), LIST('sizes', 'Sizes (ages)'), TOG('showPrices', 'Show prices on the website'), TA('note', 'Note under the list')),
    G('Featured item', T('featureEyebrow', 'Small heading'), T('featureTitle', 'Title'), TA('featureText', 'Text'), LIST('featurePoints', 'Tick points'), IMG('featureImage', 'Photo'), T('featureProduct', 'Linked item ID', { help: 'Adds this item to the checklist from the featured box.' })),
    G('Uniform in real life', TA('realLifeText', 'Text'), REP('realLife', 'Photos', [IMG('image', 'Photo'), T('caption', 'Caption')], { titleKey: 'caption', imgKey: 'image' })),
    G('Uniform policy', T('bannerText', 'Banner subtitle'), TA('policyText', 'Policy text'), REP('policy', 'Groups', [T('group', 'Group'), LIST('items', 'Items')], { titleKey: 'group' })),
  ] },
  { key: 'admissions', title: 'Admissions', icon: '📝', page: '/admissions', desc: 'Admission steps, documents, fee policy and the enquiry form.', schema: [
    G('Steps', T('bannerText', 'Banner subtitle'), REP('steps', 'Steps', [T('title', 'Title'), TA('text', 'Text')], { titleKey: 'title' })),
    G('Admission assessment', T('assessmentTitle', 'Title'), TA('assessmentText', 'Intro'), REP('assessment', 'Assessment stages', [T('title', 'Title'), TA('text', 'Text')], { titleKey: 'title' }), TA('assessmentNote', 'Note (conditional acceptance etc.)')),
    G('Documents required', LIST('documents', 'Documents')),
    G('Fee policy', REP('fees', 'Fees', [T('charge', 'Charge'), TA('details', 'Details'), T('when', 'When')], { titleKey: 'charge', sub: 'when' }), TA('feeNote', 'Note')),
    G('Enquiry form', T('formTitle', 'Title'), TA('formText', 'Text'), LIST('formPoints', 'Tick points'), LIST('classes', 'Class options')),
    G('Disclaimer', TA('disclaimer', 'Disclaimer shown under the fee policy')),
  ] },
  { key: 'franchise', title: 'Franchise', icon: '🤝', page: '/franchise', desc: 'The franchise page: why partner, campus models, support, requirements, steps and the enquiry form. Franchise enquiries arrive in the Enquiries inbox.', schema: [
    G('Introduction', T('bannerText', 'Banner subtitle'), T('eyebrow', 'Small heading'), T('title', 'Title'), LIST('paragraphs', 'Paragraphs', { long: true }), LIST('points', 'Tick points'), IMG('image', 'Photo'), REP('highlights', 'Highlight numbers', [T('value', 'Value'), T('label', 'Label')], { titleKey: 'value', sub: 'label' })),
    G('Why partner with us', T('whyTitle', 'Title'), TA('whyText', 'Text'), REP('why', 'Reasons', [IMG('icon', 'Icon'), T('title', 'Title'), TA('text', 'Text')], { titleKey: 'title', imgKey: 'icon' })),
    G('Campus models', T('modelsTitle', 'Title'), TA('modelsText', 'Text'), REP('models', 'Models', [T('name', 'Model name'), T('classes', 'Classes'), T('badge', 'Badge (optional)', { help: 'e.g. Popular or Flagship — highlights the card.' }), TA('text', 'Description'), LIST('points', 'Tick points')], { titleKey: 'name', sub: 'classes' })),
    G('What partners receive', T('supportTitle', 'Title'), TA('supportText', 'Text'), REP('support', 'Support items', [T('title', 'Title'), TA('text', 'Text')], { titleKey: 'title' })),
    G('Requirements & investment', T('requirementsTitle', 'Requirements title'), LIST('requirements', 'Requirements'), T('investmentTitle', 'Investment title'), TA('investmentText', 'Investment text', { help: 'Add fee, setup cost or royalty figures here if you want them public.' })),
    G('Steps & FAQs', T('stepsTitle', 'Steps title'), REP('steps', 'Steps', [T('title', 'Title'), TA('text', 'Text')], { titleKey: 'title' }), T('faqTitle', 'FAQ title'), REP('faq', 'Questions', [T('q', 'Question'), TA('a', 'Answer')], { titleKey: 'q' })),
    G('Enquiry form', T('formTitle', 'Title'), TA('formText', 'Text'), LIST('formPoints', 'Tick points')),
  ] },
  { key: 'social', title: 'Social Media', icon: '📱', page: '/social', desc: 'The Social Media page: live Facebook feeds of each campus page, featured Facebook posts and Instagram posts.', schema: [
    G('Page text', T('bannerText', 'Banner subtitle'), T('eyebrow', 'Small heading'), T('title', 'Title'), TA('intro', 'Intro')),
    G('Facebook pages (live feed)', T('fbTitle', 'Feed heading'), T('fbText', 'Note under the list'), REP('pages', 'Facebook pages', [T('name', 'Page name'), T('region', 'City / area'), T('url', 'Facebook page link', { help: 'e.g. https://www.facebook.com/faithschoolattock' }), TOG('feed', 'Show latest posts (turn off if the page shows no posts)'), TOG('visible', 'Show on website')], { titleKey: 'name', sub: 'region', newItem: () => ({ name: 'New campus page', region: '', url: '', feed: true, visible: true }) })),
    G('Featured posts', T('featuredTitle', 'Title'), T('featuredText', 'Text'), REP('featured', 'Posts', [T('url', 'Post link', { help: 'Paste a Facebook post/video link or an Instagram post/reel link (open the post → Share → Copy link).' }), T('note', 'Your note (not shown)'), TOG('visible', 'Show on website')], { titleKey: 'note', newItem: () => ({ url: '', note: 'New post', visible: true }) })),
    G('Instagram', T('instaTitle', 'Title'), T('instaText', 'Text'), T('instagramUrl', 'Instagram profile link', { help: 'e.g. https://www.instagram.com/yourschool — also set it in Site Settings for the footer icons.' }), REP('instaPosts', 'Instagram posts', [T('url', 'Post or reel link', { help: 'e.g. https://www.instagram.com/p/ABC123/' }), T('note', 'Your note (not shown)'), TOG('visible', 'Show on website')], { titleKey: 'note', newItem: () => ({ url: '', note: 'New post', visible: true }) })),
  ] },
  { key: 'faq', title: 'FAQs', icon: '❓', page: '/faq', desc: 'Questions and answers for parents.', schema: [
    G('Questions', T('bannerText', 'Banner subtitle'), IMG('image', 'Photo'), REP('items', 'Questions', [T('q', 'Question'), TA('a', 'Answer')], { titleKey: 'q', newItem: () => ({ q: 'New question?', a: '' }) })),
  ] },
  { key: 'contact', title: 'Contact Page', icon: '☎️', page: '/contact', desc: 'Offices, phone numbers and office hours.', schema: [
    G('Offices', T('bannerText', 'Banner subtitle'), REP('locations', 'Locations', [T('label', 'Label'), T('title', 'Title'), T('address', 'Address'), LIST('phones', 'Phones')], { titleKey: 'title', sub: 'label' })),
    G('Contact details', TA('formText', 'Text beside the form'), LIST('otherPhones', 'Other phone numbers'), T('hours', 'Office hours')),
  ] },
];

/* ---------------- state ---------------- */
const S = { user: null, content: null, draft: null, key: null, dirty: false, meta: {}, newCount: 0 };
window.addEventListener('beforeunload', e => { if (S.dirty) { e.preventDefault(); e.returnValue = ''; } });

/* ---------------- login ---------------- */
function showLogin() { $('#app').hidden = true; $('#login').hidden = false; setTimeout(() => $('#lEmail').focus(), 50); }
$('#loginForm').addEventListener('submit', async e => {
  e.preventDefault();
  const btn = $('button[type=submit]', e.target), err = $('#loginErr');
  err.textContent = ''; btn.disabled = true; btn.textContent = 'Signing in…';
  try {
    await api('/login', { method: 'POST', body: { email: $('#lEmail').value, password: $('#lPass').value } });
    $('#lPass').value = ''; await boot();
  } catch (x) { err.textContent = x.message; }
  finally { btn.disabled = false; btn.textContent = 'Sign in'; }
});
$('.eye').addEventListener('click', () => { const i = $('#lPass'); i.type = i.type === 'password' ? 'text' : 'password'; });
$('#logout').addEventListener('click', async () => { if (S.dirty && !confirm('You have unsaved changes. Sign out anyway?')) return; S.dirty = false; await api('/logout', { method: 'POST' }).catch(() => {}); showLogin(); });
$('#burger').addEventListener('click', () => $('#side').classList.toggle('open'));

/* ---------------- boot & routing ---------------- */
async function boot() {
  let me;
  try { me = await api('/me'); } catch { return; }
  S.user = me.user; S.meta = me;
  $('#login').hidden = true; $('#app').hidden = false;
  $('#whoName').textContent = S.user.name; $('#whoEmail').textContent = S.user.email;
  S.content = await api('/content');
  banners();
  buildNav();
  route();
  if (S.user.mustChange) setTimeout(() => passwordModal(true), 300);
}

function banners() {
  const b = [];
  if (S.meta.database === 'temporary') b.push(['bad', '⚠️ <b>No database connected.</b> Changes on this Vercel deployment are temporary and will be lost. Connect a Neon Postgres database in Vercel → Storage, then redeploy.']);
  if (S.meta.vercel && !S.meta.blob) b.push(['warn', '📷 <b>Image uploads are off.</b> Connect a Vercel Blob store (Vercel → Storage → Blob) and redeploy to upload new photos. You can still pick from the built-in photos.']);
  if (S.user.mustChange) b.push(['warn', '🔒 You are using the default password. <a href="#account">Change it now</a> to keep the website safe.']);
  $('#banner').innerHTML = b.map(([c, t]) => `<div class="notice ${c}"><span>${t}</span></div>`).join('');
}

const NAV = [
  ['Overview'], ['dashboard', '📊', 'Dashboard'], ['enquiries', '📥', 'Enquiries'],
  ['Website content'], ...SECTIONS.map(s => ['section/' + s.key, s.icon, s.title]),
  ['Files & settings'], ['media', '🖼️', 'Media Library'], ['admins', '👥', 'Admin Users'], ['backup', '💾', 'Backup & Restore'], ['account', '🔑', 'My Account'],
];
function buildNav() {
  $('#nav').innerHTML = NAV.map(n => n.length === 1 ? `<div class="nav-h">${n[0]}</div>` : `<a class="nav-a" href="#${n[0]}" data-r="${n[0]}"><span class="ic">${n[1]}</span>${esc(n[2])}${n[0] === 'enquiries' ? '<span class="count" id="newCount" hidden></span>' : ''}</a>`).join('');
  refreshCount();
}
async function refreshCount() {
  try { const s = await api('/stats'); const c = $('#newCount'); if (c) { c.textContent = s.enquiries.fresh; c.hidden = !s.enquiries.fresh; } return s; } catch { return null; }
}
let lastHash = location.hash;
window.addEventListener('hashchange', () => {
  if (S.dirty && !confirm('You have unsaved changes. Leave this section without saving?')) { history.replaceState(null, '', lastHash); return; }
  S.dirty = false; route();
});
function route() {
  lastHash = location.hash;
  const r = (location.hash || '#dashboard').slice(1);
  $$('.nav-a').forEach(a => a.classList.toggle('on', a.dataset.r === r));
  $('#side').classList.remove('open');
  const view = $('#view'); view.innerHTML = '<p class="empty"><span class="spin"></span></p>';
  const [a, b] = r.split('/');
  const go = { dashboard: viewDashboard, enquiries: viewEnquiries, media: viewMedia, admins: viewAdmins, backup: viewBackup, account: viewAccount, section: () => viewSection(b) }[a] || viewDashboard;
  Promise.resolve(go()).catch(x => { view.innerHTML = `<div class="notice bad">${esc(x.message)}</div>`; });
  view.focus({ preventScroll: true }); window.scrollTo(0, 0);
}
const setTitle = t => { $('#topTitle').textContent = t; document.title = `${t} | Faith School Admin`; };

/* ---------------- dashboard ---------------- */
async function viewDashboard() {
  setTitle('Dashboard');
  const s = await refreshCount() || await api('/stats');
  const card = (v, l, hl, href) => `<a class="card stat${hl ? ' hl' : ''}" href="${href}" style="text-decoration:none"><b>${v}</b><span>${l}</span></a>`;
  const check = [
    [s.database === 'postgres' || s.database === 'local', s.database === 'postgres' ? 'Cloud database connected' : s.database === 'local' ? 'Local database (development)' : 'Connect a cloud database'],
    [s.blob || !S.meta.vercel, s.blob ? 'Image storage connected' : S.meta.vercel ? 'Connect Vercel Blob for uploads' : 'Image uploads saved locally'],
    [!S.user.mustChange, S.user.mustChange ? 'Change the default password' : 'Password changed'],
  ];
  $('#view').innerHTML = `
  <div class="ed-head"><div><h2>Welcome, ${esc(S.user.name)} 👋</h2><p>Manage every part of the website from here. Changes go live as soon as you save.</p></div><div class="ed-actions"><a class="btn gold" href="/" target="_blank" rel="noopener">Open website ↗</a></div></div>
  <div class="grid g4">${card(s.enquiries.fresh, 'New enquiries', true, '#enquiries')}${card(s.enquiries.week, 'Enquiries this week', false, '#enquiries')}${card(s.enquiries.total, 'Total enquiries', false, '#enquiries')}${card(s.counts.campuses, 'Campuses', false, '#section/campuses')}${card(s.counts.events, 'Events', false, '#section/events')}${card(s.counts.products, 'Uniform items', false, '#section/uniform')}${card(s.counts.faqs, 'FAQs', false, '#section/faq')}${card(s.media, 'Uploaded images', false, '#media')}</div>
  <div class="grid g2" style="margin-top:16px">
   <div class="card"><h3>Latest enquiries</h3>${s.recent.length ? `<ul class="list">${s.recent.map(r => `<li><span><b>${esc(r.name)}</b> · ${esc(r.phone)}<br><small class="muted">${esc(r.campus || '')} ${r.class_name ? '· ' + esc(r.class_name) : ''} · ${when(r.created_at)}</small></span><span class="pill ${esc(r.status)}">${esc(r.status)}</span></li>`).join('')}</ul><a href="#enquiries">View all enquiries →</a>` : '<p class="empty">No enquiries yet. Admission and contact forms on the website arrive here.</p>'}</div>
   <div class="card"><h3>Setup checklist</h3><ul class="list check">${check.map(([ok, t]) => `<li>${ok ? '✅' : '⚠️'} ${esc(t)}</li>`).join('')}</ul>
    <h3 style="margin-top:18px">Quick edits</h3><div class="quick">${SECTIONS.map(x => `<a class="btn ghost sm" href="#section/${x.key}">${x.icon} ${esc(x.title)}</a>`).join('')}</div></div>
  </div>
  <div class="card" style="margin-top:16px"><h3>Recent activity</h3>${s.activity.length ? `<ul class="list">${s.activity.map(a => `<li><span>${esc(a.actor || 'system')} — ${esc(a.action.replace(/-/g, ' '))} ${a.detail ? `<b>${esc(a.detail)}</b>` : ''}</span><small class="muted">${when(a.created_at)}</small></li>`).join('')}</ul>` : '<p class="empty">No activity yet.</p>'}</div>`;
}

/* ---------------- enquiries ---------------- */
async function viewEnquiries() {
  setTitle('Enquiries');
  const v = $('#view');
  v.innerHTML = `<div class="ed-head"><div><h2>Enquiries inbox</h2><p>Admission and contact form submissions from the website.</p></div><div class="ed-actions"><a class="btn ghost" href="/api/admin/enquiries.csv">⬇ Export to Excel (CSV)</a></div></div>
  <div class="card"><div class="toolbar"><input class="grow" id="eq" placeholder="Search name, phone, campus, message…" aria-label="Search"><select id="es" aria-label="Status"><option value="all">All statuses</option><option value="new">New</option><option value="contacted">Contacted</option><option value="admitted">Admitted</option><option value="closed">Closed</option></select><select id="et" aria-label="Type"><option value="all">All types</option><option value="admission">Admission</option><option value="contact">Contact</option><option value="franchise">Franchise</option></select></div><div id="elist"></div></div>`;
  let timer;
  const load = async () => {
    const q = new URLSearchParams({ q: $('#eq').value, status: $('#es').value, type: $('#et').value });
    const rows = await api('/enquiries?' + q);
    const box = $('#elist');
    if (!rows.length) { box.innerHTML = '<p class="empty">No enquiries match.</p>'; return; }
    box.innerHTML = `<table class="tbl"><thead><tr><th>Received</th><th>Parent / sender</th><th>Campus & class</th><th>Status</th><th></th></tr></thead><tbody>${rows.map(r => `
      <tr data-id="${r.id}"><td><small>${when(r.created_at)}</small><br><span class="pill">${esc(r.type)}</span></td>
      <td><b>${esc(r.name)}</b><br><a href="tel:${esc(r.phone.replace(/[^\d+]/g, ''))}">${esc(r.phone)}</a> · <a href="https://wa.me/${esc(r.phone.replace(/\D/g, '').replace(/^0/, '92'))}" target="_blank" rel="noopener">WhatsApp</a>${r.email ? ` · <a href="mailto:${esc(r.email)}">${esc(r.email)}</a>` : ''}${r.message ? `<div class="msg small" style="margin-top:6px">${esc(r.message)}</div>` : ''}</td>
      <td>${esc(r.campus || '—')}<br><small class="muted">${esc(r.class_name || '')}</small></td>
      <td><select data-st aria-label="Status">${['new', 'contacted', 'admitted', 'closed'].map(s => `<option ${s === r.status ? 'selected' : ''}>${s}</option>`).join('')}</select>
        <textarea data-notes placeholder="Private notes…" style="min-height:54px;margin-top:6px">${esc(r.notes || '')}</textarea></td>
      <td><button class="icon-btn del" data-del title="Delete" aria-label="Delete enquiry">🗑</button></td></tr>`).join('')}</tbody></table>`;
  };
  $('#eq').addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(load, 300); });
  $('#es').addEventListener('change', load); $('#et').addEventListener('change', load);
  $('#elist').addEventListener('change', async e => {
    const tr = e.target.closest('tr'); if (!tr) return;
    if (e.target.matches('[data-st]')) { await api('/enquiries/' + tr.dataset.id, { method: 'PATCH', body: { status: e.target.value } }); toast('Status updated'); refreshCount(); }
    if (e.target.matches('[data-notes]')) { await api('/enquiries/' + tr.dataset.id, { method: 'PATCH', body: { notes: e.target.value } }); toast('Notes saved'); }
  });
  $('#elist').addEventListener('click', async e => {
    if (!e.target.closest('[data-del]')) return;
    const tr = e.target.closest('tr'); if (!confirm('Delete this enquiry permanently?')) return;
    await api('/enquiries/' + tr.dataset.id, { method: 'DELETE' }); tr.remove(); toast('Enquiry deleted'); refreshCount();
  });
  await load();
}

/* ---------------- section editor ---------------- */
function viewSection(key) {
  const sec = SECTIONS.find(s => s.key === key);
  if (!sec) return viewDashboard();
  setTitle(sec.title);
  S.key = key; S.draft = clone(S.content[key] || {}); S.dirty = false;
  const v = $('#view');
  v.innerHTML = '';
  v.append(el('div', { class: 'ed-head' }, el('div', {}, el('h2', {}, `${sec.icon} ${sec.title}`), el('p', {}, sec.desc)),
    el('div', { class: 'ed-actions' }, el('a', { class: 'btn ghost', href: sec.page, target: '_blank', rel: 'noopener' }, 'Preview page ↗'),
      el('button', { class: 'btn danger', type: 'button', onclick: () => resetSection(sec) }, 'Reset to original'))));
  sec.schema.forEach((g, i) => {
    const d = el('details', { class: 'fgroup', open: i < 2 }, el('summary', {}, g.group));
    const body = el('div', { class: 'fbody' });
    g.fields.forEach(f => body.append(fieldNode(f, S.draft)));
    d.append(body); v.append(d);
  });
  const state = el('span', { class: 'state', id: 'saveState' }, 'All changes saved');
  v.append(el('div', { class: 'savebar' }, state, el('button', { class: 'btn ghost', type: 'button', onclick: () => { if (!S.dirty || confirm('Discard your unsaved changes?')) { S.dirty = false; viewSection(key); } } }, 'Discard'),
    el('button', { class: 'btn gold', type: 'button', id: 'saveBtn', onclick: () => saveSection(sec) }, '💾 Save changes')));
}
function markDirty() { S.dirty = true; const s = $('#saveState'); if (s) { s.textContent = '● Unsaved changes'; s.classList.add('dirty'); } }

function normalise(key, d) {
  const fixIds = list => { const seen = new Set(); (list || []).forEach(it => { let id = slugify(it.id || it.name) || 'item'; let base = id, n = 2; while (seen.has(id)) id = `${base}-${n++}`; seen.add(id); it.id = id; }); };
  if (key === 'campuses') fixIds(d.items);
  if (key === 'uniform') fixIds(d.products);
  return d;
}
async function saveSection(sec) {
  const btn = $('#saveBtn'); btn.disabled = true; btn.textContent = 'Saving…';
  try {
    const value = normalise(sec.key, clone(S.draft));
    await api('/content/' + sec.key, { method: 'PUT', body: { value } });
    S.content[sec.key] = value; S.draft = clone(value); S.dirty = false;
    const s = $('#saveState'); s.textContent = '✓ Saved — the website is updated'; s.classList.remove('dirty');
    toast('Saved! Changes are live on the website.');
    if (sec.key === 'campuses' || sec.key === 'uniform') viewSection(sec.key);
  } catch (x) { toast(x.message, true); }
  finally { btn.disabled = false; btn.textContent = '💾 Save changes'; }
}
async function resetSection(sec) {
  if (!confirm(`Reset "${sec.title}" to the original content? Your edits in this section will be replaced.`)) return;
  const r = await api(`/content/${sec.key}/reset`, { method: 'POST' });
  S.content[sec.key] = r.value; S.dirty = false; toast('Section reset to original'); viewSection(sec.key);
}

/* ----- field renderers ----- */
function fieldNode(f, obj) {
  const wrap = el('div', { class: 'field', 'data-field': f.k });
  const id = 'f' + Math.random().toString(36).slice(2, 9);
  const label = el('label', { for: id }, f.l);
  const help = f.help ? el('div', { class: 'help' }, f.help) : null;
  const set = v => { obj[f.k] = v; markDirty(); };
  switch (f.t) {
    case 'text': case 'textarea': {
      const inp = el(f.t === 'textarea' ? 'textarea' : 'input', { id, value: f.t === 'text' ? (obj[f.k] ?? '') : null });
      if (f.t === 'textarea') inp.value = obj[f.k] ?? '';
      inp.addEventListener('input', () => set(inp.value));
      add(wrap, label, help, inp); break;
    }
    case 'toggle': {
      const inp = el('input', { type: 'checkbox', id });
      inp.checked = obj[f.k] !== false;
      inp.addEventListener('change', () => set(inp.checked));
      add(wrap, el('label', { class: 'toggle', for: id }, inp, f.l), help); break;
    }
    case 'color': {
      const inp = el('input', { type: 'color', id, value: /^#[0-9a-f]{6}$/i.test(obj[f.k] || '') ? obj[f.k] : '#1f45c4' });
      const txt = el('input', { value: obj[f.k] || '', 'aria-label': f.l + ' code', style: 'max-width:120px' });
      inp.addEventListener('input', () => { txt.value = inp.value; set(inp.value); });
      txt.addEventListener('input', () => { if (/^#[0-9a-f]{6}$/i.test(txt.value)) inp.value = txt.value; set(txt.value); });
      add(wrap, label, el('div', { style: 'display:flex;gap:8px;align-items:center' }, inp, txt)); break;
    }
    case 'select': {
      const sel = el('select', { id }, ...f.options.map(([v, t]) => el('option', { value: v }, t)));
      sel.value = obj[f.k] || '';
      sel.addEventListener('change', () => set(sel.value));
      add(wrap, label, help, sel); break;
    }
    case 'checks': {
      const cur = new Set(obj[f.k] || []);
      const box = el('div', { class: 'checks', role: 'group', 'aria-label': f.l });
      f.options.forEach(([v, t]) => { const c = el('input', { type: 'checkbox', value: v }); c.checked = cur.has(v); c.addEventListener('change', () => { c.checked ? cur.add(v) : cur.delete(v); set([...cur]); }); box.append(el('label', {}, c, t)); });
      add(wrap, el('span', { class: 'lbl' }, f.l), box); break;
    }
    case 'image': add(wrap, el('span', { class: 'lbl' }, f.l), help, imageField(obj, f.k)); break;
    case 'images': add(wrap, el('span', { class: 'lbl' }, f.l), help, imagesField(obj, f.k)); break;
    case 'list': add(wrap, el('span', { class: 'lbl' }, f.l), help, listField(obj, f.k, f.long)); break;
    case 'repeat': add(wrap, el('span', { class: 'lbl' }, f.l), help, repeatField(obj, f)); break;
  }
  return wrap;
}

function listField(obj, k, long) {
  if (!Array.isArray(obj[k])) obj[k] = [];
  const box = el('div', { class: 'slist' });
  const draw = () => {
    box.innerHTML = '';
    obj[k].forEach((val, i) => {
      const inp = el(long ? 'textarea' : 'input', { 'aria-label': `Item ${i + 1}` }); inp.value = val;
      inp.addEventListener('input', () => { obj[k][i] = inp.value; markDirty(); });
      box.append(el('div', { class: 'si' }, inp,
        el('button', { class: 'icon-btn', type: 'button', title: 'Move up', 'aria-label': 'Move up', onclick: () => { if (i) { [obj[k][i - 1], obj[k][i]] = [obj[k][i], obj[k][i - 1]]; markDirty(); draw(); } } }, '↑'),
        el('button', { class: 'icon-btn del', type: 'button', title: 'Remove', 'aria-label': 'Remove', onclick: () => { obj[k].splice(i, 1); markDirty(); draw(); } }, '✕')));
    });
    box.append(el('button', { class: 'btn ghost sm add-row', type: 'button', onclick: () => { obj[k].push(''); markDirty(); draw(); const ins = $$('input,textarea', box); ins[ins.length - 1] && ins[ins.length - 1].focus(); } }, '+ Add'));
  };
  draw(); return box;
}

const openItems = new WeakSet();
function repeatField(obj, f) {
  if (!Array.isArray(obj[f.k])) obj[f.k] = [];
  const list = obj[f.k];
  const box = el('div', { class: 'rep' });
  const blank = () => f.newItem ? f.newItem() : Object.fromEntries(f.fields.map(x => [x.k, ['list', 'images', 'repeat', 'checks'].includes(x.t) ? [] : x.t === 'toggle' ? true : x.t === 'color' ? '#1f45c4' : '']));
  const draw = () => {
    box.innerHTML = '';
    list.forEach((it, i) => {
      const title = (f.titleKey && it[f.titleKey]) || `Item ${i + 1}`;
      const sub = f.sub && it[f.sub] ? ` — ${it[f.sub]}` : '';
      let img = f.imgKey ? it[f.imgKey] : null; if (Array.isArray(img)) img = img[0];
      const item = el('div', { class: 'ri' + (openItems.has(it) ? '' : ' closed') + (it.visible === false ? ' hidden-item' : '') });
      const head = el('div', { class: 'ri-h' }, el('span', { class: 'n' }, i + 1), img ? el('img', { src: img, alt: '' }) : null, el('span', { class: 't' }, title + sub + (it.visible === false ? ' (hidden)' : '')),
        el('button', { class: 'icon-btn', type: 'button', title: 'Move up', 'aria-label': 'Move up', onclick: ev => { ev.stopPropagation(); if (i) { [list[i - 1], list[i]] = [list[i], list[i - 1]]; markDirty(); draw(); } } }, '↑'),
        el('button', { class: 'icon-btn', type: 'button', title: 'Move down', 'aria-label': 'Move down', onclick: ev => { ev.stopPropagation(); if (i < list.length - 1) { [list[i + 1], list[i]] = [list[i], list[i + 1]]; markDirty(); draw(); } } }, '↓'),
        el('button', { class: 'icon-btn', type: 'button', title: 'Duplicate', 'aria-label': 'Duplicate', onclick: ev => { ev.stopPropagation(); if (f.max && list.length >= f.max) return toast(`Maximum ${f.max} items`, true); const c = clone(it); if ('id' in c) c.id = ''; list.splice(i + 1, 0, c); openItems.add(c); markDirty(); draw(); } }, '⧉'),
        el('button', { class: 'icon-btn del', type: 'button', title: 'Delete', 'aria-label': 'Delete', onclick: ev => { ev.stopPropagation(); if (confirm(`Delete "${title}"?`)) { list.splice(i, 1); markDirty(); draw(); } } }, '✕'));
      head.addEventListener('click', () => { item.classList.toggle('closed'); item.classList.contains('closed') ? openItems.delete(it) : openItems.add(it); });
      const body = el('div', { class: 'ri-b' });
      f.fields.forEach(sf => body.append(fieldNode(sf, it)));
      body.addEventListener('input', () => { const t = $('.t', head); t.textContent = ((f.titleKey && it[f.titleKey]) || `Item ${i + 1}`) + (f.sub && it[f.sub] ? ` — ${it[f.sub]}` : ''); });
      item.append(head, body); box.append(item);
    });
    box.append(el('button', { class: 'btn ghost sm add-row', type: 'button', onclick: () => { if (f.max && list.length >= f.max) return toast(`Maximum ${f.max} items`, true); const n = blank(); list.push(n); openItems.add(n); markDirty(); draw(); } }, '+ Add ' + (f.l.split(' (')[0].replace(/s$/, '').toLowerCase())));
  };
  draw(); return box;
}

function imageField(obj, k) {
  const prev = el('div', { class: 'prev' });
  const inp = el('input', { 'aria-label': 'Image URL', placeholder: '/assets/img/… or https://…' });
  const show = () => { prev.innerHTML = obj[k] ? `<img src="${esc(obj[k])}" alt="">` : 'No image'; inp.value = obj[k] || ''; };
  inp.addEventListener('change', () => { obj[k] = inp.value.trim(); markDirty(); show(); });
  const pick = async () => { const u = await pickImage(); if (u) { obj[k] = u; markDirty(); show(); } };
  const up = el('input', { type: 'file', accept: 'image/*', hidden: true });
  up.addEventListener('change', async () => { const f = up.files[0]; up.value = ''; if (!f) return; const u = await uploadFile(f); if (u) { obj[k] = u; markDirty(); show(); } });
  show();
  return el('div', { class: 'imgf' }, prev, el('div', { class: 'ctrl' }, el('div', { class: 'btns' },
    el('button', { class: 'btn sm', type: 'button', onclick: () => up.click() }, '⬆ Upload'),
    el('button', { class: 'btn ghost sm', type: 'button', onclick: pick }, '🖼 Choose from library'),
    obj[k] ? el('button', { class: 'btn ghost sm', type: 'button', onclick: () => { obj[k] = ''; markDirty(); show(); } }, 'Remove') : null), inp, up));
}

function imagesField(obj, k) {
  if (!Array.isArray(obj[k])) obj[k] = [];
  const box = el('div', { class: 'imgs' });
  const up = el('input', { type: 'file', accept: 'image/*', multiple: true, hidden: true });
  up.addEventListener('change', async () => { const files = [...up.files]; up.value = ''; for (const f of files) { const u = await uploadFile(f); if (u) obj[k].push(u); } markDirty(); draw(); });
  const draw = () => {
    box.innerHTML = '';
    obj[k].forEach((src, i) => box.append(el('div', { class: 'th' }, el('img', { src, alt: '' }), el('div', { class: 'ops' },
      el('button', { type: 'button', title: 'Move left', 'aria-label': 'Move left', onclick: () => { if (i) { [obj[k][i - 1], obj[k][i]] = [obj[k][i], obj[k][i - 1]]; markDirty(); draw(); } } }, '◀'),
      el('button', { type: 'button', title: 'Remove', 'aria-label': 'Remove photo', onclick: () => { obj[k].splice(i, 1); markDirty(); draw(); } }, '✕'),
      el('button', { type: 'button', title: 'Move right', 'aria-label': 'Move right', onclick: () => { if (i < obj[k].length - 1) { [obj[k][i + 1], obj[k][i]] = [obj[k][i], obj[k][i + 1]]; markDirty(); draw(); } } }, '▶')))));
    box.append(el('button', { class: 'addimg', type: 'button', onclick: () => up.click() }, '⬆ Upload'), el('button', { class: 'addimg', type: 'button', onclick: async () => { const u = await pickImage(); if (u) { obj[k].push(u); markDirty(); draw(); } } }, '🖼 Library'), up);
  };
  draw(); return box;
}

/* ----- uploads (compressed in the browser before sending) ----- */
function compress(file) {
  return new Promise((resolve, reject) => {
    if (/svg|gif/.test(file.type)) { const r = new FileReader(); r.onload = () => resolve(r.result); r.onerror = reject; r.readAsDataURL(file); return; }
    const img = new Image(), url = URL.createObjectURL(file);
    img.onload = () => {
      const max = 1600, sc = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement('canvas'); c.width = Math.round(img.width * sc); c.height = Math.round(img.height * sc);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
      let out = c.toDataURL('image/webp', 0.84); if (!out.startsWith('data:image/webp')) out = c.toDataURL('image/jpeg', 0.85);
      resolve(out);
    };
    img.onerror = () => reject(new Error('This file is not a supported image.'));
    img.src = url;
  });
}
async function uploadFile(file) {
  if (!file.type.startsWith('image/')) { toast('Please choose an image file.', true); return null; }
  toast(`Uploading ${file.name}…`);
  try { const data = await compress(file); const r = await api('/upload', { method: 'POST', body: { name: file.name, data } }); toast('Image uploaded'); return r.url; }
  catch (x) { toast(x.message, true); return null; }
}

/* ----- image picker modal ----- */
let builtIn = null;
function modal(html, small) { $('#modalBody').innerHTML = html; $('.modal-card').classList.toggle('sm', !!small); $('#modal').hidden = false; }
function closeModal() { $('#modal').hidden = true; const b = $('#modalBody'); b.innerHTML = ''; b.onclick = b.onkeydown = null; }
$('#modal').addEventListener('click', e => { if (e.target.id === 'modal') closeModal(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#modal').hidden && !$('#modal').dataset.lock) closeModal(); });

function pickImage() {
  return new Promise(async resolve => {
    if (!builtIn) builtIn = await fetch('/admin/assets.json').then(r => r.json()).catch(() => []);
    const uploaded = await api('/media').catch(() => []);
    modal(`<div style="display:flex;justify-content:space-between;align-items:center"><h3 style="margin:0">Choose an image</h3><button class="icon-btn" data-x aria-label="Close">✕</button></div>
      <div class="mtabs"><button data-t="up" aria-pressed="true">Uploaded (${uploaded.length})</button><button data-t="bi" aria-pressed="false">Built-in photos (${builtIn.length})</button><button data-t="new" aria-pressed="false">⬆ Upload new</button></div><div id="pickGrid"></div>`);
    const grid = $('#pickGrid');
    const done = u => { closeModal(); resolve(u); };
    const show = t => {
      $$('.mtabs button').forEach(b => b.setAttribute('aria-pressed', b.dataset.t === t));
      if (t === 'new') { const i = el('input', { type: 'file', accept: 'image/*' }); grid.innerHTML = ''; grid.append(el('div', { class: 'drop' }, el('p', {}, 'Choose an image from your computer or phone.'), i)); i.addEventListener('change', async () => { const u = i.files[0] && await uploadFile(i.files[0]); if (u) done(u); }); return; }
      const items = t === 'up' ? uploaded.map(m => ({ url: m.url, name: m.name })) : builtIn.map(u => ({ url: u, name: u.split('/').pop() }));
      grid.innerHTML = items.length ? `<div class="mgrid">${items.map(m => `<div class="mitem pick" data-u="${esc(m.url)}" tabindex="0" role="button" aria-label="Use ${esc(m.name)}"><img src="${esc(m.url)}" alt="" loading="lazy"><div class="mi"><span>${esc(m.name)}</span></div></div>`).join('')}</div>` : '<p class="empty">No uploaded images yet — use “Upload new”.</p>';
    };
    $('#modalBody').onclick = e => {
      if (e.target.closest('[data-x]')) { closeModal(); resolve(null); }
      const t = e.target.closest('.mtabs button'); if (t) show(t.dataset.t);
      const m = e.target.closest('.mitem.pick'); if (m) done(m.dataset.u);
    };
    $('#modalBody').onkeydown = e => { const m = e.target.closest('.mitem.pick'); if (m && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); done(m.dataset.u); } };
    show(uploaded.length ? 'up' : 'bi');
  });
}

/* ---------------- media library ---------------- */
async function viewMedia() {
  setTitle('Media Library');
  const v = $('#view');
  v.innerHTML = `<div class="ed-head"><div><h2>Media library</h2><p>Upload photos once and reuse them anywhere on the website. Photos are compressed automatically.</p></div></div>
  <label class="drop" id="drop"><b>Drop photos here</b> or click to choose (you can select many)<input type="file" accept="image/*" multiple hidden id="mfile"></label>
  <div id="mlist" style="margin-top:16px"></div>`;
  const load = async () => {
    const rows = await api('/media');
    $('#mlist').innerHTML = rows.length ? `<div class="mgrid">${rows.map(m => `<div class="mitem" data-id="${m.id}"><img src="${esc(m.url)}" alt="" loading="lazy"><div class="mi"><span title="${esc(m.name)}">${esc(m.name)}</span><button class="icon-btn" data-copy="${esc(m.url)}" title="Copy link" aria-label="Copy link">🔗</button><button class="icon-btn del" data-del title="Delete" aria-label="Delete">🗑</button></div></div>`).join('')}</div>` : '<p class="empty">No uploads yet. Built-in website photos are always available in the image picker.</p>';
  };
  const send = async files => { for (const f of files) await uploadFile(f); load(); };
  $('#mfile').addEventListener('change', e => send([...e.target.files]));
  const drop = $('#drop');
  ['dragenter', 'dragover'].forEach(t => drop.addEventListener(t, e => { e.preventDefault(); drop.classList.add('over'); }));
  ['dragleave', 'drop'].forEach(t => drop.addEventListener(t, e => { e.preventDefault(); drop.classList.remove('over'); }));
  drop.addEventListener('drop', e => send([...e.dataTransfer.files]));
  $('#mlist').addEventListener('click', async e => {
    const c = e.target.closest('[data-copy]'); if (c) { navigator.clipboard.writeText(location.origin + c.dataset.copy.replace(location.origin, '')).then(() => toast('Link copied')).catch(() => toast(c.dataset.copy)); return; }
    if (e.target.closest('[data-del]')) { const it = e.target.closest('.mitem'); if (!confirm('Delete this image? Pages using it will show an empty picture.')) return; await api('/media/' + it.dataset.id, { method: 'DELETE' }); it.remove(); toast('Image deleted'); }
  });
  load();
}

/* ---------------- admins ---------------- */
async function viewAdmins() {
  setTitle('Admin Users');
  const rows = await api('/admins'), sup = S.user.role === 'super';
  $('#view').innerHTML = `<div class="ed-head"><div><h2>Admin users</h2><p>People who can sign in to this panel.${sup ? '' : ' Only a super admin can add or remove users.'}</p></div></div>
  <div class="card"><table class="tbl"><thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Last sign-in</th><th></th></tr></thead><tbody>${rows.map(a => `<tr data-id="${a.id}"><td><b>${esc(a.name)}</b></td><td>${esc(a.email)}</td><td><span class="pill">${a.role === 'super' ? 'Super admin' : 'Admin'}</span></td><td><small>${a.last_login ? when(a.last_login) : 'Never'}</small></td><td>${sup && a.email !== S.user.email ? '<button class="icon-btn del" data-del aria-label="Remove admin">🗑</button>' : ''}</td></tr>`).join('')}</tbody></table></div>
  ${sup ? `<form class="card" id="addAdmin" style="margin-top:16px;display:grid;gap:12px;max-width:560px"><h3>Add an admin</h3><div class="row2"><div><label for="nn">Name</label><input id="nn" required></div><div><label for="ne">Email</label><input id="ne" type="email" required></div></div><div class="row2"><div><label for="np">Temporary password</label><input id="np" type="text" minlength="8" required></div><div><label for="nr">Role</label><select id="nr"><option value="admin">Admin (edit content)</option><option value="super">Super admin (also manage users & restore)</option></select></div></div><button class="btn gold" type="submit" style="justify-self:start">Add admin</button></form>` : ''}`;
  $('#view').addEventListener('click', async e => { if (!e.target.closest('[data-del]')) return; const tr = e.target.closest('tr'); if (!confirm('Remove this admin user?')) return; try { await api('/admins/' + tr.dataset.id, { method: 'DELETE' }); tr.remove(); toast('Admin removed'); } catch (x) { toast(x.message, true); } });
  const f = $('#addAdmin');
  if (f) f.addEventListener('submit', async e => { e.preventDefault(); try { await api('/admins', { method: 'POST', body: { name: $('#nn').value, email: $('#ne').value, password: $('#np').value, role: $('#nr').value } }); toast('Admin added'); viewAdmins(); } catch (x) { toast(x.message, true); } });
}

/* ---------------- backup ---------------- */
function viewBackup() {
  setTitle('Backup & Restore');
  const sup = S.user.role === 'super';
  $('#view').innerHTML = `<div class="ed-head"><div><h2>Backup & restore</h2><p>Download all website content as one file, and restore it any time.</p></div></div>
  <div class="grid g2"><div class="card"><h3>💾 Download backup</h3><p>Saves every section (text, campuses, events, uniform, FAQs…). Images stay in the media library.</p><a class="btn gold" href="/api/admin/backup">Download backup file</a></div>
  <div class="card"><h3>♻️ Restore from backup</h3><p>Replaces the website content with a backup file.${sup ? '' : ' <b>Only a super admin can restore.</b>'}</p><input type="file" id="rfile" accept="application/json" ${sup ? '' : 'disabled'}></div></div>`;
  const i = $('#rfile');
  i.addEventListener('change', async () => {
    const f = i.files[0]; if (!f) return;
    try { const j = JSON.parse(await f.text()); if (!confirm('Restore this backup? Current content will be replaced.')) return; const r = await api('/restore', { method: 'POST', body: { content: j.content || j } }); S.content = await api('/content'); toast(`Restored ${r.sections} sections`); }
    catch (x) { toast(x.message.includes('JSON') ? 'This file is not a valid backup.' : x.message, true); }
    i.value = '';
  });
}

/* ---------------- account ---------------- */
function viewAccount() {
  setTitle('My Account');
  $('#view').innerHTML = `<div class="ed-head"><div><h2>My account</h2><p>Signed in as <b>${esc(S.user.email)}</b></p></div></div><div class="card" style="max-width:520px">${passwordForm()}</div>`;
  bindPassword($('#view'), false);
}
const passwordForm = () => `<form id="pwForm" style="display:grid;gap:12px"><h3>Change password</h3><div><label for="pc">Current password</label><input id="pc" type="password" autocomplete="current-password" required></div><div><label for="pn">New password (8+ characters)</label><input id="pn" type="password" autocomplete="new-password" minlength="8" required></div><div><label for="pn2">Repeat new password</label><input id="pn2" type="password" autocomplete="new-password" minlength="8" required></div><button class="btn gold" type="submit" style="justify-self:start">Update password</button><p class="err" id="pwErr"></p></form>`;
function bindPassword(root, isModal) {
  $('#pwForm', root).addEventListener('submit', async e => {
    e.preventDefault(); const err = $('#pwErr', root); err.textContent = '';
    if ($('#pn', root).value !== $('#pn2', root).value) { err.textContent = 'The new passwords do not match.'; return; }
    try { await api('/password', { method: 'POST', body: { current: $('#pc', root).value, next: $('#pn', root).value } }); S.user.mustChange = false; banners(); toast('Password updated'); if (isModal) { delete $('#modal').dataset.lock; closeModal(); } else e.target.reset(); }
    catch (x) { err.textContent = x.message; }
  });
}
function passwordModal(force) {
  modal(`<h3>🔒 Set your own password</h3><p class="muted">You signed in with the default password. Choose a new one to keep the website safe.</p>${passwordForm()}${force ? '<button class="btn ghost sm" id="later" type="button">Remind me later</button>' : ''}`, true);
  $('#modal').dataset.lock = '1';
  bindPassword($('#modalBody'), true);
  const l = $('#later'); if (l) l.addEventListener('click', () => { delete $('#modal').dataset.lock; closeModal(); });
}

boot().then(() => { if ($('#app').hidden) showLogin(); }).catch(() => showLogin());
})();
