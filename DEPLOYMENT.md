# Production Deployment Guide — The Faith School Website & CMS

This guide walks through deploying **The Faith School CMS** (`Node.js` + `Express` + `Neon PostgreSQL` + `Vercel Blob`) to production on **Vercel**.

---

## 1. Prerequisites

Ensure the following tools and accounts are ready before deploying:

- **Node.js:** `>= 22.0.0` (LTS recommended)
- **npm:** `>= 10.0.0`
- **Git** and a **GitHub** account
- **Neon** account ([neon.tech](https://neon.tech)) or Vercel Storage Neon integration
- **Vercel** account ([vercel.com](https://vercel.com))
- **Vercel Blob** (Private store) for persistent image uploads in production

### Project Dependencies

Core runtime dependencies in `package.json`:
- `express` (`^4.21.2`) — HTTP server & API routing (`api/index.js`, `src/app.js`)
- `pg` (`^8.13.1`) — PostgreSQL client used for Neon pooled & direct connections (`src/db.js`)
- `@vercel/blob` (`^2.9.0`) — Persistent private cloud storage for uploaded images (`src/storage.js`)
- `bcryptjs` (`^2.4.3`) & `jose` (`^5.9.6`) — Password hashing & signed `httpOnly` JWT cookies (`src/auth.js`)
- `cookie-parser` (`^1.4.7`) — Cookie parsing middleware
- `@electric-sql/pglite` (`^0.2.15`, optional) — Local embedded PostgreSQL in `./.data/pg` for zero-setup local development

---

## 2. Neon Database Setup

### 2.1 Create a Neon Project

1. Sign in to the [Neon Console](https://console.neon.tech/).
2. Click **New Project**.
3. Choose a project name (e.g., `faith-school-cms`), PostgreSQL version (**16** or **17**), and the region closest to your Vercel serverless region (e.g., `aws-ap-southeast-1` or `aws-us-east-1`).
4. Create or select your database (default: `neondb`).

### 2.2 Obtain Pooled and Direct Connection Strings

In the Neon Console, open **Dashboard → Connection Details**:

1. **Pooled Connection String (`DATABASE_URL`)**
   - Toggle **Connection pooling: ON** (the hostname contains `-pooler`, e.g. `ep-xxxx-pooler.region.aws.neon.tech`).
   - Copy this string for `DATABASE_URL`.
   - Used by the Express serverless runtime on Vercel (`src/db.js`).

2. **Direct Connection String (`DIRECT_URL`)**
   - Toggle **Connection pooling: OFF** (the hostname does **not** contain `-pooler`).
   - Copy this string for `DIRECT_URL`.
   - Used by database migration scripts (`npm run db:migrate`, `npm run db:migrate-local`).

Example format (replace placeholders with your actual Neon credentials):

```env
DATABASE_URL="postgresql://neondb_owner:PASSWORD@ep-example-pooler.ap-southeast-1.aws.neon.tech/neondb?sslmode=require"
DIRECT_URL="postgresql://neondb_owner:PASSWORD@ep-example.ap-southeast-1.aws.neon.tech/neondb?sslmode=require"
```

> **Security Note:** Never hardcode credentials in source files or commit `.env` / `.env.local` to Git.

---

## 3. Local Environment Setup

1. Install dependencies:

```bash
npm install
```

2. Create `.env.local` from `.env.example` (do **not** commit `.env.local`):

```bash
cp .env.example .env.local
```

On Windows PowerShell:

```powershell
Copy-Item .env.example .env.local
```

3. Generate a strong `JWT_SECRET`:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

4. Edit `.env.local` and set:
   - `DATABASE_URL` (Neon **pooled** URL — leave empty only if using local `./.data/pg`)
   - `DIRECT_URL` (Neon **direct** URL)
   - `JWT_SECRET` (the 64-character hex string generated above)
   - `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_NAME` (used only when the `admins` table is empty)
   - `BLOB_READ_WRITE_TOKEN` (optional locally; required on Vercel for uploads)

5. Run the local verification build:

```bash
npm run build
```

6. Start the local server:

```bash
npm run dev
```

Open `http://localhost:3000` (website) and `http://localhost:3000/admin` (admin panel).

---

## 4. Database Migration

All schema migrations live in `migrations/` (`001_initial_schema.sql`) and preserve the existing 5 tables (`content`, `admins`, `enquiries`, `media`, `activity`), constraints, indexes (`enquiries_created_idx`), and `schema_migrations`.

### 4.1 Development vs. Production Commands

| Purpose | Command | Notes |
|---|---|---|
| Validate local `./.data/pg` DB | `node scripts/migrate.js --validate --local` | Read-only check on local embedded DB |
| Migrate local `./.data/pg` data into Neon | `npm run db:migrate-local` | Non-destructive copy (`ON CONFLICT DO NOTHING`), preserves IDs & password hashes, resets `SERIAL` sequences |
| Apply schema migrations to Neon (Production) | `npm run db:migrate` | Uses `DIRECT_URL` (fallback `DATABASE_URL`), runs pending `.sql` files in transactions, seeds missing sections only |
| Validate Neon DB schema & row counts | `npm run db:validate` | Read-only check verifying connection, tables, indexes, and applied migrations |
| Reset website CMS text to `seed.json` | `npm run seed:reset` | Keeps `admins` and `enquiries`; resets `content` only |

### 4.2 Migrating Existing Local Data to Neon (First-Time Setup)

If you have existing edits, admin accounts, enquiries, or media records in `./.data/pg`:

1. Ensure `DIRECT_URL` and `DATABASE_URL` in `.env.local` point to your Neon database.
2. Run the non-destructive local-to-Neon migration:

```bash
npm run db:migrate-local
```

3. Verify the migrated Neon database:

```bash
npm run db:validate
```

> **Note on Local Images:** Any images uploaded locally before connecting Vercel Blob are stored in `./public/uploads/` (`storage = 'local'`). Because Vercel serverless functions do not have persistent local disk storage, re-upload those images in **Admin Panel → Media Library** once `BLOB_READ_WRITE_TOKEN` is configured on Vercel.

### 4.3 Deploying Schema Updates to Production Neon

For fresh Neon databases or future schema updates:

```bash
npm run db:migrate
npm run db:validate
```

---

## 5. GitHub Setup

1. Verify `.gitignore` excludes `.env`, `.env.local`, `.data/`, `public/uploads/`, `.vercel/`, and `node_modules/`.
2. Initialize Git (if not already a repository) and check status:

```bash
git init
git status
```

Confirm that `.env`, `.env.local`, and `.data/` do **not** appear in `git status`.

3. Commit and push to GitHub:

```bash
git add .
git commit -m "Prepare Faith School CMS for Neon PostgreSQL and Vercel production"
git branch -M main
git remote add origin https://github.com/<YOUR_USERNAME>/<YOUR_REPO>.git
git push -u origin main
```

---

## 6. Vercel Deployment

### 6.1 Import Repository

1. Go to [vercel.com/new](https://vercel.com/new) and import your GitHub repository.
2. **Project Settings:**
   - **Framework Preset:** `Other`
   - **Root Directory:** `./` (the repository root containing `vercel.json` and `package.json`)
   - **Build Command:** Leave default/empty (`vercel.json` sets `"buildCommand": ""` and `"outputDirectory": "public"`)
   - **Install Command:** `npm install` (default)
   - **Node.js Version:** `22.x`

### 6.2 Connect Storage (Optional if using external Neon)

- **Vercel Blob (Required for Admin Image Uploads):**
  - Open your Vercel Project → **Storage** → **Create Database / Store** → **Blob** → choose a **Private** store → connect it to the project.
  - This automatically sets `BLOB_READ_WRITE_TOKEN` for Production/Preview.
  - Uploaded images are stored with `access: 'private'` and streamed securely through the Express route `GET /api/media/*` (`src/storage.js`, `src/app.js`) so `BLOB_READ_WRITE_TOKEN` is never exposed to clients.

### 6.3 Configure Environment Variables

Open **Project → Settings → Environment Variables** and configure for **Production** (and **Preview** if desired):

| Variable | Required | Value |
|---|---|---|
| `DATABASE_URL` | **Yes** | Neon **pooled** PostgreSQL connection string (`-pooler`) |
| `DIRECT_URL` | Recommended | Neon **direct** PostgreSQL connection string (used for migrations) |
| `JWT_SECRET` | **Yes** | Long random hex string (`crypto.randomBytes(32).toString('hex')`) |
| `BLOB_READ_WRITE_TOKEN` | **Yes** (for uploads) | Added automatically by Vercel Blob integration |
| `ADMIN_EMAIL` | Optional | Initial super admin email (e.g., `admin@thefaithschool.com`) |
| `ADMIN_PASSWORD` | Optional | Strong initial admin password (only used when `admins` table is empty) |
| `ADMIN_NAME` | Optional | Display name for initial admin (default: `Super Admin`) |
| `CONTENT_CACHE_MS` | Optional | In-memory content cache TTL in ms (default: `5000`) |

> Never prefix server secrets with `NEXT_PUBLIC_`. This Express app exposes no environment variables to client JS.

### 6.4 Run Migrations & Deploy

1. Before or immediately after setting `DATABASE_URL` / `DIRECT_URL`, run production migrations from your terminal (using the production Neon `DIRECT_URL`):

```bash
npm run db:migrate
npm run db:validate
```

2. Click **Deploy** (or **Deployments → ⋯ → Redeploy**) in Vercel so the serverless function picks up all environment variables.
3. Verify `/api/health` returns:

```json
{"ok":true,"database":"postgres","blob":true}
```

---

## 7. Domain Configuration

1. Open your Vercel Project → **Settings → Domains**.
2. Enter your school domain (e.g., `thefaithschool.com` and `www.thefaithschool.com`) and click **Add**.
3. Update DNS records at your domain registrar as instructed by Vercel:
   - **Apex/root domain (`@`):** `A` record pointing to `76.76.21.21` (or the IP shown in Vercel Domains).
   - **Subdomain (`www`):** `CNAME` record pointing to `cname.vercel-dns.com`.
4. Wait for DNS propagation and automatic HTTPS/TLS certificate provisioning in Vercel.
5. In the Admin Panel (**Site Settings**), update **Website URL** to your live HTTPS domain so `Schema.org` metadata and links reflect the production domain.

---

## 8. Post-Deployment Testing Checklist

After deployment, run the automated smoke test against your live site and verify key workflows manually:

```bash
BASE=https://your-production-domain.com ADMIN_EMAIL=admin@thefaithschool.com ADMIN_PASSWORD="your-password" npm test
```

### Manual Verification Checklist

- [ ] **Health Check:** `GET /api/health` returns `{"ok":true,"database":"postgres","blob":true}`.
- [ ] **Homepage (`/`):** Loads with school branding, stats, campuses, values tree, prospectus modal/reader, and light/dark theme toggle.
- [ ] **Public Pages:** `/about`, `/faculty`, `/faq`, `/social`, `/academics`, `/student-life`, `/uniform`, `/branches`, `/admissions`, `/franchise`, `/contact`, `/robots.txt`, `/sitemap.xml` all return HTTP `200`.
- [ ] **404 Handling:** Unknown URLs render the styled 404 page; unknown `/api/*` routes return JSON `404`.
- [ ] **Authentication (`/admin`):**
  - Sign in works and sets the `httpOnly`, `Secure` `faith_admin` cookie.
  - Default password prompt appears if `must_change` is true; changing password persists in Neon.
  - Signing out clears the session and blocks `/api/admin/stats` with `401`.
- [ ] **Admin Dashboard:** Shows live counts, no "temporary database" warning banner, and green cloud database + Blob storage checklist items.
- [ ] **Content Editors:** Editing a section (e.g., announcement bar or home text) saves to Neon and appears live on the public site.
- [ ] **Admissions, Contact & Franchise Forms:** Submitting a form saves to the `enquiries` table in Neon and appears in **Admin → Enquiries**; status updates, private notes, deletion, and CSV export (`/api/admin/enquiries.csv`) work.
- [ ] **Events & Campuses:** Adding/reordering/hiding an event or campus updates `/student-life#events` and `/branches`.
- [ ] **Media Library & Image Uploads:** Uploading a photo stores it in Vercel Blob, records it in `media`, renders it in the site, and deletes cleanly from both Neon and Blob.
- [ ] **Backup & Restore:** Downloading backup JSON works; super admin role restrictions block non-super admins from adding/removing admins or restoring backups.

---

## 9. Troubleshooting

### 1. Admin Panel Shows "No database connected — changes are temporary"
- **Cause:** `DATABASE_URL` is missing in Vercel Environment Variables, or was added after the last deployment without redeploying.
- **Fix:** Add `DATABASE_URL` (Neon pooled string) in **Vercel → Settings → Environment Variables** for **Production**, then trigger a **Redeploy**.

### 2. `password authentication failed` or `ENOTFOUND` on Neon
- **Cause:** Wrong credentials, paused/deleted Neon branch, or missing `?sslmode=require`.
- **Fix:** Copy fresh **Pooled** (`DATABASE_URL`) and **Direct** (`DIRECT_URL`) strings from the Neon Console and ensure `sslmode=require` is present.

### 3. Migrations Fail Through Pooled URL (`-pooler`)
- **Cause:** PgBouncer transaction pooling can interfere with certain DDL/session commands.
- **Fix:** Ensure `DIRECT_URL` (the non-pooled Neon hostname without `-pooler`) is set when running `npm run db:migrate` or `npm run db:migrate-local`.

### 4. Image Upload Error: "Image uploads need Vercel Blob" or `413` Payload Error
- **Cause:** `BLOB_READ_WRITE_TOKEN` is missing on Vercel, or an uncompressed file exceeded Vercel's 4.5 MB serverless body limit.
- **Fix:** Connect a **Private** Vercel Blob store in **Vercel → Storage → Blob**, redeploy, and keep uploads under 3 MB (browser compression automatically shrinks JPEG/PNG/WebP images before upload).

### 5. Logged Out Unexpectedly Between Requests on Vercel
- **Cause:** `JWT_SECRET` is unset or changed between deployments.
- **Fix:** Set a fixed 64-character hex `JWT_SECRET` in Vercel Environment Variables and redeploy.

### 6. Vercel Build or Function Runtime Error
- **Cause:** Incorrect Root Directory, outdated Node.js version, or missing `src/**` files in the serverless bundle.
- **Fix:**
  - Verify Vercel **Root Directory** points to the folder containing `vercel.json` and `package.json`.
  - Verify **Node.js Version** is `22.x` in **Vercel → Settings → General** (`engines.node >= 22`).
  - Keep `vercel.json` `functions["api/index.js"].includeFiles` set to `"src/**"`.
  - Run `npm run build` locally to catch syntax, JSON, or config errors before pushing.
