# Security Summary

## Reviewed Files

Performed a full-stack security, performance, SEO, and deployment audit across `/server.ts`, `/index.html`, `/vite.config.ts`, `/package.json`, `/render.yaml`, `/.nvmrc`, `/.env.example`, `/scripts/monitor_health.mjs`, `/.github/workflows/daily-monitor.yml`, `/src/App.tsx`, `/src/components/common/GlaLogo.js`, `/src/components/home/Hero.js`, `/src/components/home/ProgramSection.js`, `/src/components/admin/AdminAuthGate.js`, `/src/pages/AdminPortalPage.js`, `/src/pages/ProgramDetailPage.js`, `/src/pages/BlogPostPage.js`, and `/src/components/layout/Footer.js`.

## Issues Resolved & Safeguards Verified

- **Unused Dependencies Removed & Vulnerability Reduction (`/package.json`)**:
  - Removed completely unused packages `@google/genai`, `motion`, and `autoprefixer` (0 imports anywhere in frontend or backend), eliminating the high-severity memory exhaustion advisory on `@google/genai -> ws` and slimming Render dependency installs.
- **Brotli & Gzip HTTP Compression (`/server.ts`)**:
  - Added built-in `node:zlib` Brotli (`br`, quality 4) and Gzip (`gzip`, level 6) streaming compression middleware with `Vary: Accept-Encoding` for HTML, JS, CSS, JSON, SVG, and XML payloads >= 1024 bytes while skipping binary images, video byte-range requests, and `HEAD` requests.
- **Origin / CSRF Mutation Protection & Production HTTPS Enforcement (`/server.ts`, `/.nvmrc`, `/render.yaml`)**:
  - Enforced origin hostname verification on all state-changing `POST`/`PUT`/`PATCH`/`DELETE` requests to `/api/*` when an `Origin` header is present, rejecting untrusted third-party cross-site browser mutations with HTTP `403`.
  - Added production `GET`/`HEAD` HTTP-to-HTTPS `301` redirect handling (`x-forwarded-proto` aware for multi-hop TLS proxies), excluding internal `/health` and `/api/health` probes and `localhost`.
  - Pinned Node `22.18.0` via `/.nvmrc` and `NODE_VERSION` in `/render.yaml` for reliable native `node:sqlite` support on Render.
- **Content Security Policy, Font Loading & Safe Global Error Handling (`/server.ts`, `/index.html`)**:
  - Removed the inline `onload` event handler on the Google Fonts stylesheet link in `/index.html` while keeping preconnect hints and `display=swap`.
  - Added `form-action 'self'` and conditional `upgrade-insecure-requests` (on HTTPS) to the `Content-Security-Policy` response header in `/server.ts`, and added a global Express error handler returning clean `400`/`413`/`500` JSON without stack traces.
- **Caching, Bundle Splitting & Core Web Vitals (`/vite.config.ts`, `/server.ts`, `/src/components/*`)**:
  - Added `build.manualChunks` (`react-vendor`, `icons-vendor`, `programs-data`) and ES2022 targeting in `/vite.config.ts`, cutting the main entry JS bundle from `612.91 kB` down to `146.23 kB` (`27.34 kB` gzip) with zero chunk size warnings.
  - Added short in-memory caching + `Cache-Control: public, max-age=300` on `/sitemap.xml` and `/rss.xml` (invalidated automatically on every CMS blog mutation), `public, max-age=30` on unauthenticated public `/api/blogs` and `/api/categories` GETs, while preserving `no-store, private` on `/api/leads` and `/api/admin/*`.
  - Added intrinsic `width` and `height` dimensions on `GlaLogo.js`, `Hero.js` slides, and `ProgramSection.js` course cards to minimize Cumulative Layout Shift (CLS).
- **Authentication, Access Control & Data Safety (Verified Existing & Maintained)**:
  - Confirmed admin JWT-style HMAC session tokens are kept strictly in React component state memory (`AdminPortalPage.js`), never `localStorage`, verified with `scrypt` + `crypto.timingSafeEqual` on the server.
  - Confirmed SQLite parameterized prepared statements, binary magic-byte upload checks (`detectImageMimeFromBuffer`), `sandbox` CSP on `/api/media/:id/file`, silent honeypot anti-spam fields, and spreadsheet formula-safe CSV exports remain intact.
- **Daily Automated Monitoring at 8:00 AM IST (`/scripts/monitor_health.mjs`, `/.github/workflows/daily-monitor.yml`)**:
  - Added a daily `02:30 UTC` (`8:00 AM IST`) GitHub Actions workflow and zero-dependency Node monitoring script checking homepage availability, latency/cold-starts, HTTP compression, security headers, unauthenticated `401` guards on admin routes, `/api/health`, `/api/blogs`, 12+ SSR/SEO routes, `robots.txt`, `sitemap.xml`, real `404` status, and TLS certificate validity/expiry.

## PoC Verification

- **Build & Typecheck**: Executed `vite build` (`compile_applet`) and `tsc --noEmit` (`lint_applet`) — both passed with zero errors and zero chunk size warnings.
- **Dependency Audit**: Re-ran `bun audit` after removing unused `@google/genai`, `motion`, and `autoprefixer`; verified high-severity `ws` advisory was eliminated (two upstream/build transitive advisories remain in `qs@6.16.0` via `express > body-parser` and `source-map-js@1.2.1` via Vite/Tailwind build tooling).
- **Compression, Origin Guard, Error Handling & Honeypot (`http://127.0.0.1:3000`)**:
  - `GET /` with `Accept-Encoding: br` returned `Content-Encoding: br`, `X-Content-Type-Options: nosniff`, `Content-Security-Policy` with `form-action 'self'`, and `Vary: Accept-Encoding, Origin`.
  - `GET /api/blogs` with `Accept-Encoding: gzip` returned `Content-Encoding: gzip` and `Cache-Control: public, max-age=30, stale-while-revalidate=60`.
  - Cross-origin `POST /api/leads` with `Origin: https://evil.example.com` was rejected with HTTP `403`.
  - Malformed JSON `POST /api/leads` returned clean HTTP `400` without leaking stack traces.
  - Honeypot `POST /api/leads` returned silent `200` without database persistence.
- **Production SSR, Auth Guards & Monitoring (`NODE_ENV=production`)**:
  - `node scripts/monitor_health.mjs --url http://127.0.0.1:3005` reported **10 PASS | 1 WARN (TLS skipped on HTTP localhost) | 0 FAIL**: homepage `200` in `49ms` (`br`), `/api/health` in `6ms`, `/api/blogs` in `20ms` (`7` posts), all `12` critical pages `200` with unique titles/descriptions, unauthenticated `/api/leads`, `/api/media`, `/api/admin/dashboard` rejected with `401`, `/unknown-probe` returned `404`, and `/sitemap.xml` returned `200` with `br` compression and `Cache-Control: public, max-age=300`.
