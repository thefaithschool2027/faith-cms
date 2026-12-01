<div align="center">

**Developed by [Syed Muhammad Tayyab](https://syed-m-tayyab-portfolio.netlify.app/)**

# The Faith School — Website & Admin Panel

A multi-page school website with a full admin panel. Every text, photo, campus, event, uniform item and FAQ on the site can be changed from the admin panel, and the change goes live as soon as it is saved.

`Node.js` · `Express` · `PostgreSQL (Neon)` · `Vercel Blob` · `Vercel`

</div>

---

## What's inside

| Part | What it does |
|---|---|
| **Website** (`/`) | 10 pages (Home, About, Faculty, FAQs, Academics, Student Life, Uniform, Campuses, Admissions, Contact), rendered from the database, light/dark theme, intro screen, moving uniform rail, event galleries |
| **Admin panel** (`/admin`) | Sign in, dashboard, enquiries inbox, an editor for every section, media library, admin users, backup & restore, change password |
| **Database** | PostgreSQL. Stores content, admins, enquiries, uploaded images and an activity log. Without a database URL it uses a built-in local database in `./.data` for development |
| **Image storage** | Vercel Blob in production; `public/uploads` locally. Photos are compressed in the browser (WebP, max 1600 px) before upload |

### Admin panel features
- **Dashboard:** new/weekly/total enquiries, counts, latest enquiries, recent activity and a setup checklist
- **Enquiries:** every admission and contact form submission, with search, filters, status (new → contacted → admitted → closed), private notes, call/WhatsApp links and CSV export for Excel
- **Content editors:** Site Settings (name, logo, phones, social links, announcement bar, intro screen, footer), Home, About & Values, Academics, Campuses, Events & Gallery, Student Life, Faculty, Uniform Shop, Admissions, FAQs, Contact
  - add, duplicate, reorder, hide or delete campuses, events, uniform items, FAQs, leaders, fees…
  - upload photos or choose from the library, unsaved-changes warning, reset any section to the original
- **Media library:** drag-and-drop uploads, copy link, delete
- **Admin users:** super admins can add or remove admins
- **Backup & restore:** download all content as one file and restore it later

### Security
bcrypt password hashes · signed httpOnly session cookie (7 days) · CSRF header check on every admin write · login rate limit (8 tries per 15 min) · all content HTML-escaped on render · SVG uploads with scripts rejected · honeypot spam filter on forms · `noindex` on the admin panel · forced password change for the default account.

---

## Run it on your computer

**Easiest (Windows):** double-click **`START-WEBSITE.bat`**. The first time, it downloads the required files (needs internet, about 1 minute), then opens the admin panel in your browser. Keep the black window open while you use the site.

Or from a terminal:

```bash
npm install
npm run dev
```

- Website: http://localhost:3000
- Admin: http://localhost:3000/admin
- First login: **admin@thefaithschool.com** / **FaithAdmin@123** (you are asked to change it)

Other commands:

```bash
npm test                     # end-to-end checks against a running server (BASE=https://your-site.vercel.app npm test)
npm run seed:reset           # put all website content back to the original
npm run seed:reset -- home   # reset just one section
```

---

## Publish on Vercel

1. **Push this folder to GitHub** (the `.gitignore` already leaves out `node_modules`, `.data` and `.env`).
2. **Import the repo** at [vercel.com/new](https://vercel.com/new). Framework preset: **Other**. Leave the build command empty; `vercel.json` already sets everything up.
3. **Add a database:** Project → **Storage** → **Create** → **Neon (Postgres)** → connect it to the project. This adds `DATABASE_URL` automatically. Tables and the original content are created on the first request.
4. **Add image storage:** Project → **Storage** → **Create** → **Blob** → choose a **Private** store → connect it. This adds `BLOB_READ_WRITE_TOKEN`. Uploaded photos are stored privately and streamed via `/api/media/*`.
5. **Add environment variables** (Project → Settings → Environment Variables):

   | Name | Value |
   |---|---|
   | `JWT_SECRET` | a long random string, e.g. the output of `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"` |
   | `ADMIN_EMAIL` | the school's admin email |
   | `ADMIN_PASSWORD` | a strong first password |
   | `ADMIN_NAME` | optional, shown in the panel |

6. **Redeploy** (Deployments → ⋯ → Redeploy) so the new variables are picked up.
7. Open `https://your-project.vercel.app/admin` and sign in.
8. Optional: Project → Settings → **Domains** to add the school's own domain.

> If you open the admin panel before connecting Neon, a red banner warns that changes are temporary. Vercel functions don't keep files between requests, which is why the site uses Postgres instead of SQLite.

---

## Project structure

```
api/index.js          Vercel serverless entry (exports the Express app)
server.js             Local server
src/app.js            Routes: public pages, enquiry form, admin API
src/render.js         Builds every page's HTML from database content
src/db.js             Postgres / local database, schema, migrations, seeding
src/auth.js           Sessions, roles, rate limiting
src/storage.js        Image uploads (Vercel Blob or local)
src/seed.json         Original website content
public/assets/        CSS, JS, images, logo
public/admin/         Admin panel (HTML + CSS + JS, no build step)
scripts/              reset.js, smoke-test.js, manifest.js
vercel.json           Rewrites, caching and function settings
```

### API summary
| Method | Path | Access |
|---|---|---|
| GET | `/api/health` | public |
| POST | `/api/enquiry` | public (admission/contact forms) |
| POST | `/api/admin/login`, `/api/admin/logout` | public / signed in |
| GET | `/api/admin/me`, `/stats`, `/content`, `/enquiries`, `/enquiries.csv`, `/media`, `/admins`, `/backup` | admin |
| PUT | `/api/admin/content/:section` | admin |
| POST | `/api/admin/content/:section/reset`, `/upload`, `/password` | admin |
| PATCH/DELETE | `/api/admin/enquiries/:id` | admin |
| DELETE | `/api/admin/media/:id` | admin |
| POST/DELETE | `/api/admin/admins`, `/api/admin/admins/:id` | super admin |
| POST | `/api/admin/restore` | super admin |

---

<div align="center">

**The Faith School** — Nazra · Hifz-ul-Quran · English Medium

Developed by [Syed Muhammad Tayyab](https://syed-m-tayyab-portfolio.netlify.app/)

</div>
