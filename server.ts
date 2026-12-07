import express from 'express';
import type { NextFunction, Request, Response } from 'express';
import path from 'path';
import fs from 'fs';
import net from 'net';
import crypto from 'crypto';
import zlib from 'node:zlib';
import { DatabaseSync } from 'node:sqlite';
import nodemailer from 'nodemailer';
import dotenv from 'dotenv';

dotenv.config({ quiet: true });

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 1);

const isDev = process.env.NODE_ENV !== 'production' && !!process.env.NGINX_PORT;
const PORT = isDev ? (Number(process.env.DEFAULT_APP_PORT) || 3000) : (Number(process.env.PORT) || 3000);

const getForwardedProto = (req: Request): string =>
  String(req.headers['x-forwarded-proto'] || '')
    .split(',')[0]
    .trim()
    .toLowerCase();

const getAllowedCorsHost = (hostname: string, reqHost: string): boolean => {
  const cleanReqHost = reqHost.split(':')[0].toLowerCase();
  const cleanOriginHost = hostname.toLowerCase();
  if (!cleanOriginHost) return false;
  if (cleanOriginHost === cleanReqHost) return true;
  if (cleanOriginHost === 'localhost' || cleanOriginHost === '127.0.0.1') return true;
  if (cleanOriginHost === 'glauniversity.online' || cleanOriginHost === 'www.glauniversity.online') return true;
  if (cleanOriginHost.endsWith('.run.app')) return true;
  const appUrlRaw = process.env.APP_URL?.trim();
  if (appUrlRaw) {
    try {
      if (new URL(appUrlRaw).hostname.toLowerCase() === cleanOriginHost) return true;
    } catch {
      // Ignore invalid APP_URL
    }
  }
  return false;
};

// Target notification email (ignore legacy mrvidhya11@gmail.com env fallback if still present)
const EMAIL_REGEX = /^[^\s@<>()[\]\\,;:\s@"]+@[^\s@<>()[\]\\,;:\s@"]+\.[^\s@<>()[\]\\,;:\s@"]{2,}$/;
const configuredEnvEmail = process.env.LEAD_NOTIFICATION_EMAIL?.trim();
const TARGET_NOTIFICATION_EMAIL =
  configuredEnvEmail &&
  EMAIL_REGEX.test(configuredEnvEmail) &&
  configuredEnvEmail.toLowerCase() !== 'mrvidhya11@gmail.com'
    ? configuredEnvEmail
    : 'onlineadmissionguide@gmail.com';

const TOKEN_TTL_MS = 12 * 60 * 60 * 1000; // 12 hours

// Production HTTP -> HTTPS enforcement (skipping internal health checks and local hosts)
app.use((req: Request, res: Response, next: NextFunction) => {
  if (
    process.env.NODE_ENV === 'production' &&
    (req.method === 'GET' || req.method === 'HEAD') &&
    req.path !== '/health' &&
    req.path !== '/api/health' &&
    !req.secure &&
    getForwardedProto(req) === 'http'
  ) {
    const rawHost = String(req.get('host') || '');
    const hostOnly = rawHost.split(':')[0].toLowerCase();
    if (hostOnly && hostOnly !== 'localhost' && hostOnly !== '127.0.0.1') {
      const safeHost = rawHost.replace(/[^a-zA-Z0-9.\-:]/g, '');
      return res.redirect(301, `https://${safeHost}${req.originalUrl}`);
    }
  }
  return next();
});

// Security headers (preserving iframe compatibility for embedded preview)
app.use((req: Request, res: Response, next: NextFunction) => {
  const isHttps = req.secure || getForwardedProto(req) === 'https';
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  res.setHeader('X-Permitted-Cross-Domain-Policies', 'none');
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin-allow-popups');
  if (!req.path.startsWith('/api/media/')) {
    const baseCsp =
      "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' data: https://fonts.gstatic.com; img-src 'self' data: blob: https:; frame-src 'self' https://player.vimeo.com https://www.youtube.com https://www.youtube-nocookie.com; connect-src 'self' https://*.supabase.co https://formsubmit.co; object-src 'none'; base-uri 'self'; form-action 'self'";
    res.setHeader('Content-Security-Policy', isHttps ? `${baseCsp}; upgrade-insecure-requests` : baseCsp);
  }
  if (isHttps) {
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  }
  if (req.path.startsWith('/api/') && !req.path.startsWith('/api/media/')) {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
  }
  if (req.path.startsWith('/admin')) {
    res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  }
  next();
});

// Origin / CSRF protection on state-changing API mutations
app.use('/api', (req: Request, res: Response, next: NextFunction) => {
  if (req.method === 'GET' || req.method === 'HEAD' || req.method === 'OPTIONS') {
    return next();
  }
  const originHeader = req.headers.origin;
  if (typeof originHeader === 'string' && originHeader.trim()) {
    try {
      const parsedOrigin = new URL(originHeader.trim());
      const reqHost = String(req.get('host') || '');
      if (!getAllowedCorsHost(parsedOrigin.hostname, reqHost)) {
        return res.status(403).json({
          success: false,
          error: 'Cross-origin API mutation blocked.',
        });
      }
    } catch {
      return res.status(403).json({
        success: false,
        error: 'Invalid request origin.',
      });
    }
  }
  return next();
});

// Built-in Brotli / Gzip HTTP compression middleware for text, HTML, CSS, JS, JSON, SVG & XML
const COMPRESSIBLE_MIME_RE = /^(?:text\/|application\/(?:javascript|json|xml|rss\+xml|manifest\+json|x-javascript)|image\/svg\+xml)/i;
app.use((req: Request, res: Response, next: NextFunction) => {
  if (req.method === 'HEAD' || req.headers.range) return next();
  const acceptEnc = String(req.headers['accept-encoding'] || '').toLowerCase();
  const enc: 'br' | 'gzip' | null = acceptEnc.includes('br')
    ? 'br'
    : acceptEnc.includes('gzip')
      ? 'gzip'
      : null;

  res.vary('Accept-Encoding');
  if (!enc) return next();

  const origWrite = res.write.bind(res);
  const origEnd = res.end.bind(res);
  let decided = false;
  let compressor: zlib.BrotliCompress | zlib.Gzip | null = null;
  let ended = false;

  const shouldCompress = (): boolean => {
    if (res.statusCode < 200 || res.statusCode >= 300 || res.statusCode === 204 || res.statusCode === 205) {
      return false;
    }
    if (res.getHeader('Content-Encoding')) return false;
    const cc = String(res.getHeader('Cache-Control') || '');
    if (cc.toLowerCase().includes('no-transform')) return false;
    const ct = String(res.getHeader('Content-Type') || '');
    if (!COMPRESSIBLE_MIME_RE.test(ct)) return false;
    const clHeader = res.getHeader('Content-Length');
    if (clHeader !== undefined && Number(clHeader) > 0 && Number(clHeader) < 1024) {
      return false;
    }
    return true;
  };

  const initCompressor = (firstChunkSize: number | null) => {
    if (decided) return;
    decided = true;
    if (!shouldCompress()) return;
    if (firstChunkSize !== null && firstChunkSize < 1024 && !res.getHeader('Content-Length')) {
      return;
    }
    res.removeHeader('Content-Length');
    res.setHeader('Content-Encoding', enc);
    compressor =
      enc === 'br'
        ? zlib.createBrotliCompress({
            params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 4 },
          })
        : zlib.createGzip({ level: 6 });

    compressor.on('data', (chunk: Buffer) => {
      if (!res.writableEnded) origWrite(chunk);
    });
    compressor.on('end', () => {
      if (!res.writableEnded) origEnd();
    });
    compressor.on('error', () => {
      if (!res.writableEnded) origEnd();
    });
  };

  const toBuffer = (chunk: unknown, encoding?: BufferEncoding): Buffer => {
    if (Buffer.isBuffer(chunk)) return chunk;
    if (typeof chunk === 'string') return Buffer.from(chunk, encoding || 'utf8');
    if (chunk instanceof Uint8Array) return Buffer.from(chunk);
    return Buffer.from(String(chunk));
  };

  res.write = ((chunk: unknown, encodingOrCb?: BufferEncoding | ((err?: Error | null) => void), cb?: (err?: Error | null) => void) => {
    const encoding = typeof encodingOrCb === 'string' ? encodingOrCb : undefined;
    const callback = typeof encodingOrCb === 'function' ? encodingOrCb : cb;
    if (ended) return false;
    if (!decided) {
      initCompressor(null);
    }
    if (compressor) {
      return compressor.write(toBuffer(chunk, encoding), callback);
    }
    return origWrite(chunk as string | Buffer, encoding as BufferEncoding, callback);
  }) as typeof res.write;

  res.end = ((chunk?: unknown, encodingOrCb?: BufferEncoding | (() => void), cb?: () => void) => {
    const encoding = typeof encodingOrCb === 'string' ? encodingOrCb : undefined;
    const callback = typeof encodingOrCb === 'function' ? encodingOrCb : cb;
    if (ended) return res;
    ended = true;

    const hasChunk = chunk !== undefined && chunk !== null && typeof chunk !== 'function';
    const buf = hasChunk ? toBuffer(chunk, encoding) : null;

    if (!decided) {
      initCompressor(buf ? buf.length : 0);
    }

    if (compressor) {
      if (callback) compressor.once('end', callback);
      if (buf && buf.length > 0) compressor.write(buf);
      compressor.end();
      return res;
    }
    if (hasChunk) {
      return origEnd(buf as Buffer, callback);
    }
    return origEnd(typeof chunk === 'function' ? chunk : callback);
  }) as typeof res.end;

  next();
});

// Body parsers (larger JSON allowance scoped strictly to /api/media uploads)
app.use('/api/media', express.json({ limit: '8mb' }));
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));

// Serve static assets from public folder with long-lived caching
app.use(express.static(path.join(process.cwd(), 'public'), { maxAge: '30d', etag: true }));

// Ensure server data directory exists and initialize SQLite database
const DATA_DIR = path.join(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'gla_leads.db');
const LEGACY_LEADS_FILE = path.join(DATA_DIR, 'leads_store.json');

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

const db = new DatabaseSync(DB_FILE);
db.exec('PRAGMA journal_mode = WAL;');
db.exec('PRAGMA busy_timeout = 5000;');
const checkpointDb = () => {
  try {
    db.exec('PRAGMA wal_checkpoint(TRUNCATE);');
  } catch {
    // Ignore non-fatal WAL checkpoint error
  }
};
db.exec(`
  CREATE TABLE IF NOT EXISTS leads (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    reference_id TEXT UNIQUE NOT NULL,
    full_name TEXT NOT NULL,
    phone TEXT NOT NULL,
    whatsapp TEXT NOT NULL,
    email TEXT NOT NULL,
    program TEXT NOT NULL,
    city TEXT NOT NULL DEFAULT '',
    state TEXT NOT NULL DEFAULT '',
    qualification TEXT NOT NULL DEFAULT '',
    message TEXT NOT NULL DEFAULT '',
    payment_method TEXT NOT NULL DEFAULT '',
    lead_source TEXT NOT NULL DEFAULT 'Website Lead Form',
    submission_time TEXT NOT NULL,
    timestamp_iso TEXT NOT NULL,
    notification_recipient TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
  CREATE INDEX IF NOT EXISTS idx_leads_created_at ON leads(created_at DESC);
  CREATE INDEX IF NOT EXISTS idx_leads_email ON leads(email);

  CREATE TABLE IF NOT EXISTS admin_config (
    key TEXT PRIMARY KEY,
    value_hash TEXT NOT NULL,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS admin_users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    admin_id TEXT UNIQUE NOT NULL,
    display_name TEXT NOT NULL DEFAULT '',
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'admin',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS blog_posts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    slug TEXT UNIQUE NOT NULL,
    title TEXT NOT NULL,
    excerpt TEXT NOT NULL DEFAULT '',
    content TEXT NOT NULL,
    category TEXT NOT NULL DEFAULT 'Course Guide',
    author TEXT NOT NULL DEFAULT 'GLA Online Academic Editorial',
    image TEXT NOT NULL DEFAULT '/gla_banner_1.webp',
    image_alt TEXT NOT NULL DEFAULT '',
    read_time TEXT NOT NULL DEFAULT '5 min read',
    published_date TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'published',
    featured INTEGER NOT NULL DEFAULT 0,
    seo_title TEXT NOT NULL DEFAULT '',
    seo_description TEXT NOT NULL DEFAULT '',
    focus_keyword TEXT NOT NULL DEFAULT '',
    keywords TEXT NOT NULL DEFAULT '',
    canonical_url TEXT NOT NULL DEFAULT '',
    no_index INTEGER NOT NULL DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
  CREATE INDEX IF NOT EXISTS idx_blog_posts_slug ON blog_posts(slug);
  CREATE INDEX IF NOT EXISTS idx_blog_posts_status ON blog_posts(status);

  CREATE TABLE IF NOT EXISTS cms_categories (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    slug TEXT UNIQUE NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS cms_authors (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    slug TEXT UNIQUE NOT NULL,
    role TEXT NOT NULL DEFAULT 'Editorial Contributor',
    bio TEXT NOT NULL DEFAULT '',
    avatar TEXT NOT NULL DEFAULT '/gla-crest-logo.png',
    email TEXT NOT NULL DEFAULT '',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS cms_tags (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    slug TEXT UNIQUE NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS cms_media (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    filename TEXT NOT NULL,
    mime_type TEXT NOT NULL,
    size_bytes INTEGER NOT NULL DEFAULT 0,
    data_url TEXT NOT NULL,
    alt_text TEXT NOT NULL DEFAULT '',
    title_text TEXT NOT NULL DEFAULT '',
    caption TEXT NOT NULL DEFAULT '',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS cms_settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL DEFAULT '',
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
`);

// Safe incremental schema upgrades (preserving all pre-existing records)
const safeAlter = (sql: string) => {
  try {
    db.exec(sql);
  } catch {
    // Column already exists
  }
};

safeAlter("ALTER TABLE leads ADD COLUMN supabase_synced INTEGER NOT NULL DEFAULT 0");
safeAlter("ALTER TABLE leads ADD COLUMN supabase_note TEXT NOT NULL DEFAULT ''");
safeAlter("ALTER TABLE leads ADD COLUMN university_name TEXT NOT NULL DEFAULT 'GLA Online University'");
safeAlter("ALTER TABLE leads ADD COLUMN university_slug TEXT NOT NULL DEFAULT 'gla'");
safeAlter("ALTER TABLE leads ADD COLUMN source_type TEXT NOT NULL DEFAULT 'website'");
safeAlter("ALTER TABLE leads ADD COLUMN source_page TEXT NOT NULL DEFAULT ''");
safeAlter("ALTER TABLE leads ADD COLUMN source_url TEXT NOT NULL DEFAULT ''");
safeAlter("ALTER TABLE leads ADD COLUMN source_blog_title TEXT NOT NULL DEFAULT ''");
safeAlter("ALTER TABLE leads ADD COLUMN source_blog_slug TEXT NOT NULL DEFAULT ''");
safeAlter("ALTER TABLE leads ADD COLUMN form_name TEXT NOT NULL DEFAULT 'Admission Enquiry Form'");
safeAlter("ALTER TABLE leads ADD COLUMN lead_status TEXT NOT NULL DEFAULT 'New'");

safeAlter("ALTER TABLE blog_posts ADD COLUMN category_id INTEGER");
safeAlter("ALTER TABLE blog_posts ADD COLUMN author_id INTEGER");
safeAlter("ALTER TABLE blog_posts ADD COLUMN tags_json TEXT NOT NULL DEFAULT '[]'");
safeAlter("ALTER TABLE blog_posts ADD COLUMN faqs_json TEXT NOT NULL DEFAULT '[]'");
safeAlter("ALTER TABLE blog_posts ADD COLUMN cta_enabled INTEGER NOT NULL DEFAULT 1");
safeAlter("ALTER TABLE blog_posts ADD COLUMN cta_title TEXT NOT NULL DEFAULT ''");
safeAlter("ALTER TABLE blog_posts ADD COLUMN cta_button_text TEXT NOT NULL DEFAULT 'Apply Now'");
safeAlter("ALTER TABLE blog_posts ADD COLUMN cta_course TEXT NOT NULL DEFAULT ''");
safeAlter("ALTER TABLE blog_posts ADD COLUMN og_title TEXT NOT NULL DEFAULT ''");
safeAlter("ALTER TABLE blog_posts ADD COLUMN og_description TEXT NOT NULL DEFAULT ''");
safeAlter("ALTER TABLE blog_posts ADD COLUMN og_image TEXT NOT NULL DEFAULT ''");
safeAlter("ALTER TABLE blog_posts ADD COLUMN image_title TEXT NOT NULL DEFAULT ''");
safeAlter("ALTER TABLE blog_posts ADD COLUMN scheduled_at TEXT NOT NULL DEFAULT ''");
safeAlter("ALTER TABLE blog_posts ADD COLUMN published_at TEXT NOT NULL DEFAULT ''");
safeAlter("ALTER TABLE blog_posts ADD COLUMN views_count INTEGER NOT NULL DEFAULT 0");
safeAlter("ALTER TABLE cms_media ADD COLUMN public_url TEXT NOT NULL DEFAULT ''");

// Sanitization, escaping, and validation helpers
const CONTROL_CHARS_RE = /[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g;

const sanitizeText = (val: unknown, maxLen: number): string => {
  if (typeof val !== 'string' && typeof val !== 'number') return '';
  return String(val).replace(CONTROL_CHARS_RE, '').trim().slice(0, maxLen);
};

const stripHeaderNewlines = (val: string): string => val.replace(/[\r\n]+/g, ' ').trim();

const escapeHtml = (val: string): string =>
  val
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const sanitizeBlogSlug = (val: unknown): string => {
  return String(val || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 110);
};

const validateSafeBlogUrl = (rawVal: unknown, fallback = ''): string => {
  const str = sanitizeText(rawVal, 1000);
  if (!str) return fallback;
  if (str.startsWith('/') && !str.startsWith('//')) return str;
  try {
    const parsed = new URL(str);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return str;
    }
  } catch {
    return fallback;
  }
  return fallback;
};

const formatDisplayDate = (d = new Date()): string => {
  try {
    return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  } catch {
    return d.toISOString().slice(0, 10);
  }
};

const estimateServerReadTime = (content: string): string => {
  const words = content.replace(/[#*_`[\]()>-]/g, ' ').trim().split(/\s+/).filter(Boolean).length;
  return `${Math.max(1, Math.ceil(words / 180))} min read`;
};

const parseJsonArray = <T>(raw: unknown): T[] => {
  if (Array.isArray(raw)) return raw as T[];
  if (typeof raw !== 'string' || !raw.trim()) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch {
    return [];
  }
};

// Prepared Statements
const insertLeadStmt = db.prepare(`
  INSERT OR IGNORE INTO leads (
    reference_id, full_name, phone, whatsapp, email, program,
    city, state, qualification, message, payment_method, lead_source,
    submission_time, timestamp_iso, notification_recipient,
    university_name, university_slug, source_type, source_page, source_url,
    source_blog_title, source_blog_slug, form_name, lead_status
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`);

const updateSupabaseStatusStmt = db.prepare(
  'UPDATE leads SET supabase_synced = ?, supabase_note = ? WHERE reference_id = ?'
);

const updateLeadStatusStmt = db.prepare('UPDATE leads SET lead_status = ? WHERE reference_id = ?');

const listUnsyncedLeadsStmt = db.prepare(`
  SELECT
    reference_id AS referenceId,
    full_name AS fullName,
    phone, whatsapp, email, program, city, state, qualification, message,
    payment_method AS paymentMethod, lead_source AS leadSource,
    submission_time AS submissionTime, timestamp_iso AS timestampIso,
    notification_recipient AS notificationRecipient,
    university_name AS universityName, university_slug AS universitySlug,
    source_type AS sourceType, source_page AS sourcePage, source_url AS sourceUrl,
    source_blog_title AS sourceBlogTitle, source_blog_slug AS sourceBlogSlug,
    form_name AS formName, lead_status AS leadStatus
  FROM leads
  WHERE supabase_synced = 0
  ORDER BY id ASC
  LIMIT 100
`);

const countLeadsStmt = db.prepare('SELECT COUNT(*) AS count FROM leads');
const countSyncedLeadsStmt = db.prepare('SELECT COUNT(*) AS count FROM leads WHERE supabase_synced = 1');
const countBlogLeadsStmt = db.prepare("SELECT COUNT(*) AS count FROM leads WHERE source_type = 'blog'");

const listLeadsStmt = db.prepare(`
  SELECT
    reference_id AS referenceId,
    full_name AS fullName,
    phone, whatsapp, email, program, city, state, qualification, message,
    payment_method AS paymentMethod, lead_source AS leadSource,
    submission_time AS submissionTime, timestamp_iso AS timestampIso,
    notification_recipient AS notificationRecipient,
    university_name AS universityName, university_slug AS universitySlug,
    source_type AS sourceType, source_page AS sourcePage, source_url AS sourceUrl,
    source_blog_title AS sourceBlogTitle, source_blog_slug AS sourceBlogSlug,
    form_name AS formName, lead_status AS leadStatus,
    supabase_synced AS supabaseSynced, supabase_note AS supabaseNote,
    created_at AS createdAt
  FROM leads
  ORDER BY id DESC
  LIMIT ?
`);

const getAdminConfigStmt = db.prepare('SELECT value_hash FROM admin_config WHERE key = ?');
const insertAdminConfigIfEmptyStmt = db.prepare('INSERT OR IGNORE INTO admin_config (key, value_hash) VALUES (?, ?)');
const upsertAdminConfigStmt = db.prepare(`
  INSERT INTO admin_config (key, value_hash, updated_at) VALUES (?, ?, CURRENT_TIMESTAMP)
  ON CONFLICT(key) DO UPDATE SET value_hash = excluded.value_hash, updated_at = CURRENT_TIMESTAMP
`);

const resolvePersistentSigningKey = (): string => {
  const envSecret = process.env.SESSION_SECRET?.trim();
  if (envSecret && envSecret.length >= 16) {
    return crypto.createHmac('sha256', envSecret).update('gla-cms-session-key-v1').digest('hex');
  }
  const existingRow = getAdminConfigStmt.get('token_signing_secret') as unknown as { value_hash: string } | undefined;
  const generatedSeed = crypto.randomBytes(48).toString('hex');
  if (!existingRow?.value_hash || existingRow.value_hash.length < 32) {
    insertAdminConfigIfEmptyStmt.run('token_signing_secret', generatedSeed);
  }
  const persistedSeed =
    (getAdminConfigStmt.get('token_signing_secret') as unknown as { value_hash: string } | undefined)?.value_hash ||
    generatedSeed;
  return crypto.createHmac('sha256', persistedSeed).update('gla-cms-session-key-v1').digest('hex');
};
const TOKEN_SIGNING_KEY = resolvePersistentSigningKey();

const ADMIN_ID_REGEX = /^[a-zA-Z0-9._@+-]{3,160}$/;
const DEFAULT_OWNER_ADMIN_ID = 'vidyasagarchaurasiya38@gmail.com';
const getConfiguredOwnerId = (): string => {
  const envOwner = sanitizeText(process.env.OWNER_ADMIN_EMAIL || process.env.ADMIN_EMAIL, 160).toLowerCase();
  return envOwner && ADMIN_ID_REGEX.test(envOwner) ? envOwner : DEFAULT_OWNER_ADMIN_ID;
};
const getActiveOwnerId = (): string => {
  const superAdmin = getSuperAdminStmt.get() as unknown as { adminId: string } | undefined;
  const storedEmail = getAdminConfigStmt.get('admin_email') as unknown as { value_hash: string } | undefined;
  return (superAdmin?.adminId || storedEmail?.value_hash || getConfiguredOwnerId()).trim().toLowerCase();
};
const countAdminUsersStmt = db.prepare('SELECT COUNT(*) AS count FROM admin_users');
const getAdminUserByIdStmt = db.prepare(
  'SELECT id, admin_id AS adminId, display_name AS displayName, password_hash AS passwordHash, role FROM admin_users WHERE lower(admin_id) = lower(?) LIMIT 1'
);
const getSuperAdminStmt = db.prepare(
  "SELECT id, admin_id AS adminId, display_name AS displayName, password_hash AS passwordHash, role FROM admin_users WHERE role = 'super_admin' ORDER BY id ASC LIMIT 1"
);
const insertAdminUserStmt = db.prepare(
  'INSERT INTO admin_users (admin_id, display_name, password_hash, role) VALUES (?, ?, ?, ?)'
);
const updateAdminUserCredsStmt = db.prepare(
  'UPDATE admin_users SET admin_id = ?, password_hash = ?, updated_at = CURRENT_TIMESTAMP WHERE lower(admin_id) = lower(?)'
);
const deleteApprovedAdminUserStmt = db.prepare(
  "DELETE FROM admin_users WHERE id = ? AND role != 'super_admin'"
);
const listAdminUsersStmt = db.prepare(
  'SELECT id, admin_id AS adminId, display_name AS displayName, role, created_at AS createdAt FROM admin_users ORDER BY id ASC'
);

const BLOG_SELECT_COLS = `
  id, slug, title, excerpt, content, category, category_id AS categoryId,
  author, author_id AS authorId, image, image_alt AS imageAlt, image_title AS imageTitle,
  read_time AS readTime, published_date AS date, status, featured,
  seo_title AS seoTitle, seo_description AS seoDescription,
  focus_keyword AS focusKeyword, keywords, tags_json AS tagsJson, faqs_json AS faqsJson,
  canonical_url AS canonicalUrl, no_index AS noIndex,
  og_title AS ogTitle, og_description AS ogDescription, og_image AS ogImage,
  cta_enabled AS ctaEnabled, cta_title AS ctaTitle, cta_button_text AS ctaButtonText, cta_course AS ctaCourse,
  scheduled_at AS scheduledAt, published_at AS publishedAt, views_count AS viewsCount,
  created_at AS createdAt, updated_at AS updatedAt
`;

const countBlogsStmt = db.prepare('SELECT COUNT(*) AS count FROM blog_posts');
const listPublishedBlogsStmt = db.prepare(
  `SELECT ${BLOG_SELECT_COLS} FROM blog_posts WHERE status = 'published' ORDER BY featured DESC, id DESC`
);
const listAllBlogsStmt = db.prepare(
  `SELECT ${BLOG_SELECT_COLS} FROM blog_posts ORDER BY id DESC`
);
const listSitemapBlogsStmt = db.prepare(
  "SELECT slug, updated_at AS updatedAt FROM blog_posts WHERE status = 'published' AND no_index = 0 ORDER BY id DESC"
);
const getPublishedBlogBySlugStmt = db.prepare(
  `SELECT ${BLOG_SELECT_COLS} FROM blog_posts WHERE slug = ? AND status = 'published' LIMIT 1`
);
const getBlogBySlugAnyStmt = db.prepare(
  `SELECT ${BLOG_SELECT_COLS} FROM blog_posts WHERE slug = ? LIMIT 1`
);
const getBlogByIdStmt = db.prepare(
  `SELECT ${BLOG_SELECT_COLS} FROM blog_posts WHERE id = ? LIMIT 1`
);
const insertBlogStmt = db.prepare(`
  INSERT INTO blog_posts (
    slug, title, excerpt, content, category, category_id, author, author_id,
    image, image_alt, image_title, read_time, published_date, status, featured,
    seo_title, seo_description, focus_keyword, keywords, tags_json, faqs_json,
    canonical_url, no_index, og_title, og_description, og_image,
    cta_enabled, cta_title, cta_button_text, cta_course, scheduled_at, published_at
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`);
const updateBlogStmt = db.prepare(`
  UPDATE blog_posts SET
    slug = ?, title = ?, excerpt = ?, content = ?, category = ?, category_id = ?,
    author = ?, author_id = ?, image = ?, image_alt = ?, image_title = ?,
    read_time = ?, published_date = ?, status = ?, featured = ?,
    seo_title = ?, seo_description = ?, focus_keyword = ?, keywords = ?,
    tags_json = ?, faqs_json = ?, canonical_url = ?, no_index = ?,
    og_title = ?, og_description = ?, og_image = ?,
    cta_enabled = ?, cta_title = ?, cta_button_text = ?, cta_course = ?,
    scheduled_at = ?, published_at = ?, updated_at = CURRENT_TIMESTAMP
  WHERE id = ?
`);
const deleteBlogStmt = db.prepare('DELETE FROM blog_posts WHERE id = ?');

// Migrate legacy leads if empty
const migrateLegacyLeadsIfNeeded = () => {
  try {
    const row = countLeadsStmt.get() as unknown as { count: number } | undefined;
    if (row && row.count === 0 && fs.existsSync(LEGACY_LEADS_FILE)) {
      const raw = fs.readFileSync(LEGACY_LEADS_FILE, 'utf8');
      const parsed = JSON.parse(raw || '[]');
      if (Array.isArray(parsed) && parsed.length > 0) {
        db.exec('BEGIN');
        try {
          for (const item of parsed) {
            if (!item || typeof item !== 'object') continue;
            const rec = item as Record<string, unknown>;
            const ref = sanitizeText(rec.referenceId, 40);
            const fullName = sanitizeText(rec.fullName, 120);
            const phone = sanitizeText(rec.phone, 24);
            const email = sanitizeText(rec.email, 180);
            if (!ref || !fullName || !phone || !email) continue;
            insertLeadStmt.run(
              ref,
              fullName,
              phone,
              sanitizeText(rec.whatsapp || phone, 24),
              email,
              sanitizeText(rec.program || 'Online Degree Program', 120),
              sanitizeText(rec.city, 100),
              sanitizeText(rec.state, 100),
              sanitizeText(rec.qualification, 250),
              sanitizeText(rec.message, 1500),
              sanitizeText(rec.paymentMethod, 80),
              sanitizeText(rec.leadSource || 'Website Lead Form', 150),
              sanitizeText(rec.submissionTime, 120),
              sanitizeText(rec.timestampIso, 60),
              sanitizeText(rec.notificationRecipient || TARGET_NOTIFICATION_EMAIL, 180),
              'GLA Online University',
              'gla',
              'website',
              sanitizeText(rec.leadSource || '', 140),
              '',
              '',
              '',
              sanitizeText(rec.leadSource || 'Website Lead Form', 120),
              'New'
            );
          }
          db.exec('COMMIT');
        } catch (migErr) {
          db.exec('ROLLBACK');
          console.error('Legacy lead migration failed:', migErr);
        }
      }
    }
  } catch (err) {
    console.error('Error checking legacy lead migration:', err);
  }
};

migrateLegacyLeadsIfNeeded();

// Seed Categories, Authors, Settings, and Initial Blog Posts idempotently
const seedCmsDefaults = () => {
  try {
    const requiredEditorCategories: Array<[string, string, string]> = [
      ['Career Guidance', 'career-guidance', 'Job market trends, career roadmaps, and placement preparation tips.'],
      ['Education News', 'education-news', 'UGC-DEB recognition updates, academic announcements, and admission alerts.'],
      ['Online BBA', 'online-bba', 'Undergraduate Bachelor of Business Administration curriculum, fees, and career scope.'],
      ['Online BCA', 'online-bca', 'Undergraduate Bachelor of Computer Applications coding, cloud, and tech guides.'],
      ['Online MBA', 'online-mba', 'Postgraduate Master of Business Administration specializations, fees, and ROI guides.'],
      ['Online MCA', 'online-mca', 'Postgraduate Master of Computer Applications in AI, cloud, and full-stack tracks.'],
      ['University News', 'university-news', 'Official GLA Online University milestones, accreditations, and batch updates.'],
    ];
    const insCat = db.prepare('INSERT OR IGNORE INTO cms_categories (name, slug, description) VALUES (?, ?, ?)');
    for (const [n, s, d] of requiredEditorCategories) insCat.run(n, s, d);

    const catCount = (db.prepare('SELECT COUNT(*) AS c FROM cms_categories').get() as unknown as { c: number }).c;
    if (catCount <= requiredEditorCategories.length) {
      const legacyDefaults = [
        ['Course Guide', 'course-guide', 'Detailed online degree guides covering eligibility, syllabus, and career value.'],
        ['Executive Education', 'executive-education', 'Postgraduate management & leadership programs for working professionals.'],
      ];
      for (const [n, s, d] of legacyDefaults) insCat.run(n, s, d);
    }

    const authorCount = (db.prepare('SELECT COUNT(*) AS c FROM cms_authors').get() as unknown as { c: number }).c;
    if (authorCount === 0) {
      const defaults = [
        ['GLA Online Academic Editorial', 'gla-online-academic-editorial', 'University Editorial Board', 'Official curriculum & academic guidance team at GLA Online University.', '/gla-crest-logo.png'],
        ['Dr. Rohit Sharma', 'dr-rohit-sharma', 'Tech Curriculum Lead', 'Head of MCA & BCA Cloud, AI, and Full-Stack Architecture.', '/gla-crest-logo.png'],
        ['Prof. Ananya Verma', 'prof-ananya-verma', 'Management Faculty', 'Associate Professor of Business Strategy & Online MBA Programs.', '/gla-crest-logo.png'],
        ['GLA Online Admissions Advisory', 'gla-online-admissions-advisory', 'Admissions & Career Desk', 'Official admissions guidance desk for eligibility, fees, and EMI options.', '/gla-crest-logo.png'],
        ['GLA Career Placement Cell', 'gla-career-placement-cell', 'Corporate Relations & Placement Team', 'Placement team connecting learners with 3,000+ hiring partners.', '/gla-crest-logo.png'],
        ['GLA Commerce Department', 'gla-commerce-department', 'School of Commerce & Finance', 'Faculty advisory for B.Com (Hons.), CA, CS & CMA learners.', '/gla-crest-logo.png'],
      ];
      const insAuthor = db.prepare(
        'INSERT OR IGNORE INTO cms_authors (name, slug, role, bio, avatar) VALUES (?, ?, ?, ?, ?)'
      );
      for (const [n, s, r, b, a] of defaults) insAuthor.run(n, s, r, b, a);
    }

    const defaultSettings: Array<[string, string]> = [
      ['cta_enabled', 'true'],
      ['cta_title', 'Admissions Open for 2026-27 Batch'],
      ['cta_subtitle', 'UGC-Entitled & NAAC A+ Online Degrees with No-Cost EMI & 100% Placement Support.'],
      ['cta_button_text', 'Apply Now 2026'],
      ['cta_default_course', 'Master of Business Administration (MBA)'],
      ['blog_hero_title', 'GLA Online University Blog & Articles'],
      ['blog_hero_subtitle', 'Actionable career strategies, UGC degree guides, industry trends, and curriculum insights for lifelong learners.'],
      ['default_og_image', '/gla_banner_1.webp'],
      ['university_name', 'GLA Online University'],
      ['university_slug', 'gla'],
    ];
    const insSetting = db.prepare('INSERT OR IGNORE INTO cms_settings (key, value) VALUES (?, ?)');
    for (const [k, v] of defaultSettings) insSetting.run(k, v);
  } catch (err) {
    console.error('CMS default seed failed:', err);
  }
};

seedCmsDefaults();

let didFreshBlogSeed = false;

const seedInitialBlogsIfNeeded = () => {
  try {
    const row = countBlogsStmt.get() as unknown as { count: number } | undefined;
    if (row && row.count > 0) return;
    didFreshBlogSeed = true;

    const initialPosts = [
      {
        slug: 'bba-online-course-eligibility-syllabus-career',
        title: 'GLA University BBA Online Course Eligibility, Syllabus & Career Prospects',
        date: '02 Sep 2025',
        category: 'Course Guide',
        author: 'GLA Online Academic Editorial',
        image: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1000&q=80',
        imageAlt: 'GLA University Online BBA students collaborating on business analytics case studies',
        readTime: '6 min read',
        excerpt: 'Comprehensive guide into the online Bachelor of Business Administration at GLA Online, detailing syllabus breakdown, semester fee options, and job roles.',
        featured: 1,
        seoTitle: 'GLA University Online BBA Eligibility, Syllabus & Fees 2026',
        seoDescription: 'Explore GLA University Online BBA eligibility, semester-wise syllabus, No-Cost EMI fees, UGC entitlement, and top management career prospects in 2026.',
        focusKeyword: 'GLA University Online BBA',
        keywords: 'GLA University Online BBA, Online BBA fees, Online BBA eligibility, UGC entitled BBA India',
        ctaCourse: 'Bachelor of Business Administration (BBA)',
        faqs: [
          { question: 'Is GLA University Online BBA valid for government jobs and MBA admissions?', answer: 'Yes, GLA University Online BBA is UGC-DEB entitled and holds the same statutory equivalence as an on-campus regular degree for higher education and government exams.' },
          { question: 'What is the minimum eligibility for GLA Online BBA?', answer: 'Applicants must have passed 10+2 or equivalent examination from a recognized board in any stream.' },
        ],
        content: `## Launch Your Management Career with GLA University Online BBA

In today's fast-evolving corporate ecosystem, an early grounding in management science, financial reasoning, and organizational leadership sets you apart. The **GLA University Online BBA** program provides learners with practical analytical skills and strategic perspectives designed for modern enterprises.

### Key Highlights of Online BBA

- **100% Online & Flexible:** Study anywhere, anytime with recorded and live weekend sessions without interrupting work commitments.
- **UGC-Entitled & NAAC A+ Accredited:** Degrees hold identical statutory equivalence to regular on-campus programs.
- **Industry-Aligned Curriculum:** Master digital marketing, corporate finance, human resource management, and business analytics.
- **Affordable No-Cost EMI:** Pay fees in flexible monthly installments designed for students and working learners.

### Eligibility Criteria & Admission Process

Candidates must have passed 10+2 (or equivalent) in any stream from a recognized central or state board. Admission is completely online via the [GLA Online BBA Program Page](/program/online-bba) with instant counselling support.

[APPLY_NOW_CTA]

### Top Career Opportunities After Online BBA

Graduates step into high-demand roles including Business Development Associate, Operations Analyst, Marketing Specialist, Financial Research Analyst, and HR Coordinator across leading organizations. Ready to enroll? [Apply Online for 2026 Batch](/apply).`,
      },
      {
        slug: 'why-gla-online-mca-best-colleges-india',
        title: 'Why GLA University Online is One of the Best Online MCA Colleges in India?',
        date: '26 Aug 2025',
        category: 'Technology & Tech Careers',
        author: 'Dr. Rohit Sharma',
        image: 'https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=1000&q=80',
        imageAlt: 'Software developers learning cloud computing and full stack architecture in GLA Online MCA',
        readTime: '7 min read',
        excerpt: 'Explore why GLA Online Master of Computer Applications is the premier destination for tech professionals seeking cloud, full-stack, and AI specializations.',
        featured: 1,
        seoTitle: 'Why Choose GLA University Online MCA in India? Fees & Scope',
        seoDescription: 'Discover why GLA University Online MCA ranks among top UGC-approved tech programs in India with Cloud, AI & Full-Stack curriculum plus 100% placement support.',
        focusKeyword: 'GLA University Online MCA',
        keywords: 'GLA University Online MCA, Online MCA India, Cloud Computing MCA, Full Stack MCA degree',
        ctaCourse: 'Master of Computer Applications (MCA)',
        faqs: [
          { question: 'What specializations are offered in GLA Online MCA?', answer: 'Specializations include Cloud Computing & DevOps, Data Science & AI, Full Stack Web Development, and Cyber Security.' },
          { question: 'Can working IT professionals pursue GLA Online MCA?', answer: 'Yes, weekend live sessions and 24x7 LMS access make it ideal for working software engineers.' },
        ],
        content: `## Transforming Tech Aspirants into Enterprise Architects

Choosing the right postgraduate tech program shapes your long-term software career. The **GLA University Online MCA** combines rigorous computer science fundamentals, live coding labs, and flexible self-paced learning tailored for IT aspirants and working engineers.

### Duration & Semester Structure

The Online MCA spans 2 years (4 semesters), enabling systematic mastery of algorithms, distributed databases, cloud architecture, and modern software engineering. Explore full syllabus details on the [Online MCA Program Page](/program/online-mca).

### Transparent Fee Structure & No-Cost EMI

The program features transparent semester-wise fees with zero-cost EMI plans and merit scholarships, making NAAC A+ technical education accessible nationwide. Check the complete breakdown on our [Fee Structure Page](/admission/fee-structure).

### High-Demand Specializations & Placement Support

With dedicated mentorship in Machine Learning, Cloud Infrastructure, and Full-Stack Development, graduates prepare directly for technical interviews at leading global technology companies.

[LEAD_FORM]`,
      },
      {
        slug: 'gla-online-mba-eligibility-fees-career-opportunities',
        title: 'GLA University Online MBA Program: Eligibility, Fees & Career Opportunities',
        date: '24 Aug 2025',
        category: 'Executive Education',
        author: 'GLA Online Admissions Advisory',
        image: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=1000&q=80',
        imageAlt: 'Working executive enrolled in GLA University Online MBA leadership program',
        readTime: '5 min read',
        excerpt: 'Detailed overview of the 2-year Online MBA program at GLA University, specializations, placement record, and fee payment plans.',
        featured: 0,
        seoTitle: 'GLA University Online MBA: Fees, Eligibility & Placements 2026',
        seoDescription: 'Complete guide to GLA University Online MBA program covering dual specializations, eligibility, affordable fees, NAAC A+ recognition, and placement careers.',
        focusKeyword: 'GLA University Online MBA',
        keywords: 'GLA University Online MBA, Online MBA fees India, UGC approved Online MBA, MBA placements',
        ctaCourse: 'Master of Business Administration (MBA)',
        faqs: [
          { question: 'Are entrance exams like CAT mandatory for GLA Online MBA?', answer: 'No, admission is merit-based on your recognized bachelor degree percentage with quick online document verification.' },
        ],
        content: `## Executive Leadership for the Digital Economy

With industry-focused specializations in Marketing, Finance, Business Analytics, Human Resources, and Operations Management, the **GLA University Online MBA** equips graduates and working managers with executive decision-making confidence.

### Eligibility & Flexible Learning

Any graduate with a recognized bachelor's degree can apply without interrupting current employment. Live weekend masterclasses and 24x7 LMS access keep study schedules seamless. View complete criteria on the [Online MBA Program Page](/program/online-mba).

### Corporate Placement Assistance

GLA Online connects learners with 3,000+ hiring partners through resume workshops, mock executive interviews, and dedicated placement drives. Start your application today on the [Admissions Portal](/apply).`,
      },
      {
        slug: 'top-career-opportunities-after-completing-online-mca',
        title: 'Top Career Opportunities After Completing Online MCA',
        date: '18 Aug 2025',
        category: 'Career Insights',
        author: 'GLA Career Placement Cell',
        image: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=1000&q=80',
        imageAlt: 'Tech professionals discussing software engineering career paths after Online MCA',
        readTime: '5 min read',
        excerpt: 'From Cloud Architect to Data Scientist, uncover the highest-paying career trajectories available to MCA graduates in 2026.',
        featured: 0,
        seoTitle: 'Top High-Paying Career Options After Online MCA Degree in 2026',
        seoDescription: 'Explore top job roles, salary growth, and career opportunities after an Online MCA degree including Cloud Architect, AI Engineer, and Full-Stack Lead.',
        focusKeyword: 'Online MCA Career Opportunities',
        keywords: 'Online MCA Career Opportunities, jobs after MCA, Cloud Architect salary, AI jobs India',
        ctaCourse: 'Master of Computer Applications (MCA)',
        faqs: [],
        content: `## High-Growth Roles for Modern MCA Graduates

Global enterprises are accelerating investments in cloud migration, cybersecurity, and applied generative AI—creating massive demand for skilled software postgraduates.

### Top 4 Emerging Job Tracks

- **Cloud Solutions Architect:** Design scalable multi-cloud enterprise workloads on AWS, Azure, and GCP.
- **Full-Stack Web Architect:** Build high-throughput TypeScript, React, and microservice applications.
- **Data & Machine Learning Engineer:** Deploy predictive models and automated analytics pipelines.
- **Cybersecurity Analyst:** Protect cloud APIs, enterprise identity systems, and critical databases.

### Accelerating Your Career Transition

Combine real-world capstone projects with a UGC-entitled [Online MCA Degree](/program/online-mca) from GLA Online to stand out in technical hiring pipelines.`,
      },
      {
        slug: 'online-bba-vs-traditional-bba',
        title: 'Online BBA vs Traditional BBA - What Students Should Choose for Career Growth',
        date: '10 Jul 2025',
        category: 'Education Comparison',
        author: 'Prof. Ananya Verma',
        image: 'https://images.unsplash.com/photo-1524178232363-1fb2b075b655?auto=format&fit=crop&w=1000&q=80',
        imageAlt: 'Student comparing Online BBA vs Traditional BBA career flexibility and ROI',
        readTime: '6 min read',
        excerpt: 'An objective analysis of cost, flexibility, curriculum updates, and networking between online and on-campus BBA courses.',
        featured: 0,
        seoTitle: 'Online BBA vs Traditional BBA: Which Degree Offers Better ROI?',
        seoDescription: 'Compare Online BBA vs Traditional BBA across UGC recognition, total cost, internships, flexibility, and career ROI before choosing your undergraduate degree.',
        focusKeyword: 'Online BBA vs Traditional BBA',
        keywords: 'Online BBA vs Traditional BBA, Online BBA value, UGC DEB BBA comparison',
        ctaCourse: 'Bachelor of Business Administration (BBA)',
        faqs: [],
        content: `## Comparing Online and On-Campus Business Degrees

Students finishing 12th grade often weigh whether to relocate for an on-campus degree or pursue an accredited **Online BBA vs Traditional BBA** pathway. Understanding statutory equivalence and career ROI makes the decision straightforward.

### Statutory Recognition & Degree Value

Under UGC-DEB regulations, an entitled Online BBA from a NAAC A+ university holds equal legal standing to a conventional campus degree for employment, MBA entrances, and government exams.

### Cost Savings & Early Work Experience

Online BBA students save heavily on hostel and commute costs while gaining 2 to 3 years of parallel internship or startup experience—entering the job market ahead of peers. Explore our [Online BBA Curriculum](/program/online-bba).`,
      },
      {
        slug: 'why-online-bcom-hons-smart-choice-commerce-students',
        title: 'Why Online B.Com (Hons.) is the Smart Choice for Commerce Students',
        date: '28 Jun 2025',
        category: 'Commerce & Accounting',
        author: 'GLA Commerce Department',
        image: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&w=1000&q=80',
        imageAlt: 'Commerce student preparing accounting and CA studies alongside Online B.Com Hons',
        readTime: '7 min read',
        excerpt: 'How an accredited online B.Com (Hons.) allows commerce students to prepare for CA, CS, and CMA without timetable clashes.',
        featured: 0,
        seoTitle: 'Why Online B.Com (Hons.) is Ideal for CA, CS & Finance Students',
        seoDescription: 'Learn how UGC-entitled Online B.Com (Hons.) helps commerce aspirants balance CA, CS, and CMA preparation with flexible learning and affordable fees.',
        focusKeyword: 'online B.Com honours, online commerce degree, online B.Com fees, online B.Com eligibility, UGC-DEB a',
        keywords: 'Online B.Com Hons, B.Com with CA preparation, GLA Online B.Com fees, Commerce Degree, Distance Education India, UGC-DEB Approved Courses, Career After B.Com, Online Degree Courses',
        ctaCourse: 'Bachelor of Commerce (Hons.) [B.Com]',
        ctaTitle: 'Get Free Counseling',
        faqs: [
          { question: 'What is the duration of an online B.Com (Hons.)?', answer: 'Most programs run for three years, while some universities offer a four-year structure aligned with the new education policy.' },
          { question: 'Can I do CA or CS along with this degree?', answer: 'Yes, provided the university and program carry UGC-DEB approval. Always check the specific job notification for eligibility details.' },
          { question: 'What is the eligibility for admission?', answer: 'Generally, you need to pass Class 12 from a recognized board. Some universities prefer commerce or mathematics backgrounds, though many accept all streams.' },
          { question: 'How are exams conducted in online programs?', answer: 'Most universities hold proctored exams either online or at designated centers. Rules differ, so confirm with your chosen institution.' },
          { question: 'Will I get placement support?', answer: 'Many universities offer career services, resume workshops, and job portals. The level of support varies, so ask before enrolling.' },
          { question: 'What is the difference between Hons. and a general B.Com in an online format?', answer: 'The honors track offers deeper specialization, advanced papers, and often a project, while the general course covers a wider but shallower range.' },
          { question: 'How many hours should I study each week?', answer: "Plan for 10 to 15 hours weekly. That's enough for most students if they stay consistent." },
        ],
        content: `**Why Online B.Com (Hons.) Is the Smart Choice for Commerce Students**

Think about these two individuals. One takes three hours a day on buses and trains to get to a packed lecture room. While the other studies are done at home and after completing the class in financial accounting, he or she has the whole afternoon to work on an internship. They both end up with a commerce degree. Who do you think is more likely to get a job right out of college?

This is the true benefit of online [B.Com (Hons).](https://glauniversity.online/program/online-bcom-hons) In this type of program, you get the same quality of knowledge like in the traditional program, but you get your time back. Now let us look at what is making so many students of commerce opt for it.

[LEAD_FORM headline="Get The Free Counseling" subtext="Fill the form and our team will call you back" button="Apply Now"]

**What an Online B.Com. (Hons.) Actually, it is**

B.Com (Hons.) is an online degree program in commerce that takes either three or four years to complete. The online mode includes video lectures, live sessions, e-books, assignments, and online examinations. The word "Hons" indicates that one is required to study more thoroughly and in-depth topics such as accounting, finance, taxation, or business law as compared to a pass degree program.

### **How It Differs from a Regular B.Com**

A pass degree in B.Com has its scope spread out to many topics with less depth. On the other hand, in the honors program, your scope becomes more concentrated. You choose your specialty, do more advanced courses, and even have to write a project/dissertation. It is much like comparing a meal where you have many foods on your plate versus one where you have fewer but mastered dishes.

### **Who Offers It and Who Recognizes It**

Many UGC-eligible universities have online courses, and the degrees offered have equal status as campus-based degrees, provided that the course is duly approved. Please do not pay a single rupee until and unless you see the [UGC DEB](https://deb.ugc.ac.in/) accreditation on the website. Degrees without accreditation are worthless pieces of paper.

## **Flexibility That Fits Real Life**

It is not everyone who can leave his/her entire life for three years. Some students have to earn for their families. Some others need to build up another career apart from education in colleges such as CA, CS, and CMA. Online education follows you wherever you go.

### **Study While You Work or Intern**

With audio recordings of classes, you don’t have to worry about missing a class due to shift work. You can stop, replay, and review the lecture on depreciation methods until you understand it. Try doing this in a crowded classroom!

#### **A Sample Weekly Routine**

Here's one way a working student might plan a week:

- Monday to Thursday: one hour of recorded lectures in the morning, 30 minutes of notes at night
- Friday: assignments and doubt-clearing sessions
- Saturday: live class or mock test
- Sunday: rest, or catch up if you slipped

It isn't a rigid timetable. It's a starting point you can tweak.

## **Cost Benefits You Can Count On**

Money is important, and business majors understand this more than most. Your life revolves around budgeting, so why not use this concept in your college experience?

### **Fees, Commuting, and Hidden Savings**

The tuition fees for the online course are normally cheaper compared to those of the on-campus courses. However, the savings do not end there alone. You save on boarding costs, transport costs, mess costs, and the cost of printed course materials. This makes a huge sum of money after three years. For example, the students who come from small towns like Varanasi do not have to shift cities to pursue an established university program anymore.

## **Skills You Pick Up Along the Way**

A degree is the entry card, while skills keep you in the room. B.Com (Hons.) online course students usually acquire both inadvertently.

### **Technical Skills**

Expect hands-on exposure to tools that employers actually use:

- Tally and accounting software
- Excel for data analysis and reporting
- GST filing basics and income tax computation
- Introductory data analytics and financial modeling

Learning these inside the program means you graduate with something real to show during interviews.

### **Soft Skills**

There is one thing that everyone misses. Learning online will make you accountable for your schedule, communicate through written work, and discipline yourself all by yourself. All these are exactly the kind of skills that are required by today’s workplace. In a way, you are preparing for the workplace while gaining your degree.

## **Career Paths After the Degree**

So what happens once you hold the certificate? Quite a lot, actually.

### **Jobs You Can Apply For**

- Accountant or senior accounts executive
- Financial analyst
- Tax consultant
- Auditor
- Banking and insurance associate
- Business development executive
- Investment research associate

Commerce is one of the most versatile fields out there. Every company, from a corner shop to a multinational, needs people who understand money.

### **Higher Study Options**

The same degree qualifies you for M.Com, MBA, CA, CMA, CFA, and CS as well. Many students go for certification alongside their studies, and with the online mode, the task becomes much easier than what it seems.

## **How to Choose the Right Online Program**

Not all programs are equal. Some are great. Others are just glorified collections of videos with a name at the top. It will pay off to do some research ahead of time.

### **Checklist Before You Enroll**

- Confirm [UGC-DEB](https://deb.ugc.ac.in/) approval and the university's NAAC grade
- Check whether exams are conducted in a proctored, credible way
- Look at the faculty profiles and their industry experience
- Ask about live sessions, doubt support, and placement assistance
- Read the full fee structure, including exam and admin charges
- Talk to current students or alumni, not just the admission counselor

If a program avoids answering any of these, treat that as a red flag.

## **Common Worries, Answered Honestly**

**"Will employers take my degree seriously?"** Indeed, provided it is from an accredited university. Employers take into consideration the reputation of the university, your competencies, and performance in interviews.

**"Will I feel isolated?"** It is possible. Get into study groups, participate in live classes, and use discussion boards. Community does not materialize by itself, so go make one.

**"Can I stay motivated without a teacher in the room?"** That all depends on you. Start with small goals for each week, monitor your progress, and reward yourself. Discipline is a skill that requires practice.

[LEAD_FORM headline="Get Free Counseling" subtext="Fill the form and our team will call you back" button="Apply Now"]

## **Conclusion**

An online [B.Com (Hons.)](https://glauniversity.online/program/online-bcom-hons) course provides an unusual combination of being able to achieve depth of knowledge in your field, flexibility in your timetable, and savings in your budget. It will not do any work for you, and it requires discipline. But if you choose the right program, persist in your studies, and make use of the available free time to complete internships or other relevant certifications, then you'll be entering the job market before many of your contemporaries who chose the conventional route. It's sometimes a wise choice, even if not a noisy one.`,
      },
      {
        slug: 'gla-university-online-mba-admission-fees-eligibility-specializations-career-guide',
        title: 'GLA University Online MBA: Admission, Fees, Eligibility, Specializations & Career Guide',
        date: '03 Dec 2026',
        category: 'Executive Education',
        author: 'GLA Online Academic Editorial',
        image: 'https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=1000&q=80',
        imageAlt: 'GLA University Online MBA learners collaborating on management and analytics strategy',
        readTime: '8 min read',
        excerpt: 'Complete 2026-27 guide to GLA University Online MBA: admission process, semester fees & No-Cost EMI, eligibility criteria, 7 specializations, and placement career scope.',
        featured: 1,
        seoTitle: 'GLA University Online MBA: Admission, Fees, Eligibility & Guide',
        seoDescription: 'Explore GLA University Online MBA admission steps, ₹97,000 total fees with No-Cost EMI, eligibility, 7 industry specializations, and placement career roles.',
        focusKeyword: 'GLA University Online MBA Admission Fees Eligibility',
        keywords: 'GLA University Online MBA, GLA Online MBA fees, GLA Online MBA admission, GLA Online MBA specializations, UGC approved Online MBA',
        ctaCourse: 'Master of Business Administration (MBA)',
        faqs: [
          { question: 'What is the total fee for GLA University Online MBA?', answer: 'The total program fee for GLA University Online MBA is ₹97,000 (₹24,250 per semester or ₹48,500 per year), with No-Cost EMI starting at ₹4,042/month and up to ₹3,000 benefit on one-time lump-sum payment.' },
          { question: 'What specializations are offered in GLA University Online MBA?', answer: 'GLA Online MBA offers 7 specializations: Banking and Financial Services, Business Analytics, Operations Management, Supply Chain Management, Marketing Management, Human Resource Management, and Information Technology Management.' },
          { question: 'What is the eligibility for GLA Online MBA admission?', answer: 'Candidates must hold a Bachelor degree in any discipline from a recognized university or institution. Final-year undergraduate students awaiting results are also eligible to apply.' },
          { question: 'Is GLA University Online MBA UGC entitled and valid for jobs?', answer: 'Yes, GLA University Online MBA is UGC-DEB entitled and NAAC A+ (3.46 CGPA) accredited, holding equal statutory equivalence to an on-campus MBA degree for corporate roles and government jobs.' },
        ],
        content: `## GLA University Online MBA: Admission, Fees, Eligibility, Specializations & Career Guide

For working professionals and recent graduates aiming to move into management and leadership roles without stepping away from employment, the **GLA University Online MBA** delivers a UGC-entitled, NAAC A+ accredited postgraduate business degree designed for modern corporate careers.

### Key Program Highlights

- **Degree Recognition:** UGC-DEB Entitled and NAAC A+ Accredited (3.46 CGPA), holding the same statutory equivalence as an on-campus regular MBA.
- **Duration:** 2 Years (4 Semesters) with 24/7 LMS access, recorded lectures, and live interactive weekend sessions.
- **Assessments:** 100% online AI-proctored exams (30% continuous internal assessments + 70% term-end exams).
- **Placement Support:** Dedicated career coaching, resume workshops, and access to 3,000+ corporate hiring partners.

### Eligibility Criteria

Any graduate holding a **Bachelor's degree in any discipline** from a recognized university or institute is eligible to apply. Final-year undergraduate students awaiting their examination results can also submit their admission application. Entrance exams like CAT or MAT are not mandatory.

### Fee Structure & No-Cost EMI Plans

GLA Online maintains transparent semester-wise pricing with flexible payment support:

- **Per Semester Fee:** ₹24,250
- **Annual Fee:** ₹48,500 (₹1,000 benefit on annual first-year fee payment)
- **Total Program Fee:** ₹97,000 (₹3,000 scholarship benefit on upfront lump-sum payment)
- **No-Cost EMI:** Starts at **₹4,042 / month**

### 7 Industry-Focused Specializations

Learners can tailor their Online MBA across high-growth business domains:

1. **Banking and Financial Services:** Financial risk management, corporate banking dynamics, fintech solutions, and investment analysis.
2. **Business Analytics:** Managerial decision-making, predictive modeling with Python/R, and BI dashboarding with Power BI and Tableau.
3. **Marketing Management:** Brand equity, consumer behavior, digital marketing funnels, and omnichannel growth strategy.
4. **Human Resource Management:** Strategic talent acquisition, HR analytics, performance reward systems, and labor compliance.
5. **Operations Management:** Lean systems, Six Sigma quality frameworks, ERP workflows, and project lifecycle management.
6. **Supply Chain Management:** Global logistics optimization, inventory strategy, warehousing, and sustainable supply networks.
7. **Information Technology Management:** Cloud strategy, enterprise IT governance, cyber risk mitigation, and digital transformation.

[APPLY_NOW_CTA]

### Step-by-Step Online Admission Process

1. Fill in the online admission enquiry form on the [Online MBA Program Page](/program/online-mba) or [Admissions Portal](/apply).
2. Complete digital document upload (10th, 12th, and graduation marksheets along with government ID).
3. Pay the semester, annual, or No-Cost EMI installment securely online.
4. Receive LMS login credentials and start attending weekend live faculty masterclasses.

### Career Scope & Job Roles After GLA Online MBA

Graduates advance into management roles including **Business Consultant & Strategy Analyst**, **Senior Marketing & Brand Manager**, **Corporate Financial Analyst**, **Operations Head & Supply Chain Lead**, **HR Business Partner (HRBP)**, and **Product Manager** across leading firms such as TCS, Infosys, Accenture, Deloitte, HDFC Bank, Amazon, KPMG, and Wipro.`,
      },
    ];

    const getCat = db.prepare('SELECT id FROM cms_categories WHERE name = ? LIMIT 1');
    const getAuth = db.prepare('SELECT id FROM cms_authors WHERE name = ? LIMIT 1');

    db.exec('BEGIN');
    try {
      for (const p of initialPosts) {
        const catRow = getCat.get(p.category) as unknown as { id: number } | undefined;
        const authRow = getAuth.get(p.author) as unknown as { id: number } | undefined;
        const kwList = p.keywords.split(',').map((k) => k.trim()).filter(Boolean);
        insertBlogStmt.run(
          p.slug,
          p.title,
          p.excerpt,
          p.content,
          p.category,
          catRow?.id ?? null,
          p.author,
          authRow?.id ?? null,
          p.image,
          p.imageAlt,
          p.title,
          p.readTime,
          p.date,
          'published',
          p.featured,
          p.seoTitle,
          p.seoDescription,
          p.focusKeyword,
          p.keywords,
          JSON.stringify(kwList),
          JSON.stringify(p.faqs || []),
          '',
          0,
          p.seoTitle,
          p.seoDescription,
          p.image,
          1,
          p.ctaTitle || 'Admissions Open for 2026-27 Batch',
          'Apply Now',
          p.ctaCourse,
          '',
          new Date().toISOString()
        );
      }
      db.exec('COMMIT');
    } catch (err) {
      db.exec('ROLLBACK');
      console.error('Initial blog seed failed:', err);
    }
  } catch (err) {
    console.error('Error checking initial blog seed:', err);
  }
};

// One-time safeguard: remove any Shoolini (Solan) blogs that leaked into local GLA SQLite
// Note: Strictly modifies ONLY local GLA SQLite; never touches website_id='shoolini' rows in Supabase.
const LEAKED_NON_GLA_SLUGS = [
  'shoolini-online-mba-admission-fees-eligibility-career-guide',
  'entrepreneurship-education',
  'career-opportunities-law',
  'pay-after-placement-guide',
  'ai-changing-jobs',
];

const purgeLeakedNonGlaBlogs = () => {
  try {
    const placeholders = LEAKED_NON_GLA_SLUGS.map(() => '?').join(', ');
    db.prepare(
      `DELETE FROM blog_posts WHERE slug IN (${placeholders}) OR lower(slug) LIKE 'shoolini-%' OR lower(title) LIKE '%shoolini%' OR lower(content) LIKE '%shoolini university%'`
    ).run(...LEAKED_NON_GLA_SLUGS);
  } catch (err) {
    console.warn('Non-GLA blog cleanup warning:', err);
  }
};

// Ensure the GLA Online MBA Admission, Fees, Eligibility, Specializations & Career Guide blog exists once
const ensureGlaMbaGuideSeededOnce = () => {
  try {
    const flag = db.prepare("SELECT value FROM cms_settings WHERE key = 'gla_mba_guide_seeded_v1'").get() as unknown as { value: string } | undefined;
    if (flag?.value === '1') return;

    const targetSlug = 'gla-university-online-mba-admission-fees-eligibility-specializations-career-guide';
    const existing = getBlogBySlugAnyStmt.get(targetSlug) as unknown as BlogRow | undefined;
    if (!existing) {
      const catRow = db.prepare('SELECT id FROM cms_categories WHERE name = ? LIMIT 1').get('Executive Education') as unknown as { id: number } | undefined;
      const authRow = db.prepare('SELECT id FROM cms_authors WHERE name = ? LIMIT 1').get('GLA Online Academic Editorial') as unknown as { id: number } | undefined;
      const title = 'GLA University Online MBA: Admission, Fees, Eligibility, Specializations & Career Guide';
      const keywords = 'GLA University Online MBA, GLA Online MBA fees, GLA Online MBA admission, GLA Online MBA specializations, UGC approved Online MBA';
      const faqs = [
        { question: 'What is the total fee for GLA University Online MBA?', answer: 'The total program fee for GLA University Online MBA is ₹97,000 (₹24,250 per semester or ₹48,500 per year), with No-Cost EMI starting at ₹4,042/month and up to ₹3,000 benefit on one-time lump-sum payment.' },
        { question: 'What specializations are offered in GLA University Online MBA?', answer: 'GLA Online MBA offers 7 specializations: Banking and Financial Services, Business Analytics, Operations Management, Supply Chain Management, Marketing Management, Human Resource Management, and Information Technology Management.' },
        { question: 'What is the eligibility for GLA Online MBA admission?', answer: 'Candidates must hold a Bachelor degree in any discipline from a recognized university or institution. Final-year undergraduate students awaiting results are also eligible to apply.' },
        { question: 'Is GLA University Online MBA UGC entitled and valid for jobs?', answer: 'Yes, GLA University Online MBA is UGC-DEB entitled and NAAC A+ (3.46 CGPA) accredited, holding equal statutory equivalence to an on-campus MBA degree for corporate roles and government jobs.' },
      ];
      const content = `## GLA University Online MBA: Admission, Fees, Eligibility, Specializations & Career Guide

For working professionals and recent graduates aiming to move into management and leadership roles without stepping away from employment, the **GLA University Online MBA** delivers a UGC-entitled, NAAC A+ accredited postgraduate business degree designed for modern corporate careers.

### Key Program Highlights

- **Degree Recognition:** UGC-DEB Entitled and NAAC A+ Accredited (3.46 CGPA), holding the same statutory equivalence as an on-campus regular MBA.
- **Duration:** 2 Years (4 Semesters) with 24/7 LMS access, recorded lectures, and live interactive weekend sessions.
- **Assessments:** 100% online AI-proctored exams (30% continuous internal assessments + 70% term-end exams).
- **Placement Support:** Dedicated career coaching, resume workshops, and access to 3,000+ corporate hiring partners.

### Eligibility Criteria

Any graduate holding a **Bachelor's degree in any discipline** from a recognized university or institute is eligible to apply. Final-year undergraduate students awaiting their examination results can also submit their admission application. Entrance exams like CAT or MAT are not mandatory.

### Fee Structure & No-Cost EMI Plans

GLA Online maintains transparent semester-wise pricing with flexible payment support:

- **Per Semester Fee:** ₹24,250
- **Annual Fee:** ₹48,500 (₹1,000 benefit on annual first-year fee payment)
- **Total Program Fee:** ₹97,000 (₹3,000 scholarship benefit on upfront lump-sum payment)
- **No-Cost EMI:** Starts at **₹4,042 / month**

### 7 Industry-Focused Specializations

Learners can tailor their Online MBA across high-growth business domains:

1. **Banking and Financial Services:** Financial risk management, corporate banking dynamics, fintech solutions, and investment analysis.
2. **Business Analytics:** Managerial decision-making, predictive modeling with Python/R, and BI dashboarding with Power BI and Tableau.
3. **Marketing Management:** Brand equity, consumer behavior, digital marketing funnels, and omnichannel growth strategy.
4. **Human Resource Management:** Strategic talent acquisition, HR analytics, performance reward systems, and labor compliance.
5. **Operations Management:** Lean systems, Six Sigma quality frameworks, ERP workflows, and project lifecycle management.
6. **Supply Chain Management:** Global logistics optimization, inventory strategy, warehousing, and sustainable supply networks.
7. **Information Technology Management:** Cloud strategy, enterprise IT governance, cyber risk mitigation, and digital transformation.

[APPLY_NOW_CTA]

### Step-by-Step Online Admission Process

1. Fill in the online admission enquiry form on the [Online MBA Program Page](/program/online-mba) or [Admissions Portal](/apply).
2. Complete digital document upload (10th, 12th, and graduation marksheets along with government ID).
3. Pay the semester, annual, or No-Cost EMI installment securely online.
4. Receive LMS login credentials and start attending weekend live faculty masterclasses.

### Career Scope & Job Roles After GLA Online MBA

Graduates advance into management roles including **Business Consultant & Strategy Analyst**, **Senior Marketing & Brand Manager**, **Corporate Financial Analyst**, **Operations Head & Supply Chain Lead**, **HR Business Partner (HRBP)**, and **Product Manager** across leading firms such as TCS, Infosys, Accenture, Deloitte, HDFC Bank, Amazon, KPMG, and Wipro.`;

      const seoTitle = 'GLA University Online MBA: Admission, Fees, Eligibility & Guide';
      const seoDescription = 'Explore GLA University Online MBA admission steps, ₹97,000 total fees with No-Cost EMI, eligibility, 7 industry specializations, and placement career roles.';
      const image = 'https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=1000&q=80';
      insertBlogStmt.run(
        targetSlug,
        title,
        'Complete 2026-27 guide to GLA University Online MBA: admission process, semester fees & No-Cost EMI, eligibility criteria, 7 specializations, and placement career scope.',
        content,
        'Executive Education',
        catRow?.id ?? null,
        'GLA Online Academic Editorial',
        authRow?.id ?? null,
        image,
        'GLA University Online MBA learners collaborating on management and analytics strategy',
        title,
        '8 min read',
        formatDisplayDate(),
        'published',
        1,
        seoTitle,
        seoDescription,
        'GLA University Online MBA Admission Fees Eligibility',
        keywords,
        JSON.stringify(keywords.split(',').map((k) => k.trim()).filter(Boolean)),
        JSON.stringify(faqs),
        '',
        0,
        seoTitle,
        seoDescription,
        image,
        1,
        'Admissions Open for 2026-27 Batch',
        'Apply Now',
        'Master of Business Administration (MBA)',
        '',
        new Date().toISOString()
      );
    }

    db.prepare("INSERT OR REPLACE INTO cms_settings (key, value) VALUES ('gla_mba_guide_seeded_v1', '1')").run();
  } catch (err) {
    console.warn('Error ensuring GLA MBA guide post:', err);
  }
};

let bcomRestoredThisBoot = false;
const ensureBcomUserPostPreservedOnce = () => {
  try {
    const flag = db.prepare("SELECT value FROM cms_settings WHERE key = 'gla_bcom_user_post_restored_v1'").get() as unknown as { value: string } | undefined;
    if (flag?.value === '1') return;

    const targetSlug = 'why-online-bcom-hons-smart-choice-commerce-students';
    const existing = getBlogBySlugAnyStmt.get(targetSlug) as unknown as BlogRow | undefined;
    if (existing && (existing.content || '').length < 1500) {
      const userBcomContent = `**Why Online B.Com (Hons.) Is the Smart Choice for Commerce Students**

Think about these two individuals. One takes three hours a day on buses and trains to get to a packed lecture room. While the other studies are done at home and after completing the class in financial accounting, he or she has the whole afternoon to work on an internship. They both end up with a commerce degree. Who do you think is more likely to get a job right out of college?

This is the true benefit of online [B.Com (Hons).](https://glauniversity.online/program/online-bcom-hons) In this type of program, you get the same quality of knowledge like in the traditional program, but you get your time back. Now let us look at what is making so many students of commerce opt for it.

[LEAD_FORM headline="Get The Free Counseling" subtext="Fill the form and our team will call you back" button="Apply Now"]

**What an Online B.Com. (Hons.) Actually, it is**

B.Com (Hons.) is an online degree program in commerce that takes either three or four years to complete. The online mode includes video lectures, live sessions, e-books, assignments, and online examinations. The word "Hons" indicates that one is required to study more thoroughly and in-depth topics such as accounting, finance, taxation, or business law as compared to a pass degree program.

### **How It Differs from a Regular B.Com**

A pass degree in B.Com has its scope spread out to many topics with less depth. On the other hand, in the honors program, your scope becomes more concentrated. You choose your specialty, do more advanced courses, and even have to write a project/dissertation. It is much like comparing a meal where you have many foods on your plate versus one where you have fewer but mastered dishes.

### **Who Offers It and Who Recognizes It**

Many UGC-eligible universities have online courses, and the degrees offered have equal status as campus-based degrees, provided that the course is duly approved. Please do not pay a single rupee until and unless you see the [UGC DEB](https://deb.ugc.ac.in/) accreditation on the website. Degrees without accreditation are worthless pieces of paper.

## **Flexibility That Fits Real Life**

It is not everyone who can leave his/her entire life for three years. Some students have to earn for their families. Some others need to build up another career apart from education in colleges such as CA, CS, and CMA. Online education follows you wherever you go.

### **Study While You Work or Intern**

With audio recordings of classes, you don’t have to worry about missing a class due to shift work. You can stop, replay, and review the lecture on depreciation methods until you understand it. Try doing this in a crowded classroom!

#### **A Sample Weekly Routine**

Here's one way a working student might plan a week:

- Monday to Thursday: one hour of recorded lectures in the morning, 30 minutes of notes at night
- Friday: assignments and doubt-clearing sessions
- Saturday: live class or mock test
- Sunday: rest, or catch up if you slipped

It isn't a rigid timetable. It's a starting point you can tweak.

## **Cost Benefits You Can Count On**

Money is important, and business majors understand this more than most. Your life revolves around budgeting, so why not use this concept in your college experience?

### **Fees, Commuting, and Hidden Savings**

The tuition fees for the online course are normally cheaper compared to those of the on-campus courses. However, the savings do not end there alone. You save on boarding costs, transport costs, mess costs, and the cost of printed course materials. This makes a huge sum of money after three years. For example, the students who come from small towns like Varanasi do not have to shift cities to pursue an established university program anymore.

## **Skills You Pick Up Along the Way**

A degree is the entry card, while skills keep you in the room. B.Com (Hons.) online course students usually acquire both inadvertently.

### **Technical Skills**

Expect hands-on exposure to tools that employers actually use:

- Tally and accounting software
- Excel for data analysis and reporting
- GST filing basics and income tax computation
- Introductory data analytics and financial modeling

Learning these inside the program means you graduate with something real to show during interviews.

### **Soft Skills**

There is one thing that everyone misses. Learning online will make you accountable for your schedule, communicate through written work, and discipline yourself all by yourself. All these are exactly the kind of skills that are required by today’s workplace. In a way, you are preparing for the workplace while gaining your degree.

## **Career Paths After the Degree**

So what happens once you hold the certificate? Quite a lot, actually.

### **Jobs You Can Apply For**

- Accountant or senior accounts executive
- Financial analyst
- Tax consultant
- Auditor
- Banking and insurance associate
- Business development executive
- Investment research associate

Commerce is one of the most versatile fields out there. Every company, from a corner shop to a multinational, needs people who understand money.

### **Higher Study Options**

The same degree qualifies you for M.Com, MBA, CA, CMA, CFA, and CS as well. Many students go for certification alongside their studies, and with the online mode, the task becomes much easier than what it seems.

## **How to Choose the Right Online Program**

Not all programs are equal. Some are great. Others are just glorified collections of videos with a name at the top. It will pay off to do some research ahead of time.

### **Checklist Before You Enroll**

- Confirm [UGC-DEB](https://deb.ugc.ac.in/) approval and the university's NAAC grade
- Check whether exams are conducted in a proctored, credible way
- Look at the faculty profiles and their industry experience
- Ask about live sessions, doubt support, and placement assistance
- Read the full fee structure, including exam and admin charges
- Talk to current students or alumni, not just the admission counselor

If a program avoids answering any of these, treat that as a red flag.

## **Common Worries, Answered Honestly**

**"Will employers take my degree seriously?"** Indeed, provided it is from an accredited university. Employers take into consideration the reputation of the university, your competencies, and performance in interviews.

**"Will I feel isolated?"** It is possible. Get into study groups, participate in live classes, and use discussion boards. Community does not materialize by itself, so go make one.

**"Can I stay motivated without a teacher in the room?"** That all depends on you. Start with small goals for each week, monitor your progress, and reward yourself. Discipline is a skill that requires practice.

[LEAD_FORM headline="Get Free Counseling" subtext="Fill the form and our team will call you back" button="Apply Now"]

## **Conclusion**

An online [B.Com (Hons.)](https://glauniversity.online/program/online-bcom-hons) course provides an unusual combination of being able to achieve depth of knowledge in your field, flexibility in your timetable, and savings in your budget. It will not do any work for you, and it requires discipline. But if you choose the right program, persist in your studies, and make use of the available free time to complete internships or other relevant certifications, then you'll be entering the job market before many of your contemporaries who chose the conventional route. It's sometimes a wise choice, even if not a noisy one.`;

      const userFaqs = [
        { question: 'What is the duration of an online B.Com (Hons.)?', answer: 'Most programs run for three years, while some universities offer a four-year structure aligned with the new education policy.' },
        { question: 'Can I do CA or CS along with this degree?', answer: 'Yes, provided the university and program carry UGC-DEB approval. Always check the specific job notification for eligibility details.' },
        { question: 'What is the eligibility for admission?', answer: 'Generally, you need to pass Class 12 from a recognized board. Some universities prefer commerce or mathematics backgrounds, though many accept all streams.' },
        { question: 'How are exams conducted in online programs?', answer: 'Most universities hold proctored exams either online or at designated centers. Rules differ, so confirm with your chosen institution.' },
        { question: 'Will I get placement support?', answer: 'Many universities offer career services, resume workshops, and job portals. The level of support varies, so ask before enrolling.' },
        { question: 'What is the difference between Hons. and a general B.Com in an online format?', answer: 'The honors track offers deeper specialization, advanced papers, and often a project, while the general course covers a wider but shallower range.' },
        { question: 'How many hours should I study each week?', answer: "Plan for 10 to 15 hours weekly. That's enough for most students if they stay consistent." },
      ];
      const userKeywords = 'Online B.Com Hons, B.Com with CA preparation, GLA Online B.Com fees, Commerce Degree, Distance Education India, UGC-DEB Approved Courses, Career After B.Com, Online Degree Courses';
      const userFocusKw = 'online B.Com honours, online commerce degree, online B.Com fees, online B.Com eligibility, UGC-DEB a';

      db.prepare(`
        UPDATE blog_posts SET
          content = ?, read_time = '7 min read', focus_keyword = ?, keywords = ?,
          faqs_json = ?, cta_title = 'Get Free Counseling', updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
      `).run(userBcomContent, userFocusKw, userKeywords, JSON.stringify(userFaqs), existing.id);
      bcomRestoredThisBoot = true;
    }

    db.prepare("INSERT OR REPLACE INTO cms_settings (key, value) VALUES ('gla_bcom_user_post_restored_v1', '1')").run();
  } catch (err) {
    console.warn('Error preserving user BCom post:', err);
  }
};

seedInitialBlogsIfNeeded();
purgeLeakedNonGlaBlogs();
ensureGlaMbaGuideSeededOnce();
ensureBcomUserPostPreservedOnce();
checkpointDb();

// Scheduled post auto-publisher
const publishDueScheduledBlogs = () => {
  try {
    const nowIso = new Date().toISOString();
    const dueRows = db
      .prepare("SELECT id, scheduled_at AS scheduledAt FROM blog_posts WHERE status = 'scheduled' AND scheduled_at != ''")
      .all() as unknown as Array<{ id: number; scheduledAt: string }>;
    const upd = db.prepare(
      "UPDATE blog_posts SET status = 'published', published_at = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?"
    );
    for (const r of dueRows) {
      const schedTime = Date.parse(r.scheduledAt);
      if (Number.isFinite(schedTime) && schedTime <= Date.now()) {
        upd.run(r.scheduledAt || nowIso, r.id);
      }
    }
  } catch {
    // Non-fatal
  }
};

// Rate Limiting Helpers (uses Express trusted req.ip + net.isIP validation)
const getClientIp = (req: Request): string => {
  const raw = (req.ip || req.socket?.remoteAddress || '').replace(/^::ffff:/, '').trim();
  if (raw && net.isIP(raw)) return raw;
  const sock = (req.socket?.remoteAddress || '').replace(/^::ffff:/, '').trim();
  return net.isIP(sock) ? sock : '127.0.0.1';
};

const createRateLimiter = (maxRequests: number, windowMs: number) => {
  const store = new Map<string, number[]>();
  return (req: Request, res: Response, next: NextFunction) => {
    const clientIp = getClientIp(req);
    const now = Date.now();
    const windowStart = now - windowMs;
    const timestamps = (store.get(clientIp) || []).filter((ts) => ts > windowStart);
    if (timestamps.length >= maxRequests) {
      return res.status(429).json({
        success: false,
        error: 'Too many requests. Please wait a few minutes before trying again.',
      });
    }
    timestamps.push(now);
    store.set(clientIp, timestamps);
    if (store.size > 5000) {
      for (const [key, list] of store.entries()) {
        const recent = list.filter((ts) => ts > windowStart);
        if (recent.length === 0) store.delete(key);
        else store.set(key, recent);
      }
    }
    next();
  };
};

const leadRateLimiter = createRateLimiter(15, 10 * 60 * 1000);
const adminRateLimiter = createRateLimiter(20, 15 * 60 * 1000);
const adminCmsRateLimiter = createRateLimiter(200, 15 * 60 * 1000);

// Admin credential hashing & signed token helpers
const hashPasscodeWithScrypt = (passcode: string): string => {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(passcode, salt, 64).toString('hex');
  return `${salt}:${derived}`;
};

const verifyPasscodeAgainstScrypt = (passcode: string, storedHash: string): boolean => {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  if (!salt || !keyHex) return false;
  try {
    const expectedKey = Buffer.from(keyHex, 'hex');
    const derivedKey = crypto.scryptSync(passcode, salt, expectedKey.length);
    if (derivedKey.length !== expectedKey.length) return false;
    return crypto.timingSafeEqual(derivedKey, expectedKey);
  } catch {
    return false;
  }
};

const verifyPlainPasscodeConstantTime = (input: string, configured: string): boolean => {
  const inputDigest = crypto.createHash('sha256').update(input).digest();
  const configuredDigest = crypto.createHash('sha256').update(configured).digest();
  return crypto.timingSafeEqual(inputDigest, configuredDigest);
};

const issueAdminToken = (email = '', userRole: 'super_admin' | 'admin' = 'admin'): string => {
  const payload = Buffer.from(
    JSON.stringify({
      role: 'admin',
      userRole,
      email,
      exp: Date.now() + TOKEN_TTL_MS,
      nonce: crypto.randomBytes(8).toString('hex'),
    })
  ).toString('base64url');
  const sig = crypto.createHmac('sha256', TOKEN_SIGNING_KEY).update(payload).digest('base64url');
  return `${payload}.${sig}`;
};

const verifyAdminTokenPayload = (token: string): { email: string; userRole: 'super_admin' | 'admin' } | null => {
  const dotIdx = token.indexOf('.');
  if (dotIdx <= 0) return null;
  const payload = token.slice(0, dotIdx);
  const sig = token.slice(dotIdx + 1);
  if (!payload || !sig) return null;
  const expectedSig = crypto.createHmac('sha256', TOKEN_SIGNING_KEY).update(payload).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      role?: string;
      userRole?: string;
      email?: string;
      exp?: number;
    };
    if (parsed.role === 'admin' && typeof parsed.exp === 'number' && parsed.exp > Date.now()) {
      return {
        email: typeof parsed.email === 'string' ? parsed.email : '',
        userRole: parsed.userRole === 'super_admin' ? 'super_admin' : 'admin',
      };
    }
    return null;
  } catch {
    return null;
  }
};

const verifyAdminToken = (token: string): boolean => Boolean(verifyAdminTokenPayload(token));

const requireAdminAuth = (req: Request, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      success: false,
      error: 'Authentication required. Please sign in as administrator.',
    });
  }
  const token = authHeader.slice('Bearer '.length).trim();
  const payload = verifyAdminTokenPayload(token);
  if (!payload) {
    return res.status(401).json({
      success: false,
      error: 'Invalid or expired admin session token.',
    });
  }
  res.locals.adminId = payload.email || '';
  res.locals.adminRole = payload.userRole;
  next();
};

const requireSuperAdminAuth = (req: Request, res: Response, next: NextFunction) => {
  const role = res.locals.adminRole;
  const adminId = sanitizeText(res.locals.adminId, 160).toLowerCase();
  if (role === 'super_admin' || (adminId && adminId === getConfiguredOwnerId())) {
    return next();
  }
  return res.status(403).json({
    success: false,
    error: 'Owner permission required. Only the Primary Owner can manage user access.',
  });
};

// In-memory anti-duplicate lead tracker (30s window)
const recentSubmissions = new Map<string, number>();

const getISTDateTime = (date = new Date()): { formatted: string; iso: string } => {
  const iso = date.toISOString();
  try {
    const formatted = date.toLocaleString('en-IN', {
      timeZone: 'Asia/Kolkata',
      dateStyle: 'full',
      timeStyle: 'medium',
    });
    return { formatted: `${formatted} (IST)`, iso };
  } catch {
    return { formatted: date.toUTCString(), iso };
  }
};

const generateReferenceId = (): string => {
  const rand = crypto.randomInt(100000, 1000000);
  return `GLA-2026-${rand}`;
};

interface LeadRecord {
  referenceId: string;
  fullName: string;
  phone: string;
  whatsapp: string;
  email: string;
  program: string;
  city: string;
  state: string;
  qualification: string;
  message: string;
  paymentMethod: string;
  leadSource: string;
  submissionTime: string;
  timestampIso: string;
  notificationRecipient: string;
  universityName: string;
  universitySlug: string;
  sourceType: string;
  sourcePage: string;
  sourceUrl: string;
  sourceBlogTitle: string;
  sourceBlogSlug: string;
  formName: string;
  leadStatus: string;
}

const saveLeadToDb = (leadRecord: LeadRecord) => {
  insertLeadStmt.run(
    leadRecord.referenceId,
    leadRecord.fullName,
    leadRecord.phone,
    leadRecord.whatsapp,
    leadRecord.email,
    leadRecord.program,
    leadRecord.city,
    leadRecord.state,
    leadRecord.qualification,
    leadRecord.message,
    leadRecord.paymentMethod,
    leadRecord.leadSource,
    leadRecord.submissionTime,
    leadRecord.timestampIso,
    leadRecord.notificationRecipient,
    leadRecord.universityName,
    leadRecord.universitySlug,
    leadRecord.sourceType,
    leadRecord.sourcePage,
    leadRecord.sourceUrl,
    leadRecord.sourceBlogTitle,
    leadRecord.sourceBlogSlug,
    leadRecord.formName,
    leadRecord.leadStatus
  );
};

// Centralized Supabase REST Configuration
// Publishable client key from prompt is safe for public inserts; SUPABASE_SERVICE_ROLE_KEY remains strictly in server env
const DEFAULT_SUPABASE_URL = 'https://alczjjbvtiepelkttarr.supabase.co/rest/v1/';
const DEFAULT_SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_CMtwh5gv9WGvOSKlpUylcg_jlr52Rn9';

const getSupabaseConfig = (): {
  endpointUrl: string;
  insertKey: string;
  serviceRoleKey: string;
  tableName: string;
} | null => {
  const rawUrl = (process.env.SUPABASE_API_URL || process.env.SUPABASE_URL || DEFAULT_SUPABASE_URL).trim();
  const insertKey = (
    process.env.SUPABASE_API_KEY ||
    process.env.SUPABASE_KEY ||
    DEFAULT_SUPABASE_PUBLISHABLE_KEY
  ).trim();
  const serviceRoleKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
  const rawTable = (process.env.SUPABASE_TABLE_NAME || 'leads').trim();

  if (!rawUrl || !insertKey) return null;

  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    return null;
  }
  if (parsed.protocol !== 'https:') return null;

  const host = parsed.hostname.toLowerCase();
  if (
    host === 'localhost' ||
    host === '127.0.0.1' ||
    host === '::1' ||
    host.startsWith('10.') ||
    host.startsWith('192.168.') ||
    host === '169.254.169.254'
  ) {
    return null;
  }

  if (!/^[a-zA-Z_][a-zA-Z0-9_]{0,63}$/.test(rawTable)) {
    return null;
  }

  const restBase = `${parsed.origin}/rest/v1`;
  const endpointUrl = `${restBase}/${encodeURIComponent(rawTable)}`;

  return { endpointUrl, insertKey, serviceRoleKey, tableName: rawTable };
};

const buildSupabaseHeaders = (apiKey: string, extra: Record<string, string> = {}): Record<string, string> => {
  const headers: Record<string, string> = {
    apikey: apiKey,
    'Content-Type': 'application/json',
    Accept: 'application/json',
    ...extra,
  };
  if (apiKey.startsWith('eyJ')) {
    headers.Authorization = `Bearer ${apiKey}`;
  }
  return headers;
};

// Sync lead record cleanly into centralized Supabase `public.leads` table
// Automatically includes extended attribution columns if present, with safe fallback to 7-col core schema
const syncLeadToSupabase = async (lead: LeadRecord): Promise<{ synced: boolean; reason?: string }> => {
  const config = getSupabaseConfig();
  if (!config) {
    return { synced: false, reason: 'Supabase credentials not configured' };
  }

  const location = [lead.city, lead.state].filter(Boolean).join(', ');
  const combinedMessage = [
    lead.message,
    `Ref: ${lead.referenceId}`,
    `University: ${lead.universityName} (${lead.universitySlug})`,
    `Source Type: ${lead.sourceType}`,
    lead.formName ? `Form: ${lead.formName}` : '',
    lead.sourcePage ? `Page: ${lead.sourcePage}` : '',
    lead.sourceBlogTitle ? `Blog: ${lead.sourceBlogTitle}` : '',
    lead.sourceBlogSlug ? `BlogSlug: ${lead.sourceBlogSlug}` : '',
    lead.sourceUrl ? `URL: ${lead.sourceUrl}` : '',
    lead.whatsapp && lead.whatsapp !== lead.phone ? `WhatsApp: ${lead.whatsapp}` : '',
    lead.qualification ? `Qualification: ${lead.qualification}` : '',
    lead.paymentMethod ? `Payment: ${lead.paymentMethod}` : '',
  ]
    .filter(Boolean)
    .join(' | ')
    .slice(0, 2000);

  const basePayload = {
    name: lead.fullName,
    email: lead.email,
    phone: lead.phone,
    website_source: process.env.WEBSITE_SOURCE || lead.universityName || 'GLA Online University',
    city: location || lead.city || '',
    course: lead.program,
    message: combinedMessage,
  };

  const extendedPayload = {
    ...basePayload,
    university_name: lead.universityName || 'GLA Online University',
    university_slug: lead.universitySlug || 'gla',
    source_type: lead.sourceType || 'website',
    source_page: lead.sourcePage || '',
    source_url: lead.sourceUrl || '',
    source_blog_title: lead.sourceBlogTitle || '',
    source_blog_slug: lead.sourceBlogSlug || '',
    form_name: lead.formName || lead.leadSource || 'Admission Enquiry Form',
    lead_status: lead.leadStatus || 'New',
  };

  const activeKey = config.serviceRoleKey || config.insertKey;

  const postPayload = async (bodyObj: Record<string, unknown>) => {
    return fetch(config.endpointUrl, {
      method: 'POST',
      headers: buildSupabaseHeaders(activeKey, { Prefer: 'return=minimal' }),
      body: JSON.stringify(bodyObj),
      signal: AbortSignal.timeout(8000),
    });
  };

  try {
    let res = await postPayload(extendedPayload);

    // Fallback to base 7-column Supabase schema if extended columns haven't been migrated yet (PGRST204 / 400)
    if (!res.ok && res.status === 400) {
      const errCheck = await res.text();
      if (errCheck.includes('PGRST204') || errCheck.toLowerCase().includes('column')) {
        res = await postPayload(basePayload);
      } else {
        const cleanErr = errCheck.replace(/[\r\n]+/g, ' ').slice(0, 240);
        return { synced: false, reason: `Supabase HTTP ${res.status}: ${cleanErr}` };
      }
    }

    if (res.ok) {
      console.log(`[SUPABASE SUCCESS] Lead ${lead.referenceId} synced to table "${config.tableName}".`);
      return { synced: true, reason: 'Synced to Supabase' };
    }

    const errText = await res.text();
    const isRlsError = errText.includes('42501') || errText.toLowerCase().includes('row-level security');
    const cleanErr = errText.replace(/[\r\n]+/g, ' ').slice(0, 260);
    const note = isRlsError
      ? 'Supabase RLS blocked INSERT for publishable key (42501)'
      : `Supabase HTTP ${res.status}: ${cleanErr}`;
    console.warn(`[SUPABASE NOTICE] Sync returned HTTP ${res.status} for ${lead.referenceId}: ${cleanErr}`);
    return { synced: false, reason: note };
  } catch {
    console.warn(`[SUPABASE NOTICE] Network timeout or error syncing ${lead.referenceId}; saved in SQLite.`);
    return { synced: false, reason: 'Network timeout or unreachable' };
  }
};

const fetchLeadsFromSupabase = async (limit: number) => {
  const config = getSupabaseConfig();
  if (!config) return { leads: null, error: 'Supabase not configured' };

  const readKey = config.serviceRoleKey || config.insertKey;
  // Query core columns reliably (and extended columns when migrated)
  const url = `${config.endpointUrl}?select=*&order=created_at.desc&limit=${limit}`;
  const res = await fetch(url, {
    method: 'GET',
    headers: buildSupabaseHeaders(readKey),
    signal: AbortSignal.timeout(8000),
  });

  if (!res.ok) {
    return {
      leads: null,
      error: `Supabase query returned HTTP ${res.status}`,
    };
  }

  const rows = await res.json();
  if (Array.isArray(rows) && rows.length === 0 && !config.serviceRoleKey) {
    return {
      leads: [],
      notice:
        'Supabase RLS restricts public SELECT queries. Set SUPABASE_SERVICE_ROLE_KEY in server Secrets to view all centralized Supabase leads directly here.',
    };
  }
  return { leads: rows };
};

// Centralized Supabase Multi-Tenant Blog Persistence Helpers (strictly scoped to website_id='gla')
const SUPABASE_BLOG_WEBSITE_ID = (process.env.SUPABASE_WEBSITE_ID || 'gla').trim() || 'gla';

const getSupabaseBlogRestUrl = (): {
  url: string;
  metaStorageUrl: string;
  serviceKey: string;
} | null => {
  const cfg = getSupabaseConfig();
  if (!cfg || !cfg.serviceRoleKey) return null;
  try {
    const parsed = new URL(cfg.endpointUrl);
    return {
      url: `${parsed.origin}/rest/v1/blog_posts`,
      metaStorageUrl: `${parsed.origin}/storage/v1/object/cms-meta/${encodeURIComponent(SUPABASE_BLOG_WEBSITE_ID)}/post-meta.json`,
      serviceKey: cfg.serviceRoleKey,
    };
  } catch {
    return null;
  }
};

interface GlaPostMetaEntry {
  category?: string;
  author?: string;
  imageAlt?: string;
  imageTitle?: string;
  readTime?: string;
  date?: string;
  featured?: boolean;
  keywords?: string;
  tagsJson?: string;
  faqsJson?: string;
  noIndex?: boolean;
  ogTitle?: string;
  ogDescription?: string;
  ogImage?: string;
  ctaEnabled?: boolean;
  ctaTitle?: string;
  ctaButtonText?: string;
  ctaCourse?: string;
  scheduledAt?: string;
}

const fetchGlaPostMetaMap = async (sb: { metaStorageUrl: string; serviceKey: string }): Promise<Record<string, GlaPostMetaEntry>> => {
  try {
    const res = await fetch(sb.metaStorageUrl.replace('/object/cms-meta/', '/object/authenticated/cms-meta/'), {
      method: 'GET',
      headers: buildSupabaseHeaders(sb.serviceKey),
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) return {};
    const parsed = await res.json();
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed)
      ? (parsed as Record<string, GlaPostMetaEntry>)
      : {};
  } catch {
    return {};
  }
};

const saveGlaPostMetaMap = async (
  sb: { metaStorageUrl: string; serviceKey: string },
  metaMap: Record<string, GlaPostMetaEntry>
): Promise<void> => {
  try {
    await fetch(sb.metaStorageUrl, {
      method: 'POST',
      headers: {
        apikey: sb.serviceKey,
        ...(sb.serviceKey.startsWith('eyJ') ? { Authorization: `Bearer ${sb.serviceKey}` } : {}),
        'Content-Type': 'application/json',
        'x-upsert': 'true',
      },
      body: JSON.stringify(metaMap),
      signal: AbortSignal.timeout(5000),
    });
  } catch {
    // Non-fatal: SQLite keeps full metadata locally
  }
};

const syncBlogToSupabase = async (row: BlogRow, syncMeta = true): Promise<void> => {
  const sb = getSupabaseBlogRestUrl();
  if (!sb || !row?.slug) return;
  if (LEAKED_NON_GLA_SLUGS.includes(row.slug) || row.slug.toLowerCase().startsWith('shoolini-')) return;

  const payload = {
    website_id: SUPABASE_BLOG_WEBSITE_ID,
    title: row.title,
    slug: row.slug,
    excerpt: row.excerpt || '',
    content: row.content,
    featured_image_url: row.image || '/gla_banner_1.webp',
    meta_title: row.seoTitle || row.title.slice(0, 65),
    meta_description: row.seoDescription || row.excerpt || '',
    focus_keyword: row.focusKeyword || '',
    canonical_url: row.canonicalUrl || '',
    status: row.status || 'published',
    published_at: row.publishedAt || (row.status === 'published' ? new Date().toISOString() : null),
    updated_at: new Date().toISOString(),
  };

  try {
    const checkUrl = `${sb.url}?website_id=eq.${encodeURIComponent(SUPABASE_BLOG_WEBSITE_ID)}&slug=eq.${encodeURIComponent(row.slug)}&select=id&limit=1`;
    const checkRes = await fetch(checkUrl, {
      method: 'GET',
      headers: buildSupabaseHeaders(sb.serviceKey),
      signal: AbortSignal.timeout(5000),
    });
    const existingList = checkRes.ok ? ((await checkRes.json()) as Array<{ id: string }>) : [];
    const existingRemoteId = Array.isArray(existingList) && existingList[0]?.id ? existingList[0].id : null;

    const writeRes = existingRemoteId
      ? await fetch(`${sb.url}?id=eq.${encodeURIComponent(existingRemoteId)}&website_id=eq.${encodeURIComponent(SUPABASE_BLOG_WEBSITE_ID)}`, {
          method: 'PATCH',
          headers: buildSupabaseHeaders(sb.serviceKey, { Prefer: 'return=minimal' }),
          body: JSON.stringify(payload),
          signal: AbortSignal.timeout(5000),
        })
      : await fetch(sb.url, {
          method: 'POST',
          headers: buildSupabaseHeaders(sb.serviceKey, { Prefer: 'return=minimal' }),
          body: JSON.stringify(payload),
          signal: AbortSignal.timeout(5000),
        });

    if (!writeRes.ok) {
      const errTxt = await writeRes.text().catch(() => '');
      console.warn(`[SUPABASE BLOG NOTICE] Sync returned HTTP ${writeRes.status} for "${row.slug}": ${errTxt.slice(0, 180)}`);
    }

    if (syncMeta) {
      const metaMap = await fetchGlaPostMetaMap(sb);
      metaMap[row.slug] = {
        category: row.category,
        author: row.author,
        imageAlt: row.imageAlt,
        imageTitle: row.imageTitle,
        readTime: row.readTime,
        date: row.date,
        featured: Boolean(row.featured),
        keywords: row.keywords,
        tagsJson: row.tagsJson,
        faqsJson: row.faqsJson,
        noIndex: Boolean(row.noIndex),
        ogTitle: row.ogTitle,
        ogDescription: row.ogDescription,
        ogImage: row.ogImage,
        ctaEnabled: row.ctaEnabled === undefined ? true : Boolean(row.ctaEnabled),
        ctaTitle: row.ctaTitle,
        ctaButtonText: row.ctaButtonText,
        ctaCourse: row.ctaCourse,
        scheduledAt: row.scheduledAt,
      };
      await saveGlaPostMetaMap(sb, metaMap);
    }
  } catch {
    console.warn(`[SUPABASE BLOG NOTICE] Network timeout syncing "${row.slug}"; retained in local SQLite.`);
  }
};

const deleteBlogFromSupabase = async (slug: string): Promise<void> => {
  const sb = getSupabaseBlogRestUrl();
  if (!sb || !slug) return;
  try {
    await fetch(`${sb.url}?website_id=eq.${encodeURIComponent(SUPABASE_BLOG_WEBSITE_ID)}&slug=eq.${encodeURIComponent(slug)}`, {
      method: 'DELETE',
      headers: buildSupabaseHeaders(sb.serviceKey, { Prefer: 'return=minimal' }),
      signal: AbortSignal.timeout(5000),
    });
    const metaMap = await fetchGlaPostMetaMap(sb);
    if (metaMap[slug]) {
      delete metaMap[slug];
      await saveGlaPostMetaMap(sb, metaMap);
    }
  } catch {
    // Non-fatal
  }
};

const parseUtcTimestampMs = (raw: unknown): number => {
  const s = String(raw || '').trim();
  if (!s) return 0;
  // Normalize SQLite 'YYYY-MM-DD HH:MM:SS' (UTC) to ISO 'YYYY-MM-DDTHH:MM:SSZ'
  const normalized = /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}/.test(s)
    ? `${s.replace(' ', 'T')}Z`
    : s;
  const ms = Date.parse(normalized);
  return Number.isFinite(ms) ? ms : 0;
};

let blogsHydrationPromise: Promise<void> | null = null;
let lastBlogsSyncedAt = 0;
const BLOG_SYNC_TTL_MS = 15_000;

const ensureBlogsHydrated = async (force = false): Promise<void> => {
  purgeLeakedNonGlaBlogs();
  const sb = getSupabaseBlogRestUrl();
  if (!sb) return;
  if (blogsHydrationPromise) return blogsHydrationPromise;
  if (!force && lastBlogsSyncedAt > 0 && Date.now() - lastBlogsSyncedAt < BLOG_SYNC_TTL_MS) {
    return;
  }

  blogsHydrationPromise = (async () => {
    try {
      const [res, metaMap] = await Promise.all([
        fetch(`${sb.url}?website_id=eq.${encodeURIComponent(SUPABASE_BLOG_WEBSITE_ID)}&select=*&order=created_at.asc`, {
          method: 'GET',
          headers: buildSupabaseHeaders(sb.serviceKey),
          signal: AbortSignal.timeout(6000),
        }),
        fetchGlaPostMetaMap(sb),
      ]);
      if (!res.ok) return;
      const remoteRows = (await res.json()) as Array<Record<string, unknown>>;
      if (!Array.isArray(remoteRows)) return;

      const remoteSlugs = new Set<string>();
      for (const r of remoteRows) {
        const slug = sanitizeBlogSlug(r.slug);
        const title = sanitizeText(r.title, 180);
        const content = sanitizeText(r.content, 45000);
        if (!slug || !title || !content) continue;
        if (LEAKED_NON_GLA_SLUGS.includes(slug) || slug.toLowerCase().startsWith('shoolini-')) continue;

        remoteSlugs.add(slug);
        const existing = getBlogBySlugAnyStmt.get(slug) as unknown as BlogRow | undefined;
        if (!existing) {
          const m = metaMap[slug] || {};
          const image = validateSafeBlogUrl(r.featured_image_url ?? r.image, '/gla_banner_1.webp');
          const seoTitle = sanitizeText(r.meta_title ?? r.seo_title, 120) || title.slice(0, 65);
          const seoDesc = sanitizeText(r.meta_description ?? r.seo_description, 240);
          insertBlogStmt.run(
            slug,
            title,
            sanitizeText(r.excerpt, 500),
            content,
            sanitizeText(m.category || 'Course Guide', 80),
            null,
            sanitizeText(m.author || 'GLA Online Academic Editorial', 100),
            null,
            image,
            sanitizeText(m.imageAlt, 200) || title,
            sanitizeText(m.imageTitle, 180) || title,
            sanitizeText(m.readTime, 40) || estimateServerReadTime(content),
            sanitizeText(m.date, 40) || formatDisplayDate(),
            ALLOWED_BLOG_STATUSES.has(String(r.status || '').toLowerCase()) ? String(r.status).toLowerCase() : 'published',
            m.featured ? 1 : 0,
            seoTitle,
            seoDesc,
            sanitizeText(r.focus_keyword ?? r.focusKeyword, 100),
            sanitizeText(m.keywords, 300),
            typeof m.tagsJson === 'string' ? m.tagsJson : '[]',
            typeof m.faqsJson === 'string' ? m.faqsJson : '[]',
            validateSafeBlogUrl(r.canonical_url ?? r.canonicalUrl, ''),
            m.noIndex ? 1 : 0,
            sanitizeText(m.ogTitle, 120) || seoTitle,
            sanitizeText(m.ogDescription, 240) || seoDesc,
            validateSafeBlogUrl(m.ogImage, image),
            m.ctaEnabled === false ? 0 : 1,
            sanitizeText(m.ctaTitle, 160) || 'Admissions Open for 2026-27 Batch',
            sanitizeText(m.ctaButtonText, 60) || 'Apply Now',
            sanitizeText(m.ctaCourse, 120),
            sanitizeText(m.scheduledAt, 50),
            sanitizeText(r.published_at ?? r.publishedAt, 60)
          );
        } else {
          const remoteImg = validateSafeBlogUrl(r.featured_image_url ?? r.image, '');
          const remoteUpdatedMs = parseUtcTimestampMs(r.updated_at ?? r.updatedAt);
          const localUpdatedMs = parseUtcTimestampMs(existing.updatedAt);
          const remoteIsNewer = remoteUpdatedMs > localUpdatedMs + 5000;
          const coldBootPreferRemote =
            lastBlogsSyncedAt === 0 &&
            didFreshBlogSeed &&
            !(bcomRestoredThisBoot && slug === 'why-online-bcom-hons-smart-choice-commerce-students');

          if (coldBootPreferRemote || remoteIsNewer) {
            const m = metaMap[slug] || {};
            const image = validateSafeBlogUrl(r.featured_image_url ?? r.image, existing.image);
            const seoTitle = sanitizeText(r.meta_title ?? r.seo_title, 120) || existing.seoTitle;
            const seoDesc = sanitizeText(r.meta_description ?? r.seo_description, 240) || existing.seoDescription;
            updateBlogStmt.run(
              slug,
              title,
              sanitizeText(r.excerpt, 500) || existing.excerpt,
              content,
              sanitizeText(m.category || existing.category, 80),
              existing.categoryId,
              sanitizeText(m.author || existing.author, 100),
              existing.authorId,
              image,
              sanitizeText(m.imageAlt, 200) || existing.imageAlt,
              sanitizeText(m.imageTitle, 180) || existing.imageTitle,
              sanitizeText(m.readTime, 40) || estimateServerReadTime(content),
              sanitizeText(m.date, 40) || existing.date,
              ALLOWED_BLOG_STATUSES.has(String(r.status || '').toLowerCase()) ? String(r.status).toLowerCase() : existing.status,
              m.featured !== undefined ? (m.featured ? 1 : 0) : existing.featured,
              seoTitle,
              seoDesc,
              sanitizeText(r.focus_keyword ?? r.focusKeyword, 100) || existing.focusKeyword,
              sanitizeText(m.keywords, 300) || existing.keywords,
              typeof m.tagsJson === 'string' ? m.tagsJson : existing.tagsJson,
              typeof m.faqsJson === 'string' ? m.faqsJson : existing.faqsJson,
              validateSafeBlogUrl(r.canonical_url ?? r.canonicalUrl, existing.canonicalUrl),
              m.noIndex !== undefined ? (m.noIndex ? 1 : 0) : existing.noIndex,
              sanitizeText(m.ogTitle, 120) || seoTitle,
              sanitizeText(m.ogDescription, 240) || seoDesc,
              validateSafeBlogUrl(m.ogImage, image),
              m.ctaEnabled !== undefined ? (m.ctaEnabled ? 1 : 0) : existing.ctaEnabled,
              sanitizeText(m.ctaTitle, 160) || existing.ctaTitle,
              sanitizeText(m.ctaButtonText, 60) || existing.ctaButtonText,
              sanitizeText(m.ctaCourse, 120) || existing.ctaCourse,
              sanitizeText(m.scheduledAt, 50) || existing.scheduledAt,
              sanitizeText(r.published_at ?? r.publishedAt, 60) || existing.publishedAt,
              existing.id
            );
          } else if (
            /^\/api\/media\/\d+\/file$/i.test(existing.image || '') &&
            remoteImg &&
            !/^\/api\/media\/\d+\/file$/i.test(remoteImg)
          ) {
            db.prepare('UPDATE blog_posts SET image = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?').run(remoteImg, existing.id);
          }
        }
      }

      // Back up any GLA SQLite rows that haven't been synced to Supabase website_id='gla' yet (or push restored BCom post)
      const localRows = listAllBlogsStmt.all() as unknown as BlogRow[];
      const cloudMedia = await fetchGlaMediaMetaList();
      const cloudMediaByLegacy = new Set(
        cloudMedia.map((m) => m.legacyPath).filter((x): x is string => Boolean(x))
      );
      const localMediaIds = new Set(
        (db.prepare('SELECT id FROM cms_media').all() as unknown as Array<{ id: number }>).map((x) => `/api/media/${x.id}/file`)
      );

      let syncedAnyMeta = false;
      for (const localRow of localRows) {
        // Heal any orphaned ephemeral /api/media/:id/file references that no longer exist in SQLite or Supabase Storage
        if (
          /^\/api\/media\/\d+\/file$/i.test(localRow.image || '') &&
          !localMediaIds.has(localRow.image) &&
          !cloudMediaByLegacy.has(localRow.image)
        ) {
          const safeOg = validateSafeBlogUrl(localRow.ogImage, '');
          const healedImage =
            safeOg && !/^\/api\/media\/\d+\/file$/i.test(safeOg) ? safeOg : '/gla_banner_1.webp';
          db.prepare('UPDATE blog_posts SET image = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?').run(
            healedImage,
            localRow.id
          );
          localRow.image = healedImage;
          await syncBlogToSupabase(localRow, false);
        } else if (!remoteSlugs.has(localRow.slug) || (lastBlogsSyncedAt === 0 && bcomRestoredThisBoot && localRow.slug === 'why-online-bcom-hons-smart-choice-commerce-students')) {
          await syncBlogToSupabase(localRow, false);
          metaMap[localRow.slug] = {
            category: localRow.category,
            author: localRow.author,
            imageAlt: localRow.imageAlt,
            imageTitle: localRow.imageTitle,
            readTime: localRow.readTime,
            date: localRow.date,
            featured: Boolean(localRow.featured),
            keywords: localRow.keywords,
            tagsJson: localRow.tagsJson,
            faqsJson: localRow.faqsJson,
            noIndex: Boolean(localRow.noIndex),
            ogTitle: localRow.ogTitle,
            ogDescription: localRow.ogDescription,
            ogImage: localRow.ogImage,
            ctaEnabled: localRow.ctaEnabled === undefined ? true : Boolean(localRow.ctaEnabled),
            ctaTitle: localRow.ctaTitle,
            ctaButtonText: localRow.ctaButtonText,
            ctaCourse: localRow.ctaCourse,
            scheduledAt: localRow.scheduledAt,
          };
          syncedAnyMeta = true;
        }
      }
      if (syncedAnyMeta) {
        await saveGlaPostMetaMap(sb, metaMap);
      }

      purgeLeakedNonGlaBlogs();
      checkpointDb();
      lastBlogsSyncedAt = Date.now();
    } catch {
      // Fail-soft: allow local SQLite to serve without blocking startup
    } finally {
      blogsHydrationPromise = null;
    }
  })();

  return blogsHydrationPromise;
};

// HTML Email Notification Generator
const generateLeadEmailHtml = (lead: LeadRecord) => {
  const safeName = escapeHtml(lead.fullName);
  const safeRef = escapeHtml(lead.referenceId);
  const safeProgram = escapeHtml(lead.program || 'Online Degree Program');
  const safePhone = escapeHtml(lead.phone);
  const safePhoneHref = encodeURIComponent(lead.phone.replace(/[^\d+\-\s()]/g, ''));
  const safeWhatsapp = escapeHtml(lead.whatsapp);
  const waDigits = lead.whatsapp.replace(/\D/g, '').slice(-10);
  const safeEmail = escapeHtml(lead.email);
  const safeEmailHref = encodeURIComponent(lead.email);
  const safeLocation = escapeHtml([lead.city, lead.state].filter(Boolean).join(', ') || 'Not specified');
  const safeQualification = escapeHtml(lead.qualification);
  const safePaymentMethod = escapeHtml(lead.paymentMethod);
  const safeMessage = escapeHtml(lead.message);
  const safeLeadSource = escapeHtml(
    [lead.formName || lead.leadSource, lead.sourceBlogTitle ? `Blog: ${lead.sourceBlogTitle}` : ''].filter(Boolean).join(' • ')
  );
  const safeSubmissionTime = escapeHtml(lead.submissionTime);
  const safeTargetEmail = escapeHtml(TARGET_NOTIFICATION_EMAIL);
  const safeTargetEmailHref = encodeURIComponent(TARGET_NOTIFICATION_EMAIL);

  return `
<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8"><title>New Admission Lead: ${safeName}</title></head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f1f5f9; margin: 0; padding: 24px; color: #1e293b;">
  <div style="max-width: 640px; margin: 0 auto; background-color: #ffffff; border-radius: 12px; overflow: hidden; border: 1px solid #e2e8f0;">
    <div style="background-color: #024b30; color: #ffffff; padding: 24px 28px; border-bottom: 4px solid #f5b318;">
      <div style="font-size: 11px; font-weight: 800; color: #f5b318; text-transform: uppercase;">GLA Online Admissions • Ref: ${safeRef}</div>
      <h1 style="margin: 8px 0 4px 0; font-size: 20px; font-weight: 800;">New Lead: ${safeName}</h1>
      <p style="margin: 0; font-size: 13px; color: #d1fae5;">Course: <strong>${safeProgram}</strong></p>
    </div>
    <div style="padding: 24px 28px;">
      <table style="width: 100%; border-collapse: collapse; font-size: 13px;">
        <tbody>
          <tr><td style="padding: 8px 0; color: #64748b; width: 38%;">Full Name:</td><td style="padding: 8px 0; font-weight: 700;">${safeName}</td></tr>
          <tr><td style="padding: 8px 0; color: #64748b;">Mobile:</td><td style="padding: 8px 0;"><a href="tel:${safePhoneHref}">${safePhone}</a></td></tr>
          <tr><td style="padding: 8px 0; color: #64748b;">WhatsApp:</td><td style="padding: 8px 0;">${safeWhatsapp}${waDigits.length === 10 ? ` (<a href="https://wa.me/91${waDigits}">Chat</a>)` : ''}</td></tr>
          <tr><td style="padding: 8px 0; color: #64748b;">Email:</td><td style="padding: 8px 0;"><a href="mailto:${safeEmailHref}">${safeEmail}</a></td></tr>
          <tr><td style="padding: 8px 0; color: #64748b;">Program:</td><td style="padding: 8px 0; font-weight: 700;">${safeProgram}</td></tr>
          <tr><td style="padding: 8px 0; color: #64748b;">City &amp; State:</td><td style="padding: 8px 0;">${safeLocation}</td></tr>
          ${lead.qualification ? `<tr><td style="padding: 8px 0; color: #64748b;">Qualification:</td><td style="padding: 8px 0;">${safeQualification}</td></tr>` : ''}
          ${lead.paymentMethod ? `<tr><td style="padding: 8px 0; color: #64748b;">Payment Preference:</td><td style="padding: 8px 0;">${safePaymentMethod}</td></tr>` : ''}
          ${lead.message ? `<tr><td style="padding: 8px 0; color: #64748b;">Message:</td><td style="padding: 8px 0;">${safeMessage}</td></tr>` : ''}
          <tr><td style="padding: 8px 0; color: #64748b;">Source Attribution:</td><td style="padding: 8px 0; font-weight: 600;">${safeLeadSource}</td></tr>
          <tr><td style="padding: 8px 0; color: #64748b;">Submitted At:</td><td style="padding: 8px 0;">${safeSubmissionTime}</td></tr>
        </tbody>
      </table>
    </div>
    <div style="background-color: #f8fafc; padding: 14px 28px; text-align: center; font-size: 11px; color: #64748b;">
      GLA Online University Lead System • <a href="mailto:${safeTargetEmailHref}">${safeTargetEmail}</a>
    </div>
  </div>
</body>
</html>`;
};

const dispatchEmailNotification = async (lead: LeadRecord, requestOrigin?: string) => {
  let emailDispatched = false;
  const errors: string[] = [];
  const subject = stripHeaderNewlines(
    `[New GLA Lead] ${lead.program || 'General Inquiry'} - ${lead.fullName} (${lead.phone})`
  );
  const safeReplyTo = stripHeaderNewlines(lead.email);
  const relayOrigin = requestOrigin && requestOrigin.startsWith('https://')
    ? requestOrigin
    : (process.env.APP_URL?.trim() || 'https://glauniversity.online');

  if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
    try {
      const port = parseInt(process.env.SMTP_PORT || '587', 10);
      const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port,
        secure: port === 465,
        auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
      });
      await transporter.sendMail({
        from: process.env.SMTP_FROM || `"GLA Online Admissions" <${process.env.SMTP_USER}>`,
        to: TARGET_NOTIFICATION_EMAIL,
        replyTo: safeReplyTo || undefined,
        subject,
        html: generateLeadEmailHtml(lead),
        text: `New Admission Lead\nRef: ${lead.referenceId}\nName: ${lead.fullName}\nPhone: ${lead.phone}\nEmail: ${lead.email}\nProgram: ${lead.program}\nSource: ${lead.formName} (${lead.sourceType})\nBlog: ${lead.sourceBlogTitle || 'N/A'}\nURL: ${lead.sourceUrl || 'N/A'}\nTime: ${lead.submissionTime}`,
      });
      emailDispatched = true;
    } catch {
      errors.push('SMTP dispatch failed');
    }
  }

  if (!emailDispatched) {
    try {
      const relayRes = await fetch(`https://formsubmit.co/ajax/${encodeURIComponent(TARGET_NOTIFICATION_EMAIL)}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          Origin: relayOrigin,
          Referer: `${relayOrigin}/admissions`,
        },
        body: JSON.stringify({
          _subject: subject,
          _template: 'table',
          'Reference ID': lead.referenceId,
          'University': lead.universityName,
          'Full Name': lead.fullName,
          'Mobile': lead.phone,
          'Email': lead.email,
          'Program': lead.program,
          'Source Type': lead.sourceType,
          'Source Blog': lead.sourceBlogTitle || 'N/A',
          'Source URL': lead.sourceUrl || 'N/A',
          _replyto: safeReplyTo,
        }),
        signal: AbortSignal.timeout(3000),
      });
      if (relayRes.ok) emailDispatched = true;
    } catch {
      errors.push('Relay notice');
    }
  }

  return { success: emailDispatched, errors };
};

// Health Check Endpoint (no internal admin notification emails exposed)
app.get(['/health', '/api/health'], (_req: Request, res: Response) => {
  const sbConfig = getSupabaseConfig();
  res.status(200).json({
    status: 'ok',
    database: sbConfig ? 'supabase+sqlite' : 'sqlite',
    supabaseConfigured: Boolean(sbConfig),
    supabaseServiceRoleConfigured: Boolean(sbConfig?.serviceRoleKey),
    timestamp: new Date().toISOString(),
  });
});

// Admin Auth Status (never exposes secret hashes or public signup)
app.get('/api/admin/status', adminRateLimiter, (_req: Request, res: Response) => {
  const envConfigured = Boolean(process.env.ADMIN_PASSCODE && process.env.ADMIN_PASSCODE.length >= 8);
  const dbUserCount = (countAdminUsersStmt.get() as unknown as { count: number } | undefined)?.count ?? 0;
  const storedHash = getAdminConfigStmt.get('admin_passcode_hash') as unknown as { value_hash: string } | undefined;
  const superAdmin = getSuperAdminStmt.get() as unknown as { adminId: string } | undefined;
  const storedEmail = getAdminConfigStmt.get('admin_email') as unknown as { value_hash: string } | undefined;
  const hasDbAdmin = dbUserCount > 0 || Boolean(storedHash?.value_hash);
  const ownerId = superAdmin?.adminId || storedEmail?.value_hash || getConfiguredOwnerId();
  const recoveryRow = getAdminConfigStmt.get('owner_recovery_hashes') as unknown as { value_hash: string } | undefined;
  let recoveryCount = 0;
  if (recoveryRow?.value_hash) {
    try {
      const parsed = JSON.parse(recoveryRow.value_hash);
      if (Array.isArray(parsed)) recoveryCount = parsed.length;
    } catch {
      recoveryCount = 0;
    }
  }
  const smtpOtpAvailable = Boolean(
    process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS && EMAIL_REGEX.test(ownerId)
  );

  return res.json({
    configured: envConfigured || hasDbAdmin,
    hasDbAdmin,
    envManaged: envConfigured,
    ownerOnly: true,
    needsOwnerClaim: !envConfigured && !hasDbAdmin,
    adminEmailHint: ownerId ? ownerId.replace(/(^.).*(@.*$)/, '$1***$2') : '',
    recovery: {
      smtpOtpAvailable,
      hasRecoveryCodes: recoveryCount > 0,
    },
  });
});

// Public self-registration is disabled.
// Only if BOTH ADMIN_PASSCODE is unset AND no DB admin exists yet can the configured Owner set their initial password.
app.post('/api/admin/setup', adminRateLimiter, (req: Request, res: Response) => {
  const envPasscode = process.env.ADMIN_PASSCODE;
  const envConfigured = Boolean(envPasscode && envPasscode.length >= 8);

  if (envConfigured) {
    return res.status(403).json({
      success: false,
      error: 'Public registration is disabled. Sign in on Administrator Login with your Owner credentials.',
    });
  }

  const adminId = sanitizeText(req.body?.adminId ?? req.body?.email ?? req.body?.userId, 160).toLowerCase();
  const passcode = typeof req.body?.passcode === 'string'
    ? req.body.passcode
    : typeof req.body?.password === 'string'
      ? req.body.password
      : '';

  if (!adminId || adminId !== getConfiguredOwnerId()) {
    return res.status(403).json({
      success: false,
      error: 'Access denied. Only the authorized Primary Owner may initialize this portal.',
    });
  }
  if (passcode.length < 8 || passcode.length > 128) {
    return res.status(400).json({ success: false, error: 'Password must be between 8 and 128 characters.' });
  }

  const hash = hashPasscodeWithScrypt(passcode);
  try {
    db.exec('BEGIN IMMEDIATE');
    const dbCount = (countAdminUsersStmt.get() as unknown as { count: number } | undefined)?.count ?? 0;
    const legacyHash = getAdminConfigStmt.get('admin_passcode_hash') as unknown as { value_hash: string } | undefined;

    if (dbCount > 0 || Boolean(legacyHash?.value_hash)) {
      db.exec('ROLLBACK');
      return res.status(403).json({
        success: false,
        error: 'Public registration is disabled. Only the Owner can grant CMS access.',
      });
    }

    insertAdminUserStmt.run(adminId, 'Primary Owner', hash, 'super_admin');
    insertAdminConfigIfEmptyStmt.run('admin_passcode_hash', hash);
    insertAdminConfigIfEmptyStmt.run('admin_email', adminId);
    db.exec('COMMIT');
  } catch (err) {
    try { db.exec('ROLLBACK'); } catch {}
    console.error('Owner initialization failed:', err);
    return res.status(403).json({
      success: false,
      error: 'Public registration is disabled.',
    });
  }

  const token = issueAdminToken(adminId, 'super_admin');
  return res.status(201).json({
    success: true,
    token,
    adminId,
    adminEmail: adminId,
    role: 'super_admin',
    expiresInSeconds: Math.floor(TOKEN_TTL_MS / 1000),
  });
});

// Single-Owner & Owner-Approved Administrator Login (Requires BOTH Admin ID / Email AND Password)
app.post('/api/admin/login', adminRateLimiter, (req: Request, res: Response) => {
  const adminId = sanitizeText(req.body?.adminId ?? req.body?.email ?? req.body?.userId, 160).toLowerCase();
  const passcode = typeof req.body?.passcode === 'string'
    ? req.body.passcode
    : typeof req.body?.password === 'string'
      ? req.body.password
      : '';

  if (!adminId || !ADMIN_ID_REGEX.test(adminId)) {
    return res.status(400).json({ success: false, error: 'Admin ID or Email is required.' });
  }
  if (!passcode) {
    return res.status(400).json({ success: false, error: 'Password is required.' });
  }

  const envPasscode = process.env.ADMIN_PASSCODE;
  const envConfigured = Boolean(envPasscode && envPasscode.length >= 8);
  const ownerId = getConfiguredOwnerId();
  const dbCount = (countAdminUsersStmt.get() as unknown as { count: number } | undefined)?.count ?? 0;

  const userRow = getAdminUserByIdStmt.get(adminId) as unknown as
    | { id: number; adminId: string; displayName: string; passwordHash: string; role: string }
    | undefined;

  let authenticatedId = '';
  let authenticatedRole: 'super_admin' | 'admin' = 'admin';

  if (userRow) {
    const isOwnerAccount = userRow.role === 'super_admin' || userRow.adminId.toLowerCase() === ownerId;
    const dbMatch = verifyPasscodeAgainstScrypt(passcode, userRow.passwordHash);
    const envOwnerOverride = Boolean(
      isOwnerAccount && envConfigured && envPasscode && verifyPlainPasscodeConstantTime(passcode, envPasscode)
    );
    if (dbMatch || envOwnerOverride) {
      authenticatedId = userRow.adminId;
      authenticatedRole = isOwnerAccount ? 'super_admin' : 'admin';
    }
  } else {
    const storedEmailRow = getAdminConfigStmt.get('admin_email') as unknown as { value_hash: string } | undefined;
    const storedHashRow = getAdminConfigStmt.get('admin_passcode_hash') as unknown as { value_hash: string } | undefined;
    const legacyEmail = storedEmailRow?.value_hash?.trim().toLowerCase() || '';

    if (legacyEmail && storedHashRow?.value_hash && adminId === legacyEmail) {
      const isOwnerLegacy = legacyEmail === ownerId;
      if (
        verifyPasscodeAgainstScrypt(passcode, storedHashRow.value_hash) ||
        Boolean(isOwnerLegacy && envConfigured && envPasscode && verifyPlainPasscodeConstantTime(passcode, envPasscode))
      ) {
        authenticatedId = legacyEmail;
        authenticatedRole = 'super_admin';
      }
    } else if (
      envConfigured &&
      envPasscode &&
      dbCount === 0 &&
      !storedHashRow?.value_hash &&
      adminId === ownerId &&
      verifyPlainPasscodeConstantTime(passcode, envPasscode)
    ) {
      // First-time Primary Owner sign-in: automatically persist Owner record in admin_users
      const ownerHash = hashPasscodeWithScrypt(passcode);
      try {
        db.exec('BEGIN IMMEDIATE');
        if (((countAdminUsersStmt.get() as unknown as { count: number } | undefined)?.count ?? 0) === 0) {
          insertAdminUserStmt.run(ownerId, 'Primary Owner', ownerHash, 'super_admin');
          insertAdminConfigIfEmptyStmt.run('admin_passcode_hash', ownerHash);
          insertAdminConfigIfEmptyStmt.run('admin_email', ownerId);
        }
        db.exec('COMMIT');
      } catch {
        try { db.exec('ROLLBACK'); } catch {}
      }
      authenticatedId = ownerId;
      authenticatedRole = 'super_admin';
    }
  }

  if (!authenticatedId) {
    return res.status(401).json({
      success: false,
      error: 'Access denied. Only the authorized Owner or Owner-approved accounts may enter.',
    });
  }

  const token = issueAdminToken(authenticatedId, authenticatedRole);
  return res.json({
    success: true,
    token,
    adminId: authenticatedId,
    adminEmail: authenticatedId,
    role: authenticatedRole,
    expiresInSeconds: Math.floor(TOKEN_TTL_MS / 1000),
  });
});

// Owner-Only Access Control: Grant / View / Revoke permission for additional CMS users
app.get('/api/admin/users', adminCmsRateLimiter, requireAdminAuth, requireSuperAdminAuth, (_req: Request, res: Response) => {
  const users = listAdminUsersStmt.all();
  return res.json({ success: true, users });
});

app.post('/api/admin/users', adminCmsRateLimiter, requireAdminAuth, requireSuperAdminAuth, (req: Request, res: Response) => {
  const adminId = sanitizeText(req.body?.adminId ?? req.body?.email, 160).toLowerCase();
  const displayName = sanitizeText(req.body?.displayName ?? req.body?.name, 100) || 'Approved User';
  const passcode = typeof req.body?.passcode === 'string'
    ? req.body.passcode
    : typeof req.body?.password === 'string'
      ? req.body.password
      : '';

  if (!adminId || !ADMIN_ID_REGEX.test(adminId)) {
    return res.status(400).json({ success: false, error: 'Valid Admin ID or Email (3+ chars) is required.' });
  }
  if (passcode.length < 8 || passcode.length > 128) {
    return res.status(400).json({ success: false, error: 'Password must be between 8 and 128 characters.' });
  }
  if (getAdminUserByIdStmt.get(adminId)) {
    return res.status(409).json({ success: false, error: 'An administrator with this ID / Email already exists.' });
  }

  const hash = hashPasscodeWithScrypt(passcode);
  insertAdminUserStmt.run(adminId, displayName, hash, 'admin');
  return res.status(201).json({ success: true, user: { adminId, displayName, role: 'admin' } });
});

app.delete('/api/admin/users/:id', adminCmsRateLimiter, requireAdminAuth, requireSuperAdminAuth, (req: Request, res: Response) => {
  const rawId = Number(req.params.id);
  if (!Number.isInteger(rawId) || rawId <= 0) {
    return res.status(400).json({ success: false, error: 'Valid user ID is required.' });
  }
  const result = deleteApprovedAdminUserStmt.run(rawId);
  if (result.changes === 0) {
    return res.status(404).json({ success: false, error: 'User not found or Primary Owner cannot be removed.' });
  }
  return res.json({ success: true, message: 'User CMS access revoked.' });
});

app.post('/api/admin/change-password', adminRateLimiter, requireAdminAuth, (req: Request, res: Response) => {
  const currentAdminId = sanitizeText(res.locals.adminId, 160).toLowerCase();
  const isOwner = res.locals.adminRole === 'super_admin' || currentAdminId === getConfiguredOwnerId();
  const currentPassword = typeof req.body?.currentPassword === 'string' ? req.body.currentPassword : '';
  const newPassword = typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';
  const newEmail = isOwner ? sanitizeText(req.body?.newEmail, 160).toLowerCase() : '';

  if (newPassword.length < 8 || newPassword.length > 128) {
    return res.status(400).json({ success: false, error: 'New password must be between 8 and 128 characters.' });
  }
  if (newEmail && !ADMIN_ID_REGEX.test(newEmail)) {
    return res.status(400).json({ success: false, error: 'Provide a valid Admin ID or Email address.' });
  }

  const userRow = currentAdminId
    ? (getAdminUserByIdStmt.get(currentAdminId) as unknown as { adminId: string; passwordHash: string; role: string } | undefined)
    : undefined;
  const stored = isOwner ? (getAdminConfigStmt.get('admin_passcode_hash') as unknown as { value_hash: string } | undefined) : undefined;
  const envPasscode = isOwner ? process.env.ADMIN_PASSCODE : undefined;

  const validCurrent =
    (userRow && verifyPasscodeAgainstScrypt(currentPassword, userRow.passwordHash)) ||
    Boolean(isOwner && stored?.value_hash && verifyPasscodeAgainstScrypt(currentPassword, stored.value_hash)) ||
    Boolean(isOwner && envPasscode && envPasscode.length >= 8 && verifyPlainPasscodeConstantTime(currentPassword, envPasscode));

  if (!validCurrent) {
    return res.status(401).json({ success: false, error: 'Current password is incorrect.' });
  }

  const nextHash = hashPasscodeWithScrypt(newPassword);
  const nextId = newEmail || currentAdminId || getConfiguredOwnerId();

  if (userRow) {
    updateAdminUserCredsStmt.run(nextId, nextHash, userRow.adminId);
  } else if (isOwner) {
    insertAdminUserStmt.run(nextId, 'Primary Owner', nextHash, 'super_admin');
  }
  if (isOwner) {
    upsertAdminConfigStmt.run('admin_passcode_hash', nextHash);
    if (nextId) {
      upsertAdminConfigStmt.run('admin_email', nextId);
    }
  }

  return res.json({ success: true, adminId: nextId, message: 'Administrator credentials updated securely.' });
});

// Owner-Only Backup Recovery Codes (Single-Use, Scrypt-Hashed)
const getStoredRecoveryHashes = (): string[] => {
  const row = getAdminConfigStmt.get('owner_recovery_hashes') as unknown as { value_hash: string } | undefined;
  if (!row?.value_hash) return [];
  try {
    const parsed = JSON.parse(row.value_hash);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string' && x.includes(':')) : [];
  } catch {
    return [];
  }
};

const normalizeRecoveryCode = (raw: string): string =>
  raw.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');

app.get('/api/admin/recovery-codes/status', adminCmsRateLimiter, requireAdminAuth, requireSuperAdminAuth, (_req: Request, res: Response) => {
  const hashes = getStoredRecoveryHashes();
  const ownerId = getActiveOwnerId();
  const smtpOtpAvailable = Boolean(
    process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS && EMAIL_REGEX.test(ownerId)
  );
  return res.json({
    success: true,
    remainingCount: hashes.length,
    smtpOtpAvailable,
    ownerEmail: ownerId,
  });
});

app.post('/api/admin/recovery-codes/generate', adminRateLimiter, requireAdminAuth, requireSuperAdminAuth, (_req: Request, res: Response) => {
  const plainCodes: string[] = [];
  const hashedCodes: string[] = [];
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

  for (let i = 0; i < 6; i++) {
    let partA = '';
    let partB = '';
    for (let j = 0; j < 4; j++) {
      partA += alphabet[crypto.randomInt(0, alphabet.length)];
      partB += alphabet[crypto.randomInt(0, alphabet.length)];
    }
    const code = `GLA-${partA}-${partB}`;
    plainCodes.push(code);
    hashedCodes.push(hashPasscodeWithScrypt(normalizeRecoveryCode(code)));
  }

  upsertAdminConfigStmt.run('owner_recovery_hashes', JSON.stringify(hashedCodes));
  return res.json({
    success: true,
    codes: plainCodes,
    remainingCount: plainCodes.length,
    message: 'Generated 6 new single-use Owner Recovery Codes. Save or download them securely now.',
  });
});

// Owner-Only Forgot Password Flow (Email OTP via SMTP OR Single-Use Backup Recovery Code)
const isRecoveryLocked = (): number => {
  const lockedRow = getAdminConfigStmt.get('owner_recovery_locked_until') as unknown as { value_hash: string } | undefined;
  const lockedUntil = Number(lockedRow?.value_hash || 0);
  if (Number.isFinite(lockedUntil) && lockedUntil > Date.now()) {
    return Math.ceil((lockedUntil - Date.now()) / 60000);
  }
  return 0;
};

const recordRecoveryFailure = () => {
  const countRow = getAdminConfigStmt.get('owner_recovery_fail_count') as unknown as { value_hash: string } | undefined;
  const nextCount = (Number(countRow?.value_hash || 0) || 0) + 1;
  upsertAdminConfigStmt.run('owner_recovery_fail_count', String(nextCount));
  if (nextCount >= 5) {
    upsertAdminConfigStmt.run('owner_recovery_locked_until', String(Date.now() + 15 * 60 * 1000));
    upsertAdminConfigStmt.run('owner_otp_hash', '');
    upsertAdminConfigStmt.run('owner_otp_exp', '0');
  }
};

const clearRecoveryFailures = () => {
  upsertAdminConfigStmt.run('owner_recovery_fail_count', '0');
  upsertAdminConfigStmt.run('owner_recovery_locked_until', '0');
  upsertAdminConfigStmt.run('owner_otp_hash', '');
  upsertAdminConfigStmt.run('owner_otp_exp', '0');
};

app.post('/api/admin/forgot-password/request', adminRateLimiter, async (req: Request, res: Response) => {
  const lockedMinutes = isRecoveryLocked();
  if (lockedMinutes > 0) {
    return res.status(429).json({
      success: false,
      error: `Too many failed recovery attempts. Try again in ${lockedMinutes} minute(s).`,
    });
  }

  const adminId = sanitizeText(req.body?.adminId ?? req.body?.email, 160).toLowerCase();
  const ownerId = getActiveOwnerId();
  if (!adminId || adminId !== ownerId) {
    return res.status(403).json({
      success: false,
      error: 'Only the registered Primary Owner can request a password reset.',
    });
  }

  if (!(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS && EMAIL_REGEX.test(ownerId))) {
    return res.status(400).json({
      success: false,
      error: 'Email OTP is unavailable because SMTP is not configured on the server. Use one of your saved Personal Recovery Codes below.',
    });
  }

  const otp = String(crypto.randomInt(100000, 1000000));
  const otpHash = hashPasscodeWithScrypt(otp);
  const expiresAt = Date.now() + 10 * 60 * 1000;

  try {
    const port = parseInt(process.env.SMTP_PORT || '587', 10);
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port,
      secure: port === 465,
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    });
    await transporter.sendMail({
      from: process.env.SMTP_FROM || `"GLA Online CMS Security" <${process.env.SMTP_USER}>`,
      to: ownerId,
      subject: '[GLA Online CMS] Owner Password Reset Verification Code',
      text: `Your GLA Online CMS Owner password reset code is: ${otp}\n\nThis verification code expires in 10 minutes. If you did not request this reset, ignore this email.`,
      html: `<div style="font-family:sans-serif;max-width:520px;padding:20px;border:1px solid #e2e8f0;border-radius:12px;">
        <h2 style="color:#024b30;margin:0 0 10px 0;">GLA Online CMS Owner Recovery</h2>
        <p style="font-size:14px;color:#334155;">Use this 6-digit verification code to reset your Primary Owner password (valid for 10 minutes):</p>
        <div style="font-size:28px;font-weight:800;letter-spacing:6px;color:#024b30;background:#ecfdf5;padding:14px 20px;border-radius:10px;text-align:center;margin:16px 0;">${otp}</div>
        <p style="font-size:12px;color:#64748b;">Only the Primary Owner can perform this reset. Never share this code with anyone.</p>
      </div>`,
    });

    upsertAdminConfigStmt.run('owner_otp_hash', otpHash);
    upsertAdminConfigStmt.run('owner_otp_exp', String(expiresAt));
    upsertAdminConfigStmt.run('owner_recovery_fail_count', '0');

    return res.json({
      success: true,
      message: `A 6-digit verification code has been sent to ${ownerId.replace(/(^.).*(@.*$)/, '$1***$2')}. Valid for 10 minutes.`,
    });
  } catch (err) {
    console.error('Owner OTP email dispatch failed:', err);
    return res.status(502).json({
      success: false,
      error: 'Unable to send OTP email right now. Please use one of your Personal Recovery Codes instead.',
    });
  }
});

app.post('/api/admin/forgot-password/reset', adminRateLimiter, (req: Request, res: Response) => {
  const lockedMinutes = isRecoveryLocked();
  if (lockedMinutes > 0) {
    return res.status(429).json({
      success: false,
      error: `Recovery temporarily locked due to repeated invalid attempts. Try again in ${lockedMinutes} minute(s).`,
    });
  }

  const adminId = sanitizeText(req.body?.adminId ?? req.body?.email, 160).toLowerCase();
  const method = req.body?.method === 'otp' ? 'otp' : 'recovery_code';
  const code = typeof req.body?.code === 'string' ? req.body.code.trim() : '';
  const newPassword = typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';
  const ownerId = getActiveOwnerId();

  if (!adminId || adminId !== ownerId) {
    return res.status(403).json({
      success: false,
      error: 'Access denied. Only the registered Primary Owner may reset this account.',
    });
  }
  if (!code) {
    return res.status(400).json({ success: false, error: 'Verification code is required.' });
  }
  if (newPassword.length < 8 || newPassword.length > 128) {
    return res.status(400).json({ success: false, error: 'New password must be between 8 and 128 characters.' });
  }

  let verified = false;
  let remainingCodes: string[] | null = null;

  if (method === 'otp') {
    const otpHashRow = getAdminConfigStmt.get('owner_otp_hash') as unknown as { value_hash: string } | undefined;
    const otpExpRow = getAdminConfigStmt.get('owner_otp_exp') as unknown as { value_hash: string } | undefined;
    const exp = Number(otpExpRow?.value_hash || 0);
    if (!otpHashRow?.value_hash || !Number.isFinite(exp) || exp < Date.now()) {
      return res.status(400).json({ success: false, error: 'Verification code expired or not requested. Request a new code.' });
    }
    verified = verifyPasscodeAgainstScrypt(code.replace(/\s+/g, ''), otpHashRow.value_hash);
  } else {
    const hashes = getStoredRecoveryHashes();
    if (hashes.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'No Owner Recovery Codes have been generated yet.',
      });
    }
    const normalizedInput = normalizeRecoveryCode(code);
    const matchIndex = hashes.findIndex((h) => verifyPasscodeAgainstScrypt(normalizedInput, h));
    if (matchIndex >= 0) {
      verified = true;
      remainingCodes = hashes.filter((_h, idx) => idx !== matchIndex);
    }
  }

  if (!verified) {
    recordRecoveryFailure();
    return res.status(401).json({
      success: false,
      error: 'Invalid verification code. Access denied.',
    });
  }

  const nextHash = hashPasscodeWithScrypt(newPassword);
  try {
    db.exec('BEGIN IMMEDIATE');
    const existingOwner = getAdminUserByIdStmt.get(ownerId) as unknown as { adminId: string } | undefined;
    if (existingOwner) {
      updateAdminUserCredsStmt.run(ownerId, nextHash, existingOwner.adminId);
    } else {
      insertAdminUserStmt.run(ownerId, 'Primary Owner', nextHash, 'super_admin');
    }
    upsertAdminConfigStmt.run('admin_passcode_hash', nextHash);
    upsertAdminConfigStmt.run('admin_email', ownerId);
    if (remainingCodes !== null) {
      upsertAdminConfigStmt.run('owner_recovery_hashes', JSON.stringify(remainingCodes));
    }
    clearRecoveryFailures();
    db.exec('COMMIT');
  } catch (err) {
    try { db.exec('ROLLBACK'); } catch {}
    console.error('Owner password reset failed:', err);
    return res.status(500).json({ success: false, error: 'Unable to reset password right now.' });
  }

  const token = issueAdminToken(ownerId, 'super_admin');
  return res.json({
    success: true,
    token,
    adminId: ownerId,
    adminEmail: ownerId,
    role: 'super_admin',
    remainingRecoveryCodes: remainingCodes !== null ? remainingCodes.length : undefined,
    message: 'Primary Owner password reset successfully. Signed in with your new credentials.',
  });
});

// Admin Dashboard Summary (100% live DB metrics — zero fake counts)
app.get('/api/admin/dashboard', adminCmsRateLimiter, requireAdminAuth, async (_req: Request, res: Response) => {
  try {
    await ensureBlogsHydrated();
    publishDueScheduledBlogs();
    const getCount = (sql: string) =>
      (db.prepare(sql).get() as unknown as { c: number } | undefined)?.c ?? 0;

    const totalBlogs = getCount('SELECT COUNT(*) AS c FROM blog_posts');
    const publishedBlogs = getCount("SELECT COUNT(*) AS c FROM blog_posts WHERE status = 'published'");
    const draftBlogs = getCount("SELECT COUNT(*) AS c FROM blog_posts WHERE status = 'draft'");
    const pendingBlogs = getCount("SELECT COUNT(*) AS c FROM blog_posts WHERE status = 'pending'");
    const scheduledBlogs = getCount("SELECT COUNT(*) AS c FROM blog_posts WHERE status = 'scheduled'");
    const categoriesCount = getCount('SELECT COUNT(*) AS c FROM cms_categories');
    const authorsCount = getCount('SELECT COUNT(*) AS c FROM cms_authors');
    const mediaCount = getCount('SELECT COUNT(*) AS c FROM cms_media');
    const totalLeads = (countLeadsStmt.get() as unknown as { count: number } | undefined)?.count ?? 0;
    const syncedSupabaseLeads = (countSyncedLeadsStmt.get() as unknown as { count: number } | undefined)?.count ?? 0;
    const blogAttributedLeads = (countBlogLeadsStmt.get() as unknown as { count: number } | undefined)?.count ?? 0;

    const recentBlogs = (
      db.prepare(`SELECT ${BLOG_SELECT_COLS} FROM blog_posts ORDER BY id DESC LIMIT 5`).all() as unknown as BlogRow[]
    ).map(mapBlogRow);
    const recentLeads = listLeadsStmt.all(6);

    const sbConfig = getSupabaseConfig();
    return res.json({
      success: true,
      stats: {
        blogs: {
          total: totalBlogs,
          published: publishedBlogs,
          draft: draftBlogs,
          pending: pendingBlogs,
          scheduled: scheduledBlogs,
        },
        categoriesCount,
        authorsCount,
        mediaCount,
        leads: {
          total: totalLeads,
          syncedSupabase: syncedSupabaseLeads,
          blogAttributed: blogAttributedLeads,
        },
      },
      integrations: {
        supabaseConfigured: Boolean(sbConfig),
        supabaseServiceRoleConfigured: Boolean(sbConfig?.serviceRoleKey),
        smtpConfigured: Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS),
        targetEmail: TARGET_NOTIFICATION_EMAIL,
      },
      recentBlogs,
      recentLeads,
    });
  } catch (err) {
    console.error('Dashboard stats error:', err);
    return res.status(500).json({ success: false, error: 'Failed to load dashboard overview.' });
  }
});

// Protected Leads Endpoints
app.get('/api/leads', adminRateLimiter, requireAdminAuth, async (req: Request, res: Response) => {
  try {
    const requestedLimit = parseInt(String(req.query.limit || '200'), 10);
    const limit = Number.isFinite(requestedLimit) ? Math.min(Math.max(requestedLimit, 1), 1000) : 200;
    const sbConfig = getSupabaseConfig();

    const integrationStatus = {
      supabaseConfigured: Boolean(sbConfig),
      supabaseServiceRoleConfigured: Boolean(sbConfig?.serviceRoleKey),
      smtpConfigured: Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS),
      targetEmail: TARGET_NOTIFICATION_EMAIL,
    };

    if (req.query.provider === 'supabase') {
      const sbResult = await fetchLeadsFromSupabase(limit);
      if (sbResult.leads !== null) {
        return res.json({
          success: true,
          provider: 'supabase',
          notice: sbResult.notice || undefined,
          integrationStatus,
          count: Array.isArray(sbResult.leads) ? sbResult.leads.length : 0,
          leads: sbResult.leads,
        });
      }
      return res.json({
        success: true,
        provider: 'supabase',
        notice: sbResult.error || 'Unable to query Supabase directly without Service Role key.',
        integrationStatus,
        count: 0,
        leads: [],
      });
    }

    const search = sanitizeText(req.query.search, 120).toLowerCase();
    const sourceTypeFilter = sanitizeText(req.query.sourceType, 40).toLowerCase();
    const statusFilter = sanitizeText(req.query.status, 40).toLowerCase();
    const courseFilter = sanitizeText(req.query.course, 120).toLowerCase();
    const dateFilter = sanitizeText(req.query.date, 20);

    let leads = listLeadsStmt.all(limit) as Array<Record<string, unknown>>;
    if (search) {
      leads = leads.filter((l) =>
        [l.fullName, l.phone, l.email, l.program, l.sourceBlogTitle, l.city, l.referenceId]
          .some((f) => String(f || '').toLowerCase().includes(search))
      );
    }
    if (sourceTypeFilter && sourceTypeFilter !== 'all') {
      leads = leads.filter((l) => String(l.sourceType || '').toLowerCase() === sourceTypeFilter);
    }
    if (statusFilter && statusFilter !== 'all') {
      leads = leads.filter((l) => String(l.leadStatus || 'New').toLowerCase() === statusFilter);
    }
    if (courseFilter && courseFilter !== 'all') {
      leads = leads.filter((l) => String(l.program || '').toLowerCase().includes(courseFilter));
    }
    if (dateFilter) {
      leads = leads.filter((l) => String(l.timestampIso || l.createdAt || '').startsWith(dateFilter));
    }

    const totalRow = countLeadsStmt.get() as unknown as { count: number } | undefined;
    return res.json({
      success: true,
      provider: 'sqlite',
      integrationStatus,
      count: leads.length,
      total: totalRow?.count ?? leads.length,
      leads,
    });
  } catch (err) {
    console.error('Failed to query leads:', err);
    return res.status(500).json({ success: false, error: 'Failed to retrieve lead records.' });
  }
});

// Update Lead Status (New / Contacted / Enrolled / Archived)
app.patch('/api/leads/:refId/status', adminCmsRateLimiter, requireAdminAuth, (req: Request, res: Response) => {
  const refId = sanitizeText(req.params.refId, 60);
  const allowed = ['New', 'Contacted', 'Qualified', 'Enrolled', 'Not Interested'];
  const nextStatus = sanitizeText(req.body?.status, 40);
  if (!refId || !allowed.includes(nextStatus)) {
    return res.status(400).json({ success: false, error: 'Valid reference ID and status are required.' });
  }
  const result = updateLeadStatusStmt.run(nextStatus, refId);
  if (result.changes === 0) {
    return res.status(404).json({ success: false, error: 'Lead record not found.' });
  }
  return res.json({ success: true, status: nextStatus });
});

// RFC-4180 + Formula-Injection-Safe Lead CSV Export
const csvEscape = (raw: unknown): string => {
  let str = String(raw ?? '').replace(/\r?\n/g, ' ');
  if (/^\s*[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  return `"${str.replace(/"/g, '""')}"`;
};

app.get('/api/leads/export.csv', adminRateLimiter, requireAdminAuth, async (req: Request, res: Response) => {
  try {
    let rows: Array<Record<string, unknown>> = [];
    if (req.query.provider === 'supabase') {
      const sbResult = await fetchLeadsFromSupabase(1000);
      if (Array.isArray(sbResult.leads)) {
        rows = (sbResult.leads as Array<Record<string, unknown>>).map((r) => ({
          referenceId: r.reference_id || '',
          fullName: r.full_name || '',
          phone: r.phone || '',
          whatsapp: r.whatsapp || r.phone || '',
          email: r.email || '',
          universityName: r.university_name || 'GLA Online University',
          program: r.program || '',
          city: r.city || '',
          state: r.state || '',
          leadStatus: r.lead_status || 'New',
          sourceType: r.source_type || 'website',
          formName: r.form_name || r.lead_source || '',
          sourcePage: r.source_page || '',
          sourceBlogTitle: r.source_blog_title || '',
          sourceBlogSlug: r.source_blog_slug || '',
          sourceUrl: r.source_url || '',
          message: r.message || '',
          supabaseSynced: true,
          submissionTime: r.submission_time || r.created_at || '',
        }));
      }
    } else {
      rows = listLeadsStmt.all(1000) as Array<Record<string, unknown>>;
    }

    const headers = [
      'Reference ID',
      'Student Name',
      'Mobile',
      'WhatsApp',
      'Email',
      'University',
      'Course',
      'City',
      'State',
      'Status',
      'Source Type',
      'Form Name',
      'Source Page',
      'Source Blog Title',
      'Source Blog Slug',
      'Source URL',
      'Message',
      'Supabase Synced',
      'Submitted At',
    ];
    const lines = [
      headers.map(csvEscape).join(','),
      ...rows.map((r) =>
        [
          r.referenceId,
          r.fullName,
          r.phone,
          r.whatsapp,
          r.email,
          r.universityName,
          r.program,
          r.city,
          r.state,
          r.leadStatus,
          r.sourceType,
          r.formName,
          r.sourcePage,
          r.sourceBlogTitle,
          r.sourceBlogSlug,
          r.sourceUrl,
          r.message,
          r.supabaseSynced ? 'Yes' : 'No',
          r.submissionTime,
        ]
          .map(csvEscape)
          .join(',')
      ),
    ];
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="gla-online-leads.csv"');
    return res.send(lines.join('\r\n'));
  } catch {
    return res.status(500).json({ success: false, error: 'CSV export failed.' });
  }
});

// Retry syncing any pending SQLite leads to Supabase
app.post('/api/admin/sync-supabase', adminRateLimiter, requireAdminAuth, async (_req: Request, res: Response) => {
  const config = getSupabaseConfig();
  if (!config) {
    return res.status(400).json({ success: false, error: 'Supabase configuration is missing.' });
  }
  const pending = listUnsyncedLeadsStmt.all() as unknown as LeadRecord[];
  let syncedCount = 0;
  let lastError = '';
  for (const lead of pending) {
    const result = await syncLeadToSupabase(lead);
    updateSupabaseStatusStmt.run(result.synced ? 1 : 0, result.reason || '', lead.referenceId);
    if (result.synced) syncedCount += 1;
    else lastError = result.reason || 'Sync failed';
  }
  return res.json({
    success: true,
    attempted: pending.length,
    syncedCount,
    lastError: lastError || undefined,
  });
});

// Public Lead Submission Handler
const handleLeadSubmission = async (req: Request, res: Response) => {
  try {
    const b = req.body && typeof req.body === 'object' && !Array.isArray(req.body)
      ? (req.body as Record<string, unknown>)
      : {};

    // Silent anti-spam honeypot check
    const honeypot = sanitizeText(b.website || b.hp_field || b.company_url, 100);
    if (honeypot) {
      return res.status(200).json({
        success: true,
        message: 'Admission lead received successfully and saved to counselor desk.',
      });
    }

    const fullName = sanitizeText(b.name || b.fullName || b.studentName || b.applicantName, 120);
    const rawPhone = sanitizeText(b.phone || b.mobile || b.mobileNumber || b.contactNumber, 24);
    const email = sanitizeText(b.email || b.emailAddress, 180).toLowerCase();
    const program = sanitizeText(b.program || b.course || b.selectedProgram || 'Online Degree Program', 120);
    const city = sanitizeText(b.city, 100);
    const state = sanitizeText(b.state, 100);
    const whatsappInput = sanitizeText(b.whatsapp || b.whatsappNumber || b.altMobile, 24);
    const message = sanitizeText(b.message || b.enquiry || b.query || b.comments, 1500);
    const leadSource = sanitizeText(b.source || b.page || b.leadSource || 'Website Lead Form', 150);
    const paymentMethod = sanitizeText(b.paymentMethod || b.paymentPreference, 80);

    const universityName = sanitizeText(b.universityName || 'GLA Online University', 120);
    const universitySlug = sanitizeText(b.universitySlug || 'gla', 40) || 'gla';
    const sourceType = sanitizeText(b.sourceType || 'website', 40) || 'website';
    const sourcePage = sanitizeText(b.sourcePage || leadSource, 140);
    const sourceUrl = validateSafeBlogUrl(b.sourceUrl, '');
    const sourceBlogTitle = sanitizeText(b.sourceBlogTitle, 200);
    const sourceBlogSlug = sanitizeBlogSlug(b.sourceBlogSlug);
    const formName = sanitizeText(b.formName || leadSource || 'Admission Enquiry Form', 120);

    let qualification = sanitizeText(b.qualification, 200);
    const qualParts: string[] = [];
    const tenth = sanitizeText(b.tenthMarks, 30);
    const twelfth = sanitizeText(b.twelfthMarks, 30);
    const grad = sanitizeText(b.graduationMarks, 30);
    const college = sanitizeText(b.college, 120);
    if (tenth) qualParts.push(`10th: ${tenth}`);
    if (twelfth) qualParts.push(`12th: ${twelfth}`);
    if (grad) qualParts.push(`Graduation: ${grad}`);
    if (college) qualParts.push(`Institution: ${college}`);
    if (qualParts.length > 0) {
      qualification = qualification
        ? `${qualification} (${qualParts.join(', ')})`.slice(0, 300)
        : qualParts.join(', ').slice(0, 300);
    }

    if (!fullName || fullName.length < 2) {
      return res.status(400).json({ success: false, error: 'Please provide your full name (at least 2 characters).' });
    }

    const phoneDigits = rawPhone.replace(/\D/g, '');
    if (phoneDigits.length < 10 || phoneDigits.length > 15) {
      return res.status(400).json({ success: false, error: 'Please provide a valid 10-digit mobile number.' });
    }

    const phone = rawPhone;
    const whatsappDigits = whatsappInput.replace(/\D/g, '');
    const whatsapp = whatsappDigits.length >= 10 && whatsappDigits.length <= 15 ? whatsappInput : phone;

    if (!email || !EMAIL_REGEX.test(email)) {
      return res.status(400).json({ success: false, error: 'Please provide a valid email address.' });
    }

    const dedupKey = `${phoneDigits.slice(-10)}_${email}_${program.toLowerCase()}`;
    const now = Date.now();
    const lastSubmitted = recentSubmissions.get(dedupKey);
    if (lastSubmitted && now - lastSubmitted < 30000) {
      return res.json({
        success: true,
        duplicate: true,
        message: 'Your inquiry has already been received! Our counselor will connect shortly.',
      });
    }
    recentSubmissions.set(dedupKey, now);
    if (recentSubmissions.size > 2000) {
      for (const [k, ts] of recentSubmissions.entries()) {
        if (now - ts > 60000) recentSubmissions.delete(k);
      }
    }

    const { formatted: submissionTime, iso: timestampIso } = getISTDateTime();
    const referenceId = generateReferenceId();

    const leadRecord: LeadRecord = {
      referenceId,
      fullName,
      phone,
      whatsapp,
      email,
      program,
      city,
      state,
      qualification,
      message,
      paymentMethod,
      leadSource,
      submissionTime,
      timestampIso,
      notificationRecipient: TARGET_NOTIFICATION_EMAIL,
      universityName,
      universitySlug,
      sourceType,
      sourcePage,
      sourceUrl,
      sourceBlogTitle,
      sourceBlogSlug,
      formName,
      leadStatus: 'New',
    };

    saveLeadToDb(leadRecord);

    const supabaseResult = await syncLeadToSupabase(leadRecord);
    updateSupabaseStatusStmt.run(supabaseResult.synced ? 1 : 0, supabaseResult.reason || '', leadRecord.referenceId);

    const requestOrigin = getSafeOrigin(req);
    void dispatchEmailNotification(leadRecord, requestOrigin).catch((mailErr) => {
      console.warn('Background email notification notice:', mailErr instanceof Error ? mailErr.message : 'failed');
    });

    return res.json({
      success: true,
      message: 'Admission lead received successfully and saved to counselor desk.',
      referenceId,
      supabaseSynced: supabaseResult.synced,
      emailQueued: true,
      timestamp: submissionTime,
    });
  } catch (err) {
    console.error('Lead submission server error:', err);
    return res.status(500).json({
      success: false,
      error: 'Unable to process lead submission at this moment. Please call our helpline.',
    });
  }
};

app.post('/api/leads', leadRateLimiter, handleLeadSubmission);
app.post('/api/send-lead', leadRateLimiter, handleLeadSubmission);

// Blog Row Mapper
interface BlogRow {
  id: number;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  category: string;
  categoryId: number | null;
  author: string;
  authorId: number | null;
  image: string;
  imageAlt: string;
  imageTitle: string;
  readTime: string;
  date: string;
  status: string;
  featured: number;
  seoTitle: string;
  seoDescription: string;
  focusKeyword: string;
  keywords: string;
  tagsJson: string;
  faqsJson: string;
  canonicalUrl: string;
  noIndex: number;
  ogTitle: string;
  ogDescription: string;
  ogImage: string;
  ctaEnabled: number;
  ctaTitle: string;
  ctaButtonText: string;
  ctaCourse: string;
  scheduledAt: string;
  publishedAt: string;
  viewsCount: number;
  createdAt: string;
  updatedAt: string;
}

const mapBlogRow = (r: BlogRow) => ({
  ...r,
  categorySlug: sanitizeBlogSlug(r.category) || 'course-guide',
  featured: Boolean(r.featured),
  noIndex: Boolean(r.noIndex),
  ctaEnabled: r.ctaEnabled === undefined ? true : Boolean(r.ctaEnabled),
  tags: parseJsonArray<string>(r.tagsJson),
  faqs: parseJsonArray<{ question: string; answer: string }>(r.faqsJson),
});

// Public / Admin Blog Listing (with pagination, categorySlug, search, status)
app.get('/api/blogs', async (req: Request, res: Response) => {
  try {
    await ensureBlogsHydrated();
    publishDueScheduledBlogs();
    const wantsAll = req.query.all === '1' || req.query.all === 'true';
    let rows: ReturnType<typeof mapBlogRow>[];

    if (wantsAll) {
      const authHeader = req.headers.authorization;
      const token = authHeader?.startsWith('Bearer ') ? authHeader.slice('Bearer '.length).trim() : '';
      if (!token || !verifyAdminToken(token)) {
        return res.status(401).json({ success: false, error: 'Admin authentication required to view drafts.' });
      }
      rows = (listAllBlogsStmt.all() as unknown as BlogRow[]).map(mapBlogRow);
    } else {
      rows = (listPublishedBlogsStmt.all() as unknown as BlogRow[]).map(mapBlogRow);
    }

    const statusFilter = sanitizeText(req.query.status, 30).toLowerCase();
    const categoryFilter = sanitizeText(req.query.category, 80).toLowerCase();
    const categorySlugFilter = sanitizeBlogSlug(req.query.categorySlug);
    const search = sanitizeText(req.query.search, 120).toLowerCase();

    if (wantsAll && statusFilter && statusFilter !== 'all') {
      rows = rows.filter((p) => String(p.status).toLowerCase() === statusFilter);
    }
    if (categoryFilter && categoryFilter !== 'all') {
      rows = rows.filter((p) => String(p.category).toLowerCase() === categoryFilter);
    }
    if (categorySlugFilter && categorySlugFilter !== 'all') {
      rows = rows.filter((p) => p.categorySlug === categorySlugFilter);
    }
    if (search) {
      rows = rows.filter((p) =>
        [p.title, p.excerpt, p.focusKeyword, p.keywords, p.category, p.slug]
          .some((f) => String(f || '').toLowerCase().includes(search))
      );
    }

    const total = rows.length;
    const page = Math.max(1, parseInt(String(req.query.page || '1'), 10) || 1);
    const limitParam = parseInt(String(req.query.limit || '0'), 10);
    const paginated = limitParam > 0
      ? rows.slice((page - 1) * limitParam, (page - 1) * limitParam + limitParam)
      : rows;

    if (!wantsAll) {
      res.setHeader('Cache-Control', 'public, max-age=30, stale-while-revalidate=60');
    }

    return res.json({
      success: true,
      total,
      page,
      totalPages: limitParam > 0 ? Math.max(1, Math.ceil(total / limitParam)) : 1,
      posts: paginated,
    });
  } catch (err) {
    console.error('Failed to load blog posts:', err);
    return res.status(500).json({ success: false, error: 'Unable to load blog posts.' });
  }
});

// Check Slug Availability (Protected CMS Helper)
app.get('/api/blogs/check-slug', adminCmsRateLimiter, requireAdminAuth, (req: Request, res: Response) => {
  const slug = sanitizeBlogSlug(req.query.slug);
  const excludeId = parseInt(String(req.query.excludeId || '0'), 10) || 0;
  if (!slug) return res.json({ available: false, slug: '' });
  const existing = getBlogBySlugAnyStmt.get(slug) as unknown as BlogRow | undefined;
  return res.json({
    available: !existing || existing.id === excludeId,
    slug,
  });
});

// Single Blog Post by Slug (Public strictly enforces status = 'published')
app.get('/api/blogs/:slug', async (req: Request, res: Response) => {
  try {
    await ensureBlogsHydrated();
    publishDueScheduledBlogs();
    const slug = sanitizeBlogSlug(req.params.slug);
    if (!slug) {
      return res.status(400).json({ success: false, error: 'Invalid blog slug.' });
    }

    const authHeader = req.headers.authorization;
    const token = authHeader?.startsWith('Bearer ') ? authHeader.slice('Bearer '.length).trim() : '';
    const isAdmin = Boolean(token && verifyAdminToken(token));
    const allowPreview = isAdmin && req.query.preview === '1';

    const row = (allowPreview
      ? getBlogBySlugAnyStmt.get(slug)
      : getPublishedBlogBySlugStmt.get(slug)) as unknown as BlogRow | undefined;

    if (!row) {
      return res.status(404).json({ success: false, error: 'Article not found or not published yet.' });
    }
    if (!allowPreview) {
      res.setHeader('Cache-Control', 'public, max-age=30, stale-while-revalidate=60');
    }
    return res.json({ success: true, post: mapBlogRow(row) });
  } catch (err) {
    console.error('Failed to fetch blog post:', err);
    return res.status(500).json({ success: false, error: 'Unable to fetch blog post.' });
  }
});

const ALLOWED_BLOG_STATUSES = new Set(['draft', 'pending', 'scheduled', 'published']);

const normalizeBlogInput = (b: Record<string, unknown>, existing?: BlogRow) => {
  const title = sanitizeText(b.title ?? existing?.title ?? '', 180);
  const content = sanitizeText(b.content ?? existing?.content ?? '', 45000);
  const excerpt = sanitizeText(b.excerpt ?? existing?.excerpt ?? '', 500) ||
    content.replace(/[#*_`[\]()>-]/g, ' ').trim().slice(0, 180);

  const categoryIdRaw = b.categoryId !== undefined ? Number(b.categoryId) : existing?.categoryId;
  let category = sanitizeText(b.category ?? existing?.category ?? 'Course Guide', 80) || 'Course Guide';
  let categoryId: number | null = Number.isFinite(categoryIdRaw) && Number(categoryIdRaw) > 0 ? Number(categoryIdRaw) : null;
  if (categoryId) {
    const catRow = db.prepare('SELECT id, name FROM cms_categories WHERE id = ?').get(categoryId) as unknown as { id: number; name: string } | undefined;
    if (catRow) category = catRow.name;
  } else {
    const catByName = db.prepare('SELECT id FROM cms_categories WHERE lower(name) = lower(?)').get(category) as unknown as { id: number } | undefined;
    if (catByName) categoryId = catByName.id;
  }

  const authorIdRaw = b.authorId !== undefined ? Number(b.authorId) : existing?.authorId;
  let author = sanitizeText(b.author ?? existing?.author ?? 'GLA Online Academic Editorial', 100) || 'GLA Online Academic Editorial';
  let authorId: number | null = Number.isFinite(authorIdRaw) && Number(authorIdRaw) > 0 ? Number(authorIdRaw) : null;
  if (authorId) {
    const authRow = db.prepare('SELECT id, name FROM cms_authors WHERE id = ?').get(authorId) as unknown as { id: number; name: string } | undefined;
    if (authRow) author = authRow.name;
  } else {
    const authByName = db.prepare('SELECT id FROM cms_authors WHERE lower(name) = lower(?)').get(author) as unknown as { id: number } | undefined;
    if (authByName) authorId = authByName.id;
  }

  const image = validateSafeBlogUrl(b.image ?? existing?.image ?? '/gla_banner_1.webp', '/gla_banner_1.webp');
  const imageAlt = sanitizeText(b.imageAlt ?? existing?.imageAlt ?? title, 200) || title;
  const imageTitle = sanitizeText(b.imageTitle ?? existing?.imageTitle ?? title, 180) || title;
  const readTime = sanitizeText(b.readTime ?? existing?.readTime ?? '', 40) || estimateServerReadTime(content);
  const publishedDate = sanitizeText(b.date ?? existing?.date ?? '', 40) || formatDisplayDate();

  const rawStatus = sanitizeText(b.status ?? existing?.status ?? 'draft', 20).toLowerCase();
  const status = ALLOWED_BLOG_STATUSES.has(rawStatus) ? rawStatus : 'draft';
  const featured = (b.featured !== undefined ? Boolean(b.featured) : Boolean(existing?.featured)) ? 1 : 0;

  const seoTitle = sanitizeText(b.seoTitle ?? existing?.seoTitle ?? '', 120) || title.slice(0, 65);
  const seoDescription = sanitizeText(b.seoDescription ?? existing?.seoDescription ?? '', 240) || excerpt.slice(0, 160);
  const focusKeyword = sanitizeText(b.focusKeyword ?? existing?.focusKeyword ?? '', 100);

  const tagsArray = Array.isArray(b.tags)
    ? b.tags.map((t) => sanitizeText(t, 50)).filter(Boolean).slice(0, 20)
    : sanitizeText(b.keywords ?? existing?.keywords ?? '', 300)
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean)
        .slice(0, 20);
  const keywords = sanitizeText(b.keywords ?? existing?.keywords ?? tagsArray.join(', '), 300) || tagsArray.join(', ');

  const rawFaqs = Array.isArray(b.faqs) ? b.faqs : parseJsonArray<{ question: string; answer: string }>(existing?.faqsJson || '[]');
  const cleanFaqs = rawFaqs
    .map((f) => ({
      question: sanitizeText((f as Record<string, unknown>)?.question, 300),
      answer: sanitizeText((f as Record<string, unknown>)?.answer, 1500),
    }))
    .filter((f) => f.question && f.answer)
    .slice(0, 15);

  const canonicalUrl = validateSafeBlogUrl(b.canonicalUrl ?? existing?.canonicalUrl ?? '', '');
  const noIndex = (b.noIndex !== undefined ? Boolean(b.noIndex) : Boolean(existing?.noIndex)) ? 1 : 0;
  const ogTitle = sanitizeText(b.ogTitle ?? existing?.ogTitle ?? '', 120) || seoTitle;
  const ogDescription = sanitizeText(b.ogDescription ?? existing?.ogDescription ?? '', 240) || seoDescription;
  const rawOgImage = validateSafeBlogUrl(b.ogImage ?? existing?.ogImage ?? image, image);
  const ogImage =
    existing && image !== existing.image && (!b.ogImage || b.ogImage === existing.ogImage)
      ? image
      : rawOgImage;

  const ctaEnabled = (b.ctaEnabled !== undefined ? Boolean(b.ctaEnabled) : (existing ? Boolean(existing.ctaEnabled) : true)) ? 1 : 0;
  const ctaTitle = sanitizeText(b.ctaTitle ?? existing?.ctaTitle ?? '', 160) || 'Admissions Open for 2026-27 Batch';
  const ctaButtonText = sanitizeText(b.ctaButtonText ?? existing?.ctaButtonText ?? 'Apply Now', 60) || 'Apply Now';
  const ctaCourse = sanitizeText(b.ctaCourse ?? existing?.ctaCourse ?? '', 120);

  const scheduledAt = status === 'scheduled' ? sanitizeText(b.scheduledAt ?? existing?.scheduledAt ?? '', 50) : '';
  const publishedAt =
    status === 'published'
      ? (existing?.publishedAt || new Date().toISOString())
      : (existing?.publishedAt || '');

  return {
    title,
    content,
    excerpt,
    category,
    categoryId,
    author,
    authorId,
    image,
    imageAlt,
    imageTitle,
    readTime,
    publishedDate,
    status,
    featured,
    seoTitle,
    seoDescription,
    focusKeyword,
    keywords,
    tagsJson: JSON.stringify(tagsArray),
    faqsJson: JSON.stringify(cleanFaqs),
    canonicalUrl,
    noIndex,
    ogTitle,
    ogDescription,
    ogImage,
    ctaEnabled,
    ctaTitle,
    ctaButtonText,
    ctaCourse,
    scheduledAt,
    publishedAt,
  };
};

// Protected CMS: Create Blog Post
app.post('/api/blogs', adminCmsRateLimiter, requireAdminAuth, async (req: Request, res: Response) => {
  try {
    const b = req.body && typeof req.body === 'object' && !Array.isArray(req.body)
      ? (req.body as Record<string, unknown>)
      : {};
    const fields = normalizeBlogInput(b);
    if (fields.title.length < 4) {
      return res.status(400).json({ success: false, error: 'Blog title must be at least 4 characters.' });
    }
    if (fields.content.length < 20) {
      return res.status(400).json({ success: false, error: 'Blog article content must be at least 20 characters.' });
    }

    let slug = sanitizeBlogSlug(b.slug || fields.title) || `article-${Date.now()}`;
    if (getBlogBySlugAnyStmt.get(slug)) {
      slug = `${slug.slice(0, 95)}-${crypto.randomInt(100, 999)}`;
    }

    const result = insertBlogStmt.run(
      slug,
      fields.title,
      fields.excerpt,
      fields.content,
      fields.category,
      fields.categoryId,
      fields.author,
      fields.authorId,
      fields.image,
      fields.imageAlt,
      fields.imageTitle,
      fields.readTime,
      fields.publishedDate,
      fields.status,
      fields.featured,
      fields.seoTitle,
      fields.seoDescription,
      fields.focusKeyword,
      fields.keywords,
      fields.tagsJson,
      fields.faqsJson,
      fields.canonicalUrl,
      fields.noIndex,
      fields.ogTitle,
      fields.ogDescription,
      fields.ogImage,
      fields.ctaEnabled,
      fields.ctaTitle,
      fields.ctaButtonText,
      fields.ctaCourse,
      fields.scheduledAt,
      fields.publishedAt
    );

    checkpointDb();
    const created = getBlogByIdStmt.get(Number(result.lastInsertRowid)) as unknown as BlogRow | undefined;
    if (created) {
      await syncBlogToSupabase(created);
      lastBlogsSyncedAt = Date.now();
      invalidateSeoXmlCache();
    }
    return res.status(201).json({ success: true, post: created ? mapBlogRow(created) : null });
  } catch (err) {
    console.error('Failed to create blog post:', err);
    return res.status(500).json({ success: false, error: 'Failed to create blog post.' });
  }
});

// Protected CMS: Update Blog Post
app.put('/api/blogs/:id', adminCmsRateLimiter, requireAdminAuth, async (req: Request, res: Response) => {
  try {
    const id = parseInt(String(req.params.id || ''), 10);
    if (!Number.isFinite(id) || id <= 0) {
      return res.status(400).json({ success: false, error: 'Invalid blog post ID.' });
    }
    const existing = getBlogByIdStmt.get(id) as unknown as BlogRow | undefined;
    if (!existing) {
      return res.status(404).json({ success: false, error: 'Blog post not found.' });
    }

    const b = req.body && typeof req.body === 'object' && !Array.isArray(req.body)
      ? (req.body as Record<string, unknown>)
      : {};
    const fields = normalizeBlogInput(b, existing);
    if (fields.title.length < 4 || fields.content.length < 20) {
      return res.status(400).json({ success: false, error: 'Title (4+ chars) and content (20+ chars) are required.' });
    }

    const requestedSlug = sanitizeBlogSlug(b.slug ?? existing.slug) || existing.slug;
    const conflict = getBlogBySlugAnyStmt.get(requestedSlug) as unknown as BlogRow | undefined;
    if (conflict && conflict.id !== id) {
      return res.status(409).json({ success: false, error: 'Another article already uses this URL slug.' });
    }

    updateBlogStmt.run(
      requestedSlug,
      fields.title,
      fields.excerpt,
      fields.content,
      fields.category,
      fields.categoryId,
      fields.author,
      fields.authorId,
      fields.image,
      fields.imageAlt,
      fields.imageTitle,
      fields.readTime,
      fields.publishedDate,
      fields.status,
      fields.featured,
      fields.seoTitle,
      fields.seoDescription,
      fields.focusKeyword,
      fields.keywords,
      fields.tagsJson,
      fields.faqsJson,
      fields.canonicalUrl,
      fields.noIndex,
      fields.ogTitle,
      fields.ogDescription,
      fields.ogImage,
      fields.ctaEnabled,
      fields.ctaTitle,
      fields.ctaButtonText,
      fields.ctaCourse,
      fields.scheduledAt,
      fields.publishedAt,
      id
    );

    checkpointDb();
    const updated = getBlogByIdStmt.get(id) as unknown as BlogRow | undefined;
    if (updated) {
      if (existing.slug !== updated.slug) {
        await deleteBlogFromSupabase(existing.slug);
      }
      await syncBlogToSupabase(updated);
      lastBlogsSyncedAt = Date.now();
      invalidateSeoXmlCache();
    }
    return res.json({ success: true, post: updated ? mapBlogRow(updated) : null });
  } catch (err) {
    console.error('Failed to update blog post:', err);
    return res.status(500).json({ success: false, error: 'Failed to update blog post.' });
  }
});

// Protected CMS: Quick Status Change (Publish / Unpublish / Pending)
app.patch('/api/blogs/:id/status', adminCmsRateLimiter, requireAdminAuth, async (req: Request, res: Response) => {
  const id = parseInt(String(req.params.id || ''), 10);
  const nextStatus = sanitizeText(req.body?.status, 20).toLowerCase();
  if (!Number.isFinite(id) || id <= 0 || !ALLOWED_BLOG_STATUSES.has(nextStatus)) {
    return res.status(400).json({ success: false, error: 'Invalid post ID or status.' });
  }
  const existing = getBlogByIdStmt.get(id) as unknown as BlogRow | undefined;
  if (!existing) return res.status(404).json({ success: false, error: 'Blog post not found.' });

  const publishedAt = nextStatus === 'published' ? existing.publishedAt || new Date().toISOString() : existing.publishedAt;
  db.prepare('UPDATE blog_posts SET status = ?, published_at = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?').run(
    nextStatus,
    publishedAt,
    id
  );
  checkpointDb();
  const updated = getBlogByIdStmt.get(id) as unknown as BlogRow | undefined;
  if (updated) {
    await syncBlogToSupabase(updated);
    lastBlogsSyncedAt = Date.now();
    invalidateSeoXmlCache();
  }
  return res.json({ success: true, post: updated ? mapBlogRow(updated) : null });
});

// Protected CMS: Duplicate Blog Post as Draft
app.post('/api/blogs/:id/duplicate', adminCmsRateLimiter, requireAdminAuth, async (req: Request, res: Response) => {
  const id = parseInt(String(req.params.id || ''), 10);
  const existing = Number.isFinite(id) && id > 0 ? (getBlogByIdStmt.get(id) as unknown as BlogRow | undefined) : undefined;
  if (!existing) return res.status(404).json({ success: false, error: 'Blog post not found.' });

  const copyTitle = `${existing.title} (Copy)`.slice(0, 180);
  const copySlug = `${existing.slug.slice(0, 90)}-copy-${crypto.randomInt(100, 999)}`;
  const resIns = insertBlogStmt.run(
    copySlug,
    copyTitle,
    existing.excerpt,
    existing.content,
    existing.category,
    existing.categoryId,
    existing.author,
    existing.authorId,
    existing.image,
    existing.imageAlt,
    existing.imageTitle,
    existing.readTime,
    formatDisplayDate(),
    'draft',
    0,
    existing.seoTitle,
    existing.seoDescription,
    existing.focusKeyword,
    existing.keywords,
    existing.tagsJson,
    existing.faqsJson,
    '',
    existing.noIndex,
    existing.ogTitle,
    existing.ogDescription,
    existing.ogImage,
    existing.ctaEnabled,
    existing.ctaTitle,
    existing.ctaButtonText,
    existing.ctaCourse,
    '',
    ''
  );
  checkpointDb();
  const created = getBlogByIdStmt.get(Number(resIns.lastInsertRowid)) as unknown as BlogRow | undefined;
  if (created) {
    await syncBlogToSupabase(created);
    lastBlogsSyncedAt = Date.now();
  }
  return res.status(201).json({ success: true, post: created ? mapBlogRow(created) : null });
});

// Protected CMS: Delete Blog Post
app.delete('/api/blogs/:id', adminCmsRateLimiter, requireAdminAuth, async (req: Request, res: Response) => {
  try {
    const id = parseInt(String(req.params.id || ''), 10);
    if (!Number.isFinite(id) || id <= 0) {
      return res.status(400).json({ success: false, error: 'Invalid blog post ID.' });
    }
    const existing = getBlogByIdStmt.get(id) as unknown as BlogRow | undefined;
    const result = deleteBlogStmt.run(id);
    if (result.changes === 0) {
      return res.status(404).json({ success: false, error: 'Blog post not found.' });
    }
    checkpointDb();
    if (existing?.slug) await deleteBlogFromSupabase(existing.slug);
    lastBlogsSyncedAt = Date.now();
    invalidateSeoXmlCache();
    return res.json({ success: true });
  } catch (err) {
    console.error('Failed to delete blog post:', err);
    return res.status(500).json({ success: false, error: 'Failed to delete blog post.' });
  }
});

// Categories CRUD
app.get('/api/categories', async (_req: Request, res: Response) => {
  await ensureBlogsHydrated();
  publishDueScheduledBlogs();
  const categories = db
    .prepare(`
      SELECT c.id, c.name, c.slug, c.description, c.created_at AS createdAt, c.updated_at AS updatedAt,
      (SELECT COUNT(*) FROM blog_posts b WHERE (b.category_id = c.id OR lower(b.category) = lower(c.name)) AND b.status = 'published') AS publishedCount,
      (SELECT COUNT(*) FROM blog_posts b WHERE (b.category_id = c.id OR lower(b.category) = lower(c.name))) AS totalCount
      FROM cms_categories c ORDER BY c.name ASC
    `)
    .all();
  res.setHeader('Cache-Control', 'public, max-age=60, stale-while-revalidate=120');
  return res.json({ success: true, categories });
});

app.post('/api/categories', adminCmsRateLimiter, requireAdminAuth, (req: Request, res: Response) => {
  const name = sanitizeText(req.body?.name, 80);
  const slug = sanitizeBlogSlug(req.body?.slug || name);
  const description = sanitizeText(req.body?.description, 300);
  if (name.length < 2 || !slug) {
    return res.status(400).json({ success: false, error: 'Category name (2+ chars) and valid slug are required.' });
  }
  const existing = db.prepare('SELECT id FROM cms_categories WHERE slug = ? OR lower(name) = lower(?)').get(slug, name);
  if (existing) {
    return res.status(409).json({ success: false, error: 'A category with this name or slug already exists.' });
  }
  const result = db.prepare('INSERT INTO cms_categories (name, slug, description) VALUES (?, ?, ?)').run(name, slug, description);
  const created = db.prepare('SELECT id, name, slug, description, created_at AS createdAt FROM cms_categories WHERE id = ?').get(Number(result.lastInsertRowid));
  return res.status(201).json({ success: true, category: created });
});

app.put('/api/categories/:id', adminCmsRateLimiter, requireAdminAuth, (req: Request, res: Response) => {
  const id = parseInt(String(req.params.id || ''), 10);
  const name = sanitizeText(req.body?.name, 80);
  const slug = sanitizeBlogSlug(req.body?.slug || name);
  const description = sanitizeText(req.body?.description, 300);
  if (!Number.isFinite(id) || id <= 0 || name.length < 2 || !slug) {
    return res.status(400).json({ success: false, error: 'Valid category ID, name, and slug are required.' });
  }
  const conflict = db.prepare('SELECT id FROM cms_categories WHERE slug = ? AND id != ?').get(slug, id);
  if (conflict) return res.status(409).json({ success: false, error: 'Another category already uses this slug.' });
  const prev = db.prepare('SELECT name FROM cms_categories WHERE id = ?').get(id) as unknown as { name: string } | undefined;
  if (!prev) return res.status(404).json({ success: false, error: 'Category not found.' });

  db.prepare('UPDATE cms_categories SET name = ?, slug = ?, description = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?').run(
    name,
    slug,
    description,
    id
  );
  db.prepare('UPDATE blog_posts SET category = ?, category_id = ? WHERE category_id = ? OR lower(category) = lower(?)').run(
    name,
    id,
    id,
    prev.name
  );
  const updated = db.prepare('SELECT id, name, slug, description FROM cms_categories WHERE id = ?').get(id);
  return res.json({ success: true, category: updated });
});

app.delete('/api/categories/:id', adminCmsRateLimiter, requireAdminAuth, (req: Request, res: Response) => {
  const id = parseInt(String(req.params.id || ''), 10);
  if (!Number.isFinite(id) || id <= 0) {
    return res.status(400).json({ success: false, error: 'Valid positive category ID is required.' });
  }
  const cat = db.prepare('SELECT id, name FROM cms_categories WHERE id = ?').get(id) as unknown as { id: number; name: string } | undefined;
  if (!cat) return res.status(404).json({ success: false, error: 'Category not found.' });
  const inUse = (db.prepare('SELECT COUNT(*) AS c FROM blog_posts WHERE category_id = ? OR lower(category) = lower(?)').get(id, cat.name) as unknown as { c: number }).c;
  if (inUse > 0) {
    return res.status(409).json({
      success: false,
      error: `Cannot delete "${cat.name}" while ${inUse} blog post(s) use it. Reassign those posts first.`,
    });
  }
  db.prepare('DELETE FROM cms_categories WHERE id = ?').run(id);
  return res.json({ success: true });
});

// Authors CRUD
app.get('/api/authors', (_req: Request, res: Response) => {
  const authors = db
    .prepare(`
      SELECT a.id, a.name, a.slug, a.role, a.bio, a.avatar, a.email, a.created_at AS createdAt,
      (SELECT COUNT(*) FROM blog_posts b WHERE b.author_id = a.id OR lower(b.author) = lower(a.name)) AS postCount
      FROM cms_authors a ORDER BY a.name ASC
    `)
    .all();
  res.setHeader('Cache-Control', 'public, max-age=60, stale-while-revalidate=120');
  return res.json({ success: true, authors });
});

app.post('/api/authors', adminCmsRateLimiter, requireAdminAuth, (req: Request, res: Response) => {
  const name = sanitizeText(req.body?.name, 100);
  const slug = sanitizeBlogSlug(req.body?.slug || name);
  const role = sanitizeText(req.body?.role || 'Academic Author', 100);
  const bio = sanitizeText(req.body?.bio, 400);
  const avatar = validateSafeBlogUrl(req.body?.avatar, '/gla-crest-logo.png');
  const email = sanitizeText(req.body?.email, 160);
  if (name.length < 2 || !slug) {
    return res.status(400).json({ success: false, error: 'Author name and slug are required.' });
  }
  const existing = db.prepare('SELECT id FROM cms_authors WHERE slug = ?').get(slug);
  if (existing) return res.status(409).json({ success: false, error: 'Author with this slug already exists.' });
  const result = db
    .prepare('INSERT INTO cms_authors (name, slug, role, bio, avatar, email) VALUES (?, ?, ?, ?, ?, ?)')
    .run(name, slug, role, bio, avatar, email);
  const created = db.prepare('SELECT id, name, slug, role, bio, avatar, email FROM cms_authors WHERE id = ?').get(Number(result.lastInsertRowid));
  return res.status(201).json({ success: true, author: created });
});

app.put('/api/authors/:id', adminCmsRateLimiter, requireAdminAuth, (req: Request, res: Response) => {
  const id = parseInt(String(req.params.id || ''), 10);
  const name = sanitizeText(req.body?.name, 100);
  const role = sanitizeText(req.body?.role || 'Academic Author', 100);
  const bio = sanitizeText(req.body?.bio, 400);
  const avatar = validateSafeBlogUrl(req.body?.avatar, '/gla-crest-logo.png');
  const email = sanitizeText(req.body?.email, 160);
  if (!Number.isFinite(id) || id <= 0 || name.length < 2) {
    return res.status(400).json({ success: false, error: 'Valid author ID and name (2+ chars) are required.' });
  }
  const prev = db.prepare('SELECT name FROM cms_authors WHERE id = ?').get(id) as unknown as { name: string } | undefined;
  if (!prev) return res.status(404).json({ success: false, error: 'Author not found.' });

  db.prepare('UPDATE cms_authors SET name = ?, role = ?, bio = ?, avatar = ?, email = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?').run(
    name,
    role,
    bio,
    avatar,
    email,
    id
  );
  db.prepare('UPDATE blog_posts SET author = ?, author_id = ? WHERE author_id = ? OR lower(author) = lower(?)').run(
    name,
    id,
    id,
    prev.name
  );
  const updated = db.prepare('SELECT id, name, slug, role, bio, avatar, email FROM cms_authors WHERE id = ?').get(id);
  return res.json({ success: true, author: updated });
});

app.delete('/api/authors/:id', adminCmsRateLimiter, requireAdminAuth, (req: Request, res: Response) => {
  const id = parseInt(String(req.params.id || ''), 10);
  if (!Number.isFinite(id) || id <= 0) {
    return res.status(400).json({ success: false, error: 'Valid positive author ID is required.' });
  }
  const auth = db.prepare('SELECT id, name FROM cms_authors WHERE id = ?').get(id) as unknown as { id: number; name: string } | undefined;
  if (!auth) return res.status(404).json({ success: false, error: 'Author not found.' });
  const inUse = (db.prepare('SELECT COUNT(*) AS c FROM blog_posts WHERE author_id = ? OR lower(author) = lower(?)').get(id, auth.name) as unknown as { c: number }).c;
  if (inUse > 0) {
    return res.status(409).json({
      success: false,
      error: `Author "${auth.name}" has ${inUse} linked blog post(s). Update or reassign posts before deleting.`,
    });
  }
  db.prepare('DELETE FROM cms_authors WHERE id = ?').run(id);
  return res.json({ success: true });
});

// Media Library Endpoints (Permanent Supabase Storage + SQLite Cache + Binary Magic-Byte Validation <= 2MB)
const ALLOWED_IMAGE_MIMES = new Set(['image/png', 'image/jpeg', 'image/webp', 'image/gif']);

interface CloudMediaEntry {
  id: string;
  localId?: number;
  legacyPath?: string;
  fileName: string;
  storagePath: string;
  url: string;
  altText: string;
  titleText: string;
  caption: string;
  mimeType: string;
  sizeBytes: number;
  createdAt: string;
}

const getSupabaseMediaStorageConfig = (): {
  origin: string;
  bucket: string;
  websitePrefix: string;
  mediaMetaUrl: string;
  serviceKey: string;
} | null => {
  const cfg = getSupabaseConfig();
  if (!cfg || !cfg.serviceRoleKey) return null;
  try {
    const parsed = new URL(cfg.endpointUrl);
    const prefix = encodeURIComponent(SUPABASE_BLOG_WEBSITE_ID);
    return {
      origin: parsed.origin,
      bucket: 'blog-images',
      websitePrefix: SUPABASE_BLOG_WEBSITE_ID,
      mediaMetaUrl: `${parsed.origin}/storage/v1/object/cms-meta/${prefix}/media.json`,
      serviceKey: cfg.serviceRoleKey,
    };
  } catch {
    return null;
  }
};

const fetchGlaMediaMetaList = async (): Promise<CloudMediaEntry[]> => {
  const sm = getSupabaseMediaStorageConfig();
  if (!sm) return [];
  try {
    const res = await fetch(sm.mediaMetaUrl.replace('/object/cms-meta/', '/object/authenticated/cms-meta/'), {
      method: 'GET',
      headers: buildSupabaseHeaders(sm.serviceKey),
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) return [];
    const parsed = await res.json();
    return Array.isArray(parsed) ? (parsed as CloudMediaEntry[]) : [];
  } catch {
    return [];
  }
};

const saveGlaMediaMetaList = async (items: CloudMediaEntry[]): Promise<void> => {
  const sm = getSupabaseMediaStorageConfig();
  if (!sm) return;
  try {
    await fetch(sm.mediaMetaUrl, {
      method: 'POST',
      headers: {
        apikey: sm.serviceKey,
        ...(sm.serviceKey.startsWith('eyJ') ? { Authorization: `Bearer ${sm.serviceKey}` } : {}),
        'Content-Type': 'application/json',
        'x-upsert': 'true',
      },
      body: JSON.stringify(items),
      signal: AbortSignal.timeout(5000),
    });
  } catch {
    // Non-fatal: SQLite keeps local cache
  }
};

const uploadImageToSupabaseStorage = async (
  imgBuf: Buffer,
  mimeType: string,
  safeFilename: string
): Promise<{ url: string; storagePath: string; storedFileName: string } | null> => {
  const sm = getSupabaseMediaStorageConfig();
  if (!sm) return null;
  try {
    const ext = mimeType === 'image/png' ? 'png' : mimeType === 'image/webp' ? 'webp' : mimeType === 'image/gif' ? 'gif' : 'jpg';
    const baseName = safeFilename.replace(/[^a-zA-Z0-9._-]/g, '-').slice(0, 90) || `upload.${ext}`;
    const storedFileName = `${Date.now()}-${baseName}`;
    const storagePath = `${sm.websitePrefix}/${storedFileName}`;
    const uploadUrl = `${sm.origin}/storage/v1/object/${sm.bucket}/${storagePath}`;
    const res = await fetch(uploadUrl, {
      method: 'POST',
      headers: {
        apikey: sm.serviceKey,
        ...(sm.serviceKey.startsWith('eyJ') ? { Authorization: `Bearer ${sm.serviceKey}` } : {}),
        'Content-Type': mimeType,
        'Cache-Control': 'public, max-age=31536000',
        'x-upsert': 'true',
      },
      body: new Uint8Array(imgBuf),
      signal: AbortSignal.timeout(12000),
    });
    if (!res.ok) {
      const errTxt = await res.text().catch(() => '');
      console.warn(`[SUPABASE MEDIA NOTICE] Storage upload HTTP ${res.status}: ${errTxt.slice(0, 180)}`);
      return null;
    }
    const publicUrl = `${sm.origin}/storage/v1/object/public/${sm.bucket}/${storagePath}`;
    return { url: publicUrl, storagePath, storedFileName };
  } catch (err) {
    console.warn('[SUPABASE MEDIA NOTICE] Storage upload failed:', err);
    return null;
  }
};

const deleteImageFromSupabaseStorage = async (storagePath: string): Promise<void> => {
  const sm = getSupabaseMediaStorageConfig();
  if (!sm || !storagePath.startsWith(`${sm.websitePrefix}/`)) return;
  try {
    await fetch(`${sm.origin}/storage/v1/object/${sm.bucket}/${storagePath}`, {
      method: 'DELETE',
      headers: {
        apikey: sm.serviceKey,
        ...(sm.serviceKey.startsWith('eyJ') ? { Authorization: `Bearer ${sm.serviceKey}` } : {}),
      },
      signal: AbortSignal.timeout(5000),
    });
  } catch {
    // Non-fatal
  }
};

const detectImageMimeFromBuffer = (buf: Buffer): string | null => {
  if (buf.length >= 8 && buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47 && buf[4] === 0x0d && buf[5] === 0x0a && buf[6] === 0x1a && buf[7] === 0x0a) {
    return 'image/png';
  }
  if (buf.length >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return 'image/jpeg';
  }
  if (buf.length >= 6 && buf[0] === 0x47 && buf[1] === 0x49 && buf[2] === 0x46 && buf[3] === 0x38 && (buf[4] === 0x37 || buf[4] === 0x39) && buf[5] === 0x61) {
    return 'image/gif';
  }
  if (buf.length >= 12 && buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP') {
    return 'image/webp';
  }
  return null;
};

app.get('/api/media', adminCmsRateLimiter, requireAdminAuth, async (_req: Request, res: Response) => {
  const localRows = db
    .prepare(
      'SELECT id, filename, mime_type AS mimeType, size_bytes AS sizeBytes, public_url AS publicUrl, alt_text AS altText, title_text AS titleText, caption, created_at AS createdAt FROM cms_media ORDER BY id DESC LIMIT 100'
    )
    .all() as unknown as Array<Record<string, unknown>>;

  const cloudItems = await fetchGlaMediaMetaList();
  const seenUrls = new Set<string>();
  const merged: Array<Record<string, unknown>> = [];

  for (const cm of cloudItems) {
    if (!cm?.url || seenUrls.has(cm.url)) continue;
    seenUrls.add(cm.url);
    merged.push({
      id: cm.id,
      localId: cm.localId,
      filename: cm.fileName,
      mimeType: cm.mimeType,
      sizeBytes: cm.sizeBytes,
      altText: cm.altText,
      titleText: cm.titleText,
      caption: cm.caption,
      createdAt: cm.createdAt,
      url: cm.url,
    });
  }

  for (const row of localRows) {
    const rowUrl = typeof row.publicUrl === 'string' && row.publicUrl.startsWith('https://')
      ? row.publicUrl
      : `/api/media/${row.id}/file`;
    if (seenUrls.has(rowUrl)) continue;
    seenUrls.add(rowUrl);
    merged.push({
      id: row.id,
      filename: row.filename,
      mimeType: row.mimeType,
      sizeBytes: row.sizeBytes,
      altText: row.altText,
      titleText: row.titleText,
      caption: row.caption,
      createdAt: row.createdAt,
      url: rowUrl,
    });
  }

  return res.json({ success: true, media: merged.slice(0, 100) });
});

app.get('/api/media/:id/file', async (req: Request, res: Response) => {
  const id = parseInt(String(req.params.id || ''), 10);
  if (!Number.isFinite(id) || id <= 0) return res.status(400).send('Invalid media ID');
  const row = db
    .prepare('SELECT mime_type AS mimeType, data_url AS dataUrl, public_url AS publicUrl FROM cms_media WHERE id = ?')
    .get(id) as unknown as { mimeType: string; dataUrl: string; publicUrl?: string } | undefined;

  if (row && ALLOWED_IMAGE_MIMES.has(row.mimeType)) {
    const commaIdx = row.dataUrl.indexOf(',');
    if (commaIdx >= 0) {
      const buf = Buffer.from(row.dataUrl.slice(commaIdx + 1), 'base64');
      const detectedMime = detectImageMimeFromBuffer(buf);
      if (detectedMime && detectedMime === row.mimeType) {
        res.setHeader('Content-Type', detectedMime);
        res.setHeader('Content-Disposition', 'inline; filename="media"');
        res.setHeader('Content-Security-Policy', "sandbox; default-src 'none'");
        res.setHeader('X-Content-Type-Options', 'nosniff');
        res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
        return res.send(buf);
      }
    }
    if (row.publicUrl && row.publicUrl.startsWith('https://')) {
      return res.redirect(302, row.publicUrl);
    }
  }

  // Fallback: resolve from persistent Supabase cloud media index (survives container restarts)
  const cloudItems = await fetchGlaMediaMetaList();
  const legacyPath = `/api/media/${id}/file`;
  const cloudMatch = cloudItems.find((m) => m.localId === id || m.legacyPath === legacyPath);
  if (cloudMatch?.url && cloudMatch.url.startsWith('https://')) {
    return res.redirect(302, cloudMatch.url);
  }

  return res.status(404).send('Not found');
});

app.post('/api/media', adminCmsRateLimiter, requireAdminAuth, async (req: Request, res: Response) => {
  try {
    const filename = sanitizeText(req.body?.filename || 'upload.webp', 120).replace(/[^a-zA-Z0-9._-]/g, '-');
    const dataUrl = typeof req.body?.dataUrl === 'string' ? req.body.dataUrl.trim() : '';
    const altText = sanitizeText(req.body?.altText, 180);
    const titleText = sanitizeText(req.body?.titleText || filename, 180);
    const caption = sanitizeText(req.body?.caption, 300);

    const match = dataUrl.match(/^data:(image\/(?:png|jpeg|webp|gif));base64,([A-Za-z0-9+/=]+)$/);
    if (!match) {
      return res.status(400).json({
        success: false,
        error: 'Only PNG, JPEG, WEBP, or GIF image files are allowed.',
      });
    }
    const mimeType = match[1];
    const base64Data = match[2];
    const imgBuf = Buffer.from(base64Data, 'base64');
    const byteSize = imgBuf.length;
    if (byteSize === 0 || byteSize > 4.5 * 1024 * 1024) {
      return res.status(400).json({
        success: false,
        error: 'Image size must be between 1 byte and 4.5 MB. Please upload a PNG, JPEG, WEBP, or GIF image.',
      });
    }
    const detectedMime = detectImageMimeFromBuffer(imgBuf);
    if (!detectedMime || detectedMime !== mimeType) {
      return res.status(400).json({
        success: false,
        error: 'Invalid or corrupted image file signature. Upload a valid PNG, JPEG, WEBP, or GIF file.',
      });
    }

    // Upload permanently to Supabase Storage (blog-images/gla/...) so images survive container restarts across Preview & Live
    const cloudUpload = await uploadImageToSupabaseStorage(imgBuf, detectedMime, filename);
    const publicUrl = cloudUpload?.url || '';

    const result = db
      .prepare('INSERT INTO cms_media (filename, mime_type, size_bytes, data_url, public_url, alt_text, title_text, caption) VALUES (?, ?, ?, ?, ?, ?, ?, ?)')
      .run(filename, mimeType, byteSize, dataUrl, publicUrl, altText, titleText, caption);
    const id = Number(result.lastInsertRowid);
    checkpointDb();

    const finalUrl = publicUrl || `/api/media/${id}/file`;
    const cloudId = `media-${Date.now()}`;

    if (cloudUpload) {
      const existingCloud = await fetchGlaMediaMetaList();
      const newEntry: CloudMediaEntry = {
        id: cloudId,
        localId: id,
        legacyPath: `/api/media/${id}/file`,
        fileName: cloudUpload.storedFileName,
        storagePath: cloudUpload.storagePath,
        url: cloudUpload.url,
        altText,
        titleText,
        caption,
        mimeType: detectedMime,
        sizeBytes: byteSize,
        createdAt: new Date().toISOString(),
      };
      await saveGlaMediaMetaList([newEntry, ...existingCloud].slice(0, 200));
    }

    return res.status(201).json({
      success: true,
      media: {
        id: cloudUpload ? cloudId : id,
        localId: id,
        filename,
        mimeType,
        sizeBytes: byteSize,
        altText,
        titleText,
        caption,
        url: finalUrl,
        persistedInCloud: Boolean(cloudUpload),
      },
    });
  } catch (err) {
    console.error('Media upload failed:', err);
    return res.status(500).json({ success: false, error: 'Failed to save uploaded image.' });
  }
});

app.put('/api/media/:id', adminCmsRateLimiter, requireAdminAuth, async (req: Request, res: Response) => {
  const rawId = sanitizeText(req.params.id, 80);
  if (!rawId) {
    return res.status(400).json({ success: false, error: 'Valid media ID is required.' });
  }
  const altText = sanitizeText(req.body?.altText, 180);
  const titleText = sanitizeText(req.body?.titleText, 180);
  const caption = sanitizeText(req.body?.caption, 300);

  let updatedLocal = false;
  const numericId = parseInt(rawId, 10);
  if (Number.isFinite(numericId) && numericId > 0 && String(numericId) === rawId) {
    const result = db.prepare('UPDATE cms_media SET alt_text = ?, title_text = ?, caption = ? WHERE id = ?').run(altText, titleText, caption, numericId);
    updatedLocal = result.changes > 0;
  }

  let updatedCloud = false;
  const cloudItems = await fetchGlaMediaMetaList();
  const nextCloud = cloudItems.map((m) => {
    if (m.id === rawId || (Number.isFinite(numericId) && m.localId === numericId)) {
      updatedCloud = true;
      return { ...m, altText, titleText, caption };
    }
    return m;
  });
  if (updatedCloud) {
    await saveGlaMediaMetaList(nextCloud);
  }

  if (!updatedLocal && !updatedCloud) {
    return res.status(404).json({ success: false, error: 'Media item not found.' });
  }
  return res.json({ success: true });
});

app.delete('/api/media/:id', adminCmsRateLimiter, requireAdminAuth, async (req: Request, res: Response) => {
  const rawId = sanitizeText(req.params.id, 80);
  if (!rawId) {
    return res.status(400).json({ success: false, error: 'Valid media ID is required.' });
  }

  let deletedLocal = false;
  const numericId = parseInt(rawId, 10);
  if (Number.isFinite(numericId) && numericId > 0 && String(numericId) === rawId) {
    const result = db.prepare('DELETE FROM cms_media WHERE id = ?').run(numericId);
    deletedLocal = result.changes > 0;
  }

  const cloudItems = await fetchGlaMediaMetaList();
  const targetCloud = cloudItems.find((m) => m.id === rawId || (Number.isFinite(numericId) && m.localId === numericId));
  if (targetCloud) {
    if (targetCloud.localId) {
      db.prepare('DELETE FROM cms_media WHERE id = ?').run(targetCloud.localId);
    }
    if (targetCloud.storagePath) {
      await deleteImageFromSupabaseStorage(targetCloud.storagePath);
    }
    await saveGlaMediaMetaList(cloudItems.filter((m) => m !== targetCloud));
    return res.json({ success: true });
  }

  if (!deletedLocal) {
    return res.status(404).json({ success: false, error: 'Media item not found.' });
  }
  return res.json({ success: true });
});

// CMS Global Settings (CTA Defaults, Hero Title, SEO Defaults)
app.get('/api/settings', (_req: Request, res: Response) => {
  const rows = db.prepare('SELECT key, value FROM cms_settings').all() as unknown as Array<{ key: string; value: string }>;
  const settings: Record<string, string> = {};
  for (const r of rows) settings[r.key] = r.value;
  res.setHeader('Cache-Control', 'public, max-age=60, stale-while-revalidate=120');
  return res.json({ success: true, settings });
});

app.put('/api/settings', adminCmsRateLimiter, requireAdminAuth, (req: Request, res: Response) => {
  const incoming = req.body?.settings && typeof req.body.settings === 'object' ? req.body.settings : req.body;
  if (!incoming || typeof incoming !== 'object') {
    return res.status(400).json({ success: false, error: 'Invalid settings payload.' });
  }
  const allowedKeys = new Set([
    'cta_enabled',
    'cta_title',
    'cta_subtitle',
    'cta_button_text',
    'cta_default_course',
    'blog_hero_title',
    'blog_hero_subtitle',
    'default_og_image',
  ]);
  const upsert = db.prepare(`
    INSERT INTO cms_settings (key, value, updated_at) VALUES (?, ?, CURRENT_TIMESTAMP)
    ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = CURRENT_TIMESTAMP
  `);
  for (const [k, v] of Object.entries(incoming as Record<string, unknown>)) {
    if (allowedKeys.has(k)) {
      const cleanVal = k === 'default_og_image' ? validateSafeBlogUrl(v, '/gla_banner_1.webp') : sanitizeText(v, 300);
      upsert.run(k, cleanVal);
    }
  }
  return res.json({ success: true });
});

// Dynamic Domain-Aware SEO Files (robots.txt, sitemap.xml & rss.xml) with Short In-Memory Cache
const getSafeOrigin = (req: Request): string => {
  const proto = getForwardedProto(req) === 'https' || req.secure ? 'https' : req.protocol || 'https';
  const rawHost = String(req.get('host') || 'localhost:3000');
  const safeHost = rawHost.replace(/[^a-zA-Z0-9.\-:]/g, '');
  return `${proto}://${safeHost}`;
};

const seoXmlCache = new Map<string, { xml: string; expiresAt: number }>();
const SEO_XML_CACHE_TTL_MS = 60_000;
const invalidateSeoXmlCache = () => {
  seoXmlCache.clear();
};

app.get('/robots.txt', (req: Request, res: Response) => {
  const origin = getSafeOrigin(req);
  res.setHeader('Cache-Control', 'public, max-age=3600');
  res.type('text/plain').send(
    `User-agent: *\nAllow: /\nAllow: /blogs\nAllow: /blogs/\nAllow: /blog\nAllow: /blog/\nDisallow: /api/\nDisallow: /admin\nDisallow: /admin/\nDisallow: /admin-leads\n\nSitemap: ${origin}/sitemap.xml\n`
  );
});

app.get('/sitemap.xml', (req: Request, res: Response) => {
  publishDueScheduledBlogs();
  const origin = getSafeOrigin(req);
  const cacheKey = `sitemap:${origin}`;
  const cached = seoXmlCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    res.setHeader('Cache-Control', 'public, max-age=300, stale-while-revalidate=600');
    return res.type('application/xml').send(cached.xml);
  }

  const paths = [
    '/',
    '/about-us/overview',
    '/about-us/leadership',
    '/about-us/recognitions-accreditations',
    '/admission/admission-procedure',
    '/admission/eligibility',
    '/admission/fee-structure',
    '/admission/evaluation-system',
    '/admission/academic-calendar',
    '/program',
    '/program/postgraduate',
    '/program/undergraduate',
    '/program/online-mba',
    '/program/online-mca',
    '/program/online-bba',
    '/program/online-bca',
    '/program/online-bcom-hons',
    '/faculty',
    '/events',
    '/faq',
    '/testimonials',
    '/wall-of-distinction',
    '/blogs',
    '/contact-us',
    '/apply',
    '/mandatory-disclosure',
  ];

  const staticUrls = paths.map(
    (p) => `  <url><loc>${escapeHtml(`${origin}${p}`)}</loc><changefreq>weekly</changefreq><priority>${p === '/' ? '1.0' : '0.8'}</priority></url>`
  );

  let categoryUrls: string[] = [];
  let blogUrls: string[] = [];
  try {
    const catRows = db
      .prepare(`
        SELECT DISTINCT c.slug FROM cms_categories c
        JOIN blog_posts b ON (b.category_id = c.id OR lower(b.category) = lower(c.name))
        WHERE b.status = 'published' AND b.no_index = 0
      `)
      .all() as unknown as Array<{ slug: string }>;
    categoryUrls = catRows.map(
      (c) => `  <url><loc>${escapeHtml(`${origin}/blogs/category/${c.slug}`)}</loc><changefreq>weekly</changefreq><priority>0.7</priority></url>`
    );

    const blogRows = listSitemapBlogsStmt.all() as unknown as Array<{ slug: string; updatedAt?: string }>;
    blogUrls = blogRows.map((b) => {
      const lastMod = b.updatedAt ? String(b.updatedAt).slice(0, 10) : new Date().toISOString().slice(0, 10);
      return `  <url><loc>${escapeHtml(`${origin}/blogs/${b.slug}`)}</loc><lastmod>${escapeHtml(lastMod)}</lastmod><changefreq>weekly</changefreq><priority>0.8</priority></url>`;
    });
  } catch {
    categoryUrls = [];
    blogUrls = [];
  }

  const allUrls = [...staticUrls, ...categoryUrls, ...blogUrls].join('\n');
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${allUrls}\n</urlset>`;
  seoXmlCache.set(cacheKey, { xml, expiresAt: Date.now() + SEO_XML_CACHE_TTL_MS });
  res.setHeader('Cache-Control', 'public, max-age=300, stale-while-revalidate=600');
  return res.type('application/xml').send(xml);
});

app.get(['/rss.xml', '/blog/feed.xml', '/blogs/feed.xml'], (req: Request, res: Response) => {
  publishDueScheduledBlogs();
  const origin = getSafeOrigin(req);
  const cacheKey = `rss:${origin}`;
  const cached = seoXmlCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    res.setHeader('Cache-Control', 'public, max-age=300, stale-while-revalidate=600');
    return res.type('application/rss+xml').send(cached.xml);
  }

  const rows = (listPublishedBlogsStmt.all() as unknown as BlogRow[]).slice(0, 50);
  const items = rows
    .map((post) => {
      const link = `${origin}/blogs/${post.slug}`;
      return [
        '  <item>',
        `    <title>${escapeHtml(post.seoTitle || post.title)}</title>`,
        `    <link>${escapeHtml(link)}</link>`,
        `    <guid isPermaLink="true">${escapeHtml(link)}</guid>`,
        `    <description>${escapeHtml(post.seoDescription || post.excerpt)}</description>`,
        `    <category>${escapeHtml(post.category)}</category>`,
        `    <author>onlineadmissionguide@gmail.com (${escapeHtml(post.author)})</author>`,
        '  </item>',
      ].join('\n');
    })
    .join('\n');

  const rssXml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
    '<channel>',
    '  <title>GLA Online University Blog &amp; Career Articles</title>',
    `  <link>${escapeHtml(`${origin}/blogs`)}</link>`,
    `  <atom:link href="${escapeHtml(`${origin}/rss.xml`)}" rel="self" type="application/rss+xml" />`,
    '  <description>UGC-entitled online degree guides, career insights, syllabus breakdowns, and admission tips from GLA Online University.</description>',
    '  <language>en-in</language>',
    items,
    '</channel>',
    '</rss>',
  ].join('\n');

  seoXmlCache.set(cacheKey, { xml: rssXml, expiresAt: Date.now() + SEO_XML_CACHE_TTL_MS });
  res.setHeader('Cache-Control', 'public, max-age=300, stale-while-revalidate=600');
  return res.type('application/rss+xml').send(rssXml);
});

const SSR_ROUTE_META: Record<string, { title: string; description: string }> = {
  '/': {
    title: 'GLA Online University | UGC Entitled Online Degree Programs',
    description:
      'Official online education portal of GLA Online University offering UGC-entitled and NAAC A+ accredited MBA, MCA, BBA, BCA, and B.Com (Hons.) programs with 100% placement assistance and no-cost EMI.',
  },
  '/about-us/overview': {
    title: 'About GLA Online University | Legacy, Vision & NAAC A+ Accreditation',
    description:
      'Discover GLA Online University (CDOE), our NAAC A+ accreditation, UGC-DEB entitlement, academic legacy, and career-focused digital learning ecosystem.',
  },
  '/about-us/leadership': {
    title: 'University Leadership | GLA Online University',
    description:
      'Meet the academic leaders, vice chancellor, directors, and governance team guiding GLA University Centre for Distance and Online Education.',
  },
  '/about-us/recognitions-accreditations': {
    title: 'Recognitions & Accreditations | GLA Online University',
    description:
      'Verify GLA Online University accreditations including NAAC A+ (3.46 CGPA), UGC-DEB entitlement, NIRF rankings, AICTE, and WES global recognition.',
  },
  '/admission/admission-procedure': {
    title: 'Admission Procedure | GLA Online University',
    description:
      'Step-by-step online admission process for GLA Online University degree programs: registration, document verification, fee payment, and LMS activation.',
  },
  '/admission/eligibility': {
    title: 'Eligibility Criteria | GLA Online University',
    description:
      'Check academic eligibility criteria for GLA Online MBA, MCA, BBA, BCA, and B.Com (Hons.) programs.',
  },
  '/admission/fee-structure': {
    title: 'Fee Structure & EMI Plans | GLA Online University',
    description:
      'Transparent semester-wise fee structure, one-time payment discounts, and 0% no-cost EMI plans for all GLA Online degree programs.',
  },
  '/admission/evaluation-system': {
    title: 'Examination & Evaluation System | GLA Online University',
    description:
      'Learn about GLA Online continuous internal assessment, proctored end-semester examinations, grading credits, and degree parity.',
  },
  '/admission/academic-calendar': {
    title: 'Academic Calendar | GLA Online University',
    description:
      'View important semester start dates, exam schedules, assignment deadlines, and academic sessions for GLA Online University.',
  },
  '/program': {
    title: 'Online Degree Programs | GLA Online University',
    description:
      'Explore UGC-entitled Online MBA, MCA, BBA, BCA, and B.Com (Hons.) programs designed for working professionals and students.',
  },
  '/program/postgraduate': {
    title: 'Online Postgraduate Programs (MBA & MCA) | GLA Online University',
    description:
      'Compare NAAC A+ accredited Online MBA and Online MCA postgraduate degree programs from GLA Online University.',
  },
  '/program/undergraduate': {
    title: 'Online Undergraduate Programs (BBA, BCA, B.Com) | GLA Online University',
    description:
      'Compare UGC-entitled Online BBA, BCA, and B.Com (Hons.) undergraduate degree programs from GLA Online University.',
  },
  '/program/online-mba': {
    title: 'Online MBA Program | GLA Online University',
    description:
      '2-year UGC-entitled Online MBA with industry specializations, live faculty sessions, and 100% placement assistance at GLA Online University.',
  },
  '/program/online-mca': {
    title: 'Online MCA Program | GLA Online University',
    description:
      '2-year UGC-entitled Online MCA specializing in Cloud Computing, Data Science & AI, Full Stack Development, and Cyber Security.',
  },
  '/program/online-bba': {
    title: 'Online BBA Program | GLA Online University',
    description:
      '3-year UGC-entitled Online BBA building management, finance, marketing, and business analytics skills with flexible online study.',
  },
  '/program/online-bca': {
    title: 'Online BCA Program | GLA Online University',
    description:
      '3-year UGC-entitled Online BCA covering programming, web technologies, cloud infrastructure, and software engineering.',
  },
  '/program/online-bcom-hons': {
    title: 'Online B.Com (Hons.) Program | GLA Online University',
    description:
      '3-year UGC-entitled Online B.Com (Honours) in Accounting, Banking & Insurance, International Business, and Fintech.',
  },
  '/faculty': {
    title: 'Distinguished Faculty | GLA Online University',
    description:
      'Learn from experienced professors, industry practitioners, and Ph.D. mentors at GLA University Centre for Distance and Online Education.',
  },
  '/events': {
    title: 'News & Events | GLA Online University',
    description:
      'Stay updated with GLA Online University convocations, industry webinars, media coverage, and CDOE student events.',
  },
  '/faq': {
    title: 'Frequently Asked Questions | GLA Online University',
    description:
      'Find answers on UGC degree validity, online proctored exams, fee EMI options, LMS access, and placement support at GLA Online.',
  },
  '/testimonials': {
    title: 'Student Testimonials & Reviews | GLA Online University',
    description:
      'Read verified stories and career outcomes from GLA Online University students, alumni, and parents.',
  },
  '/wall-of-distinction': {
    title: 'Wall of Distinction — Distinguished Alumni | GLA Online University',
    description:
      'Celebrate successful GLA University Online alumni working across leading global enterprises.',
  },
  '/contact-us': {
    title: 'Contact Admissions Desk | GLA Online University',
    description:
      'Reach the GLA Online University Admissions Helpdesk via phone, WhatsApp, email, or online enquiry form for instant counselling.',
  },
  '/apply': {
    title: 'Apply Online 2026 | GLA Online University',
    description:
      'Complete your 2026-27 admission application to GLA Online University MBA, MCA, BBA, BCA, or B.Com (Hons.) in minutes.',
  },
  '/student-login': {
    title: 'Student LMS Portal Login | GLA Online University',
    description:
      'Access the GLA Online Learning Management System (LMS) for recorded lectures, live classes, study materials, and exam schedules.',
  },
  '/terms-conditions': {
    title: 'Terms & Conditions | GLA Online University',
    description:
      'Review the terms and conditions governing the use of the GLA Online University portal and admission services.',
  },
  '/privacy-policy': {
    title: 'Privacy Policy | GLA Online University',
    description:
      'Read how GLA Online University collects, protects, and uses student enquiry and admission information.',
  },
  '/disclaimer': {
    title: 'Disclaimer | GLA Online University',
    description:
      'Official disclaimer regarding GLA Online University program information, academic calendars, and fee updates.',
  },
  '/mandatory-disclosure': {
    title: 'Mandatory Disclosure | GLA Online University',
    description:
      'View UGC-DEB mandatory disclosures, statutory approvals, and institutional governance details for GLA University CDOE.',
  },
};

const CANONICAL_SSR_ALIASES: Record<string, string> = {
  '/about': '/about-us/overview',
  '/about-us': '/about-us/overview',
  '/about-us/gla-online-advantage': '/about-us/overview',
  '/accreditations': '/about-us/recognitions-accreditations',
  '/recognitions': '/about-us/recognitions-accreditations',
  '/approvals': '/about-us/recognitions-accreditations',
  '/admissions/admission-procedure': '/admission/admission-procedure',
  '/admissions/eligibility': '/admission/eligibility',
  '/admissions/fee-structure': '/admission/fee-structure',
  '/admissions/evaluation-system': '/admission/evaluation-system',
  '/admissions/academic-calendar': '/admission/academic-calendar',
  '/programs': '/program',
  '/programs/postgraduate': '/program/postgraduate',
  '/programs/undergraduate': '/program/undergraduate',
  '/program/online-bcom': '/program/online-bcom-hons',
  '/programs/online-mba': '/program/online-mba',
  '/programs/online-mca': '/program/online-mca',
  '/programs/online-bba': '/program/online-bba',
  '/programs/online-bca': '/program/online-bca',
  '/programs/online-bcom': '/program/online-bcom-hons',
  '/programs/online-bcom-hons': '/program/online-bcom-hons',
  '/news-events': '/events',
  '/blog': '/blogs',
};

// Setup Vite development middleware or static production serving
async function startServer() {
  const isProduction =
    process.env.NODE_ENV === 'production' ||
    (!process.env.NGINX_PORT && fs.existsSync(path.join(process.cwd(), 'dist', 'index.html')));

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    const distAssetsPath = path.join(distPath, 'assets');
    const distIndexPath = path.join(distPath, 'index.html');
    let cachedDistHtml: string | null = null;
    try {
      cachedDistHtml = fs.readFileSync(distIndexPath, 'utf-8');
    } catch {
      cachedDistHtml = null;
    }

    if (fs.existsSync(distAssetsPath)) {
      app.use('/assets', express.static(distAssetsPath, { maxAge: '1y', immutable: true }));
    }
    app.use(express.static(distPath, { index: false, maxAge: '1d' }));

    // Express 4 & 5 compatible catch-all SSR handler
    app.use((req: Request, res: Response, next: NextFunction) => {
      if (req.method !== 'GET' && req.method !== 'HEAD') {
        return next();
      }
      if (req.path.startsWith('/api/')) {
        return res.status(404).json({ success: false, error: 'API endpoint not found.' });
      }

      publishDueScheduledBlogs();
      res.setHeader('Cache-Control', 'no-cache');
      const origin = getSafeOrigin(req);
      const rawPath = (req.path || '/').replace(/\/+$/, '') || '/';
      const safePath = rawPath.replace(/[^\w\-\/]/g, '') || '/';
      const canonicalPath =
        CANONICAL_SSR_ALIASES[safePath] ||
        (safePath.startsWith('/blog/') ? `/blogs/${safePath.slice('/blog/'.length)}` : safePath);
      const safeOrigin = escapeHtml(origin);
      let canonicalUrl = escapeHtml(`${origin}${canonicalPath}`);

      const htmlTemplate =
        cachedDistHtml ??
        (fs.existsSync(distIndexPath) ? fs.readFileSync(distIndexPath, 'utf-8') : '');

      if (!htmlTemplate) {
        return res.status(404).send('Build not found');
      }

      let renderedHtml = htmlTemplate
        .replace('<link rel="canonical" href="/" />', `<link rel="canonical" href="${canonicalUrl}" />`)
        .replace('<meta property="og:url" content="/" />', `<meta property="og:url" content="${canonicalUrl}" />`)
        .replaceAll('content="/gla_banner_1.webp"', `content="${safeOrigin}/gla_banner_1.webp"`)
        .replace('"url": "/"', `"url": "${safeOrigin}/"`)
        .replace('"logo": "/gla-crest-logo.png"', `"logo": "${safeOrigin}/gla-crest-logo.png"`)
        .replace('"image": "/gla_banner_1.webp"', `"image": "${safeOrigin}/gla_banner_1.webp"`);

      if (canonicalPath !== '/') {
        renderedHtml = renderedHtml.replace(
          /<link rel="preload" as="image" href="\/gla_banner_1\.webp"[^>]*>\s*/i,
          ''
        );
      }

      // Enforce noindex on all admin CMS routes
      if (safePath === '/admin' || safePath.startsWith('/admin/') || safePath === '/admin-leads') {
        renderedHtml = renderedHtml
          .replace(/<meta name="robots" content="[^"]*" \/>/, '<meta name="robots" content="noindex, nofollow" />')
          .replace(/<title>[\s\S]*?<\/title>/, '<title>Admin CMS Portal | GLA Online University</title>');
        return res.type('html').send(renderedHtml);
      }

      // Known static routes (including canonicalized aliases)
      const staticRouteMeta = SSR_ROUTE_META[canonicalPath];
      if (staticRouteMeta) {
        const safeTitle = escapeHtml(staticRouteMeta.title);
        const safeDesc = escapeHtml(staticRouteMeta.description);
        renderedHtml = renderedHtml
          .replace(/<title>[\s\S]*?<\/title>/, `<title>${safeTitle}</title>`)
          .replace(/<meta name="description" content="[^"]*" \/>/, `<meta name="description" content="${safeDesc}" />`)
          .replace(/<meta property="og:title" content="[^"]*" \/>/, `<meta property="og:title" content="${safeTitle}" />`)
          .replace(/<meta property="og:description" content="[^"]*" \/>/, `<meta property="og:description" content="${safeDesc}" />`)
          .replace(/<meta name="twitter:title" content="[^"]*" \/>/, `<meta name="twitter:title" content="${safeTitle}" />`)
          .replace(/<meta name="twitter:description" content="[^"]*" \/>/, `<meta name="twitter:description" content="${safeDesc}" />`);
        return res.type('html').send(renderedHtml);
      }

      // SSR-level SEO meta & Schema.org injection for /blogs, /blogs/category/:slug, /blogs/:slug, /blog, /blog/:slug
      if (canonicalPath === '/blogs' || canonicalPath.startsWith('/blogs/category/')) {
        const catSlug = canonicalPath.startsWith('/blogs/category/')
          ? sanitizeBlogSlug(canonicalPath.replace('/blogs/category/', ''))
          : '';
        const catRow = catSlug
          ? (db.prepare('SELECT name, description FROM cms_categories WHERE slug = ?').get(catSlug) as unknown as { name: string; description: string } | undefined)
          : undefined;

        const blogHubTitle = catRow
          ? `${escapeHtml(catRow.name)} Articles | GLA Online University Blog`
          : 'GLA Online University Blog | Career Guides, Syllabus &amp; Admission Tips';
        const blogHubDesc = catRow?.description
          ? escapeHtml(catRow.description)
          : 'Explore expert articles on Online MBA, MCA, BBA, BCA, B.Com (Hons.), career insights, and UGC-entitled degree admissions at GLA Online University.';

        renderedHtml = renderedHtml
          .replace(/<title>[\s\S]*?<\/title>/, `<title>${blogHubTitle}</title>`)
          .replace(/<meta name="description" content="[^"]*" \/>/, `<meta name="description" content="${blogHubDesc}" />`)
          .replace(/<meta property="og:title" content="[^"]*" \/>/, `<meta property="og:title" content="${blogHubTitle}" />`)
          .replace(/<meta property="og:description" content="[^"]*" \/>/, `<meta property="og:description" content="${blogHubDesc}" />`)
          .replace(/<meta name="twitter:title" content="[^"]*" \/>/, `<meta name="twitter:title" content="${blogHubTitle}" />`)
          .replace(/<meta name="twitter:description" content="[^"]*" \/>/, `<meta name="twitter:description" content="${blogHubDesc}" />`);
        return res.type('html').send(renderedHtml);
      }

      if (canonicalPath.startsWith('/blogs/') && !canonicalPath.startsWith('/blogs/category/')) {
        const slug = sanitizeBlogSlug(canonicalPath.replace('/blogs/', ''));
        const post = slug ? (getPublishedBlogBySlugStmt.get(slug) as unknown as BlogRow | undefined) : undefined;
        if (post) {
          const postTitle = escapeHtml(post.seoTitle || post.title);
          const postDesc = escapeHtml(post.seoDescription || post.excerpt);
          const postImgRaw = post.ogImage || post.image || '/gla_banner_1.webp';
          const postImg = postImgRaw.startsWith('http') ? postImgRaw : `${origin}${postImgRaw}`;
          const safeImg = escapeHtml(postImg);
          const postCanonical = post.canonicalUrl
            ? (post.canonicalUrl.startsWith('http') ? post.canonicalUrl : `${origin}${post.canonicalUrl}`)
            : `${origin}/blogs/${post.slug}`;
          canonicalUrl = escapeHtml(postCanonical);

          const faqs = parseJsonArray<{ question: string; answer: string }>(post.faqsJson);
          const graph: Array<Record<string, unknown>> = [
            {
              '@type': 'BlogPosting',
              headline: post.seoTitle || post.title,
              description: post.seoDescription || post.excerpt,
              image: postImg,
              author: { '@type': 'Person', name: post.author },
              publisher: {
                '@type': 'EducationalOrganization',
                name: 'GLA Online University',
                logo: { '@type': 'ImageObject', url: `${origin}/gla-crest-logo.png` },
              },
              datePublished: post.publishedAt || post.createdAt || post.date,
              dateModified: post.updatedAt || post.createdAt || post.date,
              mainEntityOfPage: { '@type': 'WebPage', '@id': postCanonical },
              keywords: post.keywords || post.focusKeyword || post.category,
            },
            {
              '@type': 'BreadcrumbList',
              itemListElement: [
                { '@type': 'ListItem', position: 1, name: 'Home', item: `${origin}/` },
                { '@type': 'ListItem', position: 2, name: 'Blogs', item: `${origin}/blogs` },
                { '@type': 'ListItem', position: 3, name: post.title, item: postCanonical },
              ],
            },
          ];

          if (faqs.length > 0) {
            graph.push({
              '@type': 'FAQPage',
              mainEntity: faqs.map((f) => ({
                '@type': 'Question',
                name: f.question,
                acceptedAnswer: { '@type': 'Answer', text: f.answer },
              })),
            });
          }

          const blogPostingLd = JSON.stringify({
            '@context': 'https://schema.org',
            '@graph': graph,
          }).replace(/</g, '\\u003c');

          renderedHtml = renderedHtml
            .replace(/<title>[\s\S]*?<\/title>/, `<title>${postTitle} | GLA Online University</title>`)
            .replace(/<meta name="description" content="[^"]*" \/>/, `<meta name="description" content="${postDesc}" />`)
            .replace(/<meta name="robots" content="[^"]*" \/>/, `<meta name="robots" content="${post.noIndex ? 'noindex, nofollow' : 'index, follow'}" />`)
            .replace(/<link rel="canonical" href="[^"]*" \/>/, `<link rel="canonical" href="${canonicalUrl}" />`)
            .replace(/<meta property="og:title" content="[^"]*" \/>/, `<meta property="og:title" content="${escapeHtml(post.ogTitle || post.seoTitle || post.title)}" />`)
            .replace(/<meta property="og:description" content="[^"]*" \/>/, `<meta property="og:description" content="${escapeHtml(post.ogDescription || post.seoDescription || post.excerpt)}" />`)
            .replace('<meta property="og:type" content="website" />', '<meta property="og:type" content="article" />')
            .replace(/<meta property="og:url" content="[^"]*" \/>/, `<meta property="og:url" content="${canonicalUrl}" />`)
            .replace(/<meta property="og:image" content="[^"]*" \/>/, `<meta property="og:image" content="${safeImg}" />`)
            .replace(/<meta name="twitter:title" content="[^"]*" \/>/, `<meta name="twitter:title" content="${escapeHtml(post.ogTitle || post.seoTitle || post.title)}" />`)
            .replace(/<meta name="twitter:description" content="[^"]*" \/>/, `<meta name="twitter:description" content="${escapeHtml(post.ogDescription || post.seoDescription || post.excerpt)}" />`)
            .replace(/<meta name="twitter:image" content="[^"]*" \/>/, `<meta name="twitter:image" content="${safeImg}" />`)
            .replace('</head>', `    <script type="application/ld+json">${blogPostingLd}</script>\n  </head>`);
          return res.type('html').send(renderedHtml);
        }
      }

      // Unknown route -> real HTTP 404 + noindex to avoid soft-404 indexing issues
      renderedHtml = renderedHtml
        .replace(/<meta name="robots" content="[^"]*" \/>/, '<meta name="robots" content="noindex, nofollow" />')
        .replace(/<title>[\s\S]*?<\/title>/, '<title>Page Not Found | GLA Online University</title>');
      return res.status(404).type('html').send(renderedHtml);
    });
  }

  // Global safe Express error handler (never expose internal stack traces)
  app.use((err: unknown, _req: Request, res: Response, next: NextFunction) => {
    if (res.headersSent) {
      return next(err);
    }
    const status = typeof (err as { status?: number })?.status === 'number' ? (err as { status: number }).status : 500;
    if (err instanceof SyntaxError && status === 400) {
      return res.status(400).json({ success: false, error: 'Malformed JSON request body.' });
    }
    if (status === 413) {
      return res.status(413).json({ success: false, error: 'Request payload exceeds maximum allowed size.' });
    }
    console.error('Unhandled server middleware error:', err instanceof Error ? err.message : 'Unknown error');
    return res.status(status >= 400 && status < 600 ? status : 500).json({
      success: false,
      error: 'Unexpected server error. Please try again shortly.',
    });
  });

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`GLA Online University Server running on http://0.0.0.0:${PORT} (mode: ${isProduction ? 'production' : 'development'})`);
    console.log(`SQLite database active at: ${DB_FILE}`);
    void ensureBlogsHydrated();
  });

  const handleShutdown = () => {
    checkpointDb();
    process.exit(0);
  };
  process.on('SIGINT', handleShutdown);
  process.on('SIGTERM', handleShutdown);
  process.on('unhandledRejection', (reason) => {
    console.warn('Non-fatal unhandled rejection:', reason instanceof Error ? reason.message : String(reason));
  });
}

startServer();
