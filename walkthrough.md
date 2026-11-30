# Security Summary

## Reviewed Files

Performed a full-stack audit across the GLA Online University web application, Blog CMS, Lead Management pipeline, and production server configuration, including `/server.ts`, `/index.html`, `/package.json`, `/.env.example`, `/src/App.tsx`, `/src/components/home/Hero.js`, `/src/components/common/SearchModal.js`, `/src/components/common/BlogRichContent.js`, `/src/components/popup/AdmissionPopup.js`, `/src/pages/ProgramDetailPage.js`, `/src/pages/AdmissionAcademicCalendarPage.js`, `/src/pages/LegalPages.js`, `/src/components/admin/BlogAdminPanel.js`, `/src/components/admin/BlogEditorView.js`, and `/src/components/admin/AdminLeadsView.js`.

## Issues Resolved & Safeguards Verified

- **Dependency & Express 5 Security Upgrades (`/package.json`, `/server.ts`)**:
  - Upgraded `express` (`4.22.3` to `^5.3.0`), `vite` (`6.4.3` to `^6.4.6`), `@tailwindcss/vite` (`4.3.3` to `^4.3.5`), `tailwindcss` (`4.3.3` to `^4.3.5`), `react` / `react-dom` (`19.3.0` to `^19.3.1`), and `autoprefixer` (`^10.7.1`), eliminating 7 upstream dependency advisories (including critical proxy IP handling and Vite dev server issues) and deduplicating `vite` from runtime dependencies.
  - Updated the catch-all SSR handler in `/server.ts` for Express 5 compatibility (`app.use` middleware instead of wildcard route pattern).
- **Rate Limiter IP Validation & Trust Proxy (`/server.ts`)**:
  - Enabled `app.set('trust proxy', 1)` and updated `getClientIp()` to validate `req.ip` / socket addresses via Node's `net.isIP(...)` rather than trusting arbitrary client-supplied `X-Forwarded-For` headers.
- **Media Upload & Serving Binary Signature Hardening (`/server.ts`)**:
  - Added `detectImageMimeFromBuffer()` inspecting exact PNG, JPEG, GIF, and WEBP file header signatures in both `POST /api/media` (returning HTTP `400` on mismatches) and `GET /api/media/:id/file`.
  - Served stored media with `Content-Security-Policy: sandbox; default-src 'none'`, `Content-Disposition: inline; filename="media"`, and `X-Content-Type-Options: nosniff`.
- **HTTP Headers, CSP & Public Privacy (`/server.ts`, `/.env.example`)**:
  - Added a preview-compatible `Content-Security-Policy` header across web/API routes while keeping `frame-ancestors` unrestricted for embedded AI Studio previews.
  - Removed `targetEmail` from unauthenticated `/health`, `/api/health`, `/rss.xml`, and public `/api/leads` responses so internal notification addresses are never exposed publicly.
  - Replaced mandatory manual `SESSION_SECRET` setup with an automatic persistent HMAC-SHA256 signing key algorithm (`resolvePersistentSigningKey` in `/server.ts`, persisting a 48-byte CSPRNG seed in SQLite `admin_config` under `token_signing_secret`) so Owner sessions survive restarts with zero manual secrets required (`/.env.example` documents `SESSION_SECRET` as optional).
- **Owner-Only Forgot Password Recovery & Backup Keys (`/server.ts`, `/src/components/admin/AdminAuthGate.js`, `/src/components/admin/CategoriesAuthorsMediaViews.js`)**:
  - Added strict Primary Owner-only password recovery supporting both **Single-Use Personal Recovery Codes** (`GLA-XXXX-XXXX`, scrypt-hashed at rest, consumed atomically inside `BEGIN IMMEDIATE` transactions) and **Owner Email OTP** (6-digit `crypto.randomInt` OTP emailed exclusively to the registered Primary Owner address when SMTP is configured).
  - Non-owner emails, unauthenticated callers, and sub-admins are strictly rejected (`403`/`401`), and repeated invalid attempts trigger a 15-minute lockout (`isRecoveryLocked`).
- **Spam Honeypot, Non-Blocking Dispatch & CSV Injection Protection (`/server.ts`, `/src/components/admin/AdminLeadsView.js`)**:
  - Added silent honeypot field verification (`website` / `hp_field` / `company_url`) across `Hero.js`, `AdmissionPopup.js`, `ProgramDetailPage.js`, `App.tsx`, and `/server.ts` `handleLeadSubmission`.
  - Moved email notification dispatch off the synchronous lead submission response path so SQLite + Supabase writes return immediately, falling back to the FormSubmit relay only when SMTP is unconfigured or fails.
  - Tightened `csvEscape` to neutralize leading whitespace before spreadsheet formula triggers (`/^\s*[=+\-@\t\r]/`) and added `?provider=supabase` support on `GET /api/leads/export.csv`.
- **WYSIWYG Sanitization, Technical SEO, 404s, Accessibility & Code Splitting (`/server.ts`, `/index.html`, `/src/App.tsx`, `/src/pages/*`, `/src/components/*`)**:
  - Tightened `structuredTextToEditorHtml` in `/src/components/admin/BlogEditorView.js` to strip dangerous active elements, quoted/unquoted `on*=` attributes, `srcdoc=`, and unsafe URL schemes before loading stored HTML into `contentEditable`.
  - Added SSR route metadata (`SSR_ROUTE_META`), canonical alias normalization (`CANONICAL_SSR_ALIASES`), real HTTP `404` + `noindex, nofollow` responses for unknown routes in production SSR, dynamic `Course`/`BreadcrumbList`/`FAQPage` JSON-LD on `ProgramDetailPage`, single page `<h1>` on `Hero`, and `fetchPriority="high"` on above-the-fold hero images.
  - Split secondary and admin routes using `React.lazy` + `Suspense`, removed unused `Geist` font weights from `/index.html`, added long-lived immutable cache headers on `/assets`, replaced `alert()` in `AdmissionAcademicCalendarPage.js` with a Blob schedule download, and added `Escape` key dismissal + `role="dialog" aria-modal="true"` across modals.

## PoC Verification

- **Build & Typecheck**: Ran `vite build` (`compile_applet`) and `tsc --noEmit` (`lint_applet`); both completed with 0 errors and verified code-split chunks (`AdminPortalPage` separated from the main entry bundle).
- **Access Control & Validation (`http://localhost:3000`)**:
  - `GET /api/leads` unauthenticated returned `401`.
  - `GET /api/leads/export.csv` unauthenticated returned `401`.
  - `POST /api/media` unauthenticated returned `401`.
  - `GET /api/health` returned `200` with security headers (`X-Content-Type-Options: nosniff`, `Content-Security-Policy`, `Cache-Control: no-store...`) and no exposed `targetEmail`.
  - `POST /api/leads` with honeypot populated returned `{ "success": true }` silently without writing to storage.
  - `GET /api/admin/recovery-codes/status` and `POST /api/admin/recovery-codes/generate` unauthenticated returned `401`.
  - `POST /api/admin/forgot-password/request` and `POST /api/admin/forgot-password/reset` for any non-owner ID returned `403`.
  - Verified `token_signing_secret` is automatically generated and persisted in SQLite `data/gla_leads.db` without manual `SESSION_SECRET`.
- **Production SSR Routing & 404 Status (`NODE_ENV=production`)**:
  - `GET /program/online-mba` returned HTTP `200` with `<title>Online MBA Program | GLA Online University</title>` and canonical `/program/online-mba`.
  - `GET /program/online-bcom` normalized its canonical tag to `/program/online-bcom-hons`.
  - `GET /unknown-route-check` returned real HTTP `404` with `<meta name="robots" content="noindex, nofollow" />`.
  - `GET /api/unknown-endpoint` returned HTTP `404` JSON.
  - `GET /admin` returned `X-Robots-Tag: noindex, nofollow`.
- **Static Safety & Asset Check**:
  - Verified zero occurrences of `alert(`, `window.open`, or `dangerouslySetInnerHTML` across `src/`.
  - Verified all referenced local image paths under `src/` and `index.html` resolve cleanly inside `public/`.
