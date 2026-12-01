/* The Faith School CMS — admin authentication (JWT in an httpOnly cookie)
   Developed by Syed Muhammad Tayyab */
const crypto = require('crypto');
const { SignJWT, jwtVerify } = require('jose');

const COOKIE = 'faith_admin';
const MAX_AGE_S = 60 * 60 * 24 * 7; // 7 days
let warnedMissingSecret = false;

function cookieOptions() {
  return {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    secure: process.env.NODE_ENV === 'production' || !!process.env.VERCEL,
  };
}

function secretKey() {
  let s = process.env.JWT_SECRET;
  if (!s) {
    if (!warnedMissingSecret && (process.env.NODE_ENV === 'production' || process.env.VERCEL_ENV === 'production')) {
      warnedMissingSecret = true;
      console.warn('SECURITY WARNING: JWT_SECRET is not set. Set a strong 32+ byte random JWT_SECRET in production.');
    }
    // Stable fallback so sessions survive across serverless instances; set JWT_SECRET in production.
    const basis = (process.env.DATABASE_URL || process.env.POSTGRES_URL || 'faith-school-local-dev') + ':faith-cms';
    s = crypto.createHash('sha256').update(basis).digest('hex');
  }
  return new TextEncoder().encode(s);
}

async function issue(res, admin) {
  const token = await new SignJWT({ sub: String(admin.id), email: admin.email, name: admin.name, role: admin.role })
    .setProtectedHeader({ alg: 'HS256' }).setIssuedAt().setExpirationTime(`${MAX_AGE_S}s`).sign(secretKey());
  res.cookie(COOKIE, token, { ...cookieOptions(), maxAge: MAX_AGE_S * 1000 });
}

function clear(res) { res.clearCookie(COOKIE, cookieOptions()); }

async function readUser(req) {
  const token = req.cookies && req.cookies[COOKIE];
  if (!token) return null;
  try { const { payload } = await jwtVerify(token, secretKey()); return payload; } catch { return null; }
}

/* Protect admin API routes. Mutations must also carry the X-Requested-With header,
   which browsers never send cross-site without a CORS preflight (CSRF protection). */
function requireAdmin(roles) {
  return async (req, res, next) => {
    const user = await readUser(req);
    if (!user) return res.status(401).json({ error: 'Please sign in again.' });
    if (req.method !== 'GET' && req.get('X-Requested-With') !== 'FaithAdmin') return res.status(403).json({ error: 'Blocked request.' });
    if (roles && !roles.includes(user.role)) return res.status(403).json({ error: 'You do not have permission for this.' });
    req.admin = user;
    next();
  };
}

/* Simple brute-force protection for the login form (per IP, per instance). */
const attempts = new Map();
function loginAllowed(ip) {
  const a = attempts.get(ip);
  if (!a) return true;
  if (Date.now() - a.first > 15 * 60 * 1000) { attempts.delete(ip); return true; }
  return a.count < 8;
}
function loginFailed(ip) {
  const a = attempts.get(ip) || { count: 0, first: Date.now() };
  a.count++; attempts.set(ip, a);
}
function loginOk(ip) { attempts.delete(ip); }

module.exports = { issue, clear, readUser, requireAdmin, loginAllowed, loginFailed, loginOk };
