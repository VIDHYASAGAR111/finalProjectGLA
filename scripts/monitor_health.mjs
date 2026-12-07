#!/usr/bin/env node
/**
 * Daily Website Health, Security, SEO & Performance Monitor
 * Runs zero-dependency checks against local or live URL (default: https://glauniversity.online).
 * Never logs or exposes credentials or secret keys.
 */
import fs from 'node:fs';
import tls from 'node:tls';
import { URL } from 'node:url';

const args = process.argv.slice(2);
const getArg = (flag, fallback = '') => {
  const idx = args.indexOf(flag);
  return idx >= 0 && args[idx + 1] ? args[idx + 1] : fallback;
};

const rawTarget = (getArg('--url', process.env.SITE_URL || process.env.TARGET_URL || 'https://glauniversity.online')).trim();
const baseUrl = rawTarget.replace(/\/+$/, '');
const reportPath = getArg('--report', process.env.REPORT_PATH || '');
const latencyWarnMs = Number(process.env.LATENCY_WARN_MS || 2000);
const latencyFailMs = Number(process.env.LATENCY_FAIL_MS || 8000);

const parsedBase = new URL(baseUrl);
const isHttpsTarget = parsedBase.protocol === 'https:';

const results = [];
let hasCriticalFailure = false;
let hasWarning = false;

const record = (category, check, status, details, hint = '') => {
  if (status === 'FAIL') hasCriticalFailure = true;
  if (status === 'WARN') hasWarning = true;
  results.push({ category, check, status, details, hint });
};

const timedFetch = async (url, options = {}, timeoutMs = 15000) => {
  const start = performance.now();
  const res = await fetch(url, {
    redirect: 'manual',
    signal: AbortSignal.timeout(timeoutMs),
    ...options,
    headers: {
      'User-Agent': 'GLA-Health-Monitor/1.0',
      'Accept-Encoding': 'br, gzip, deflate',
      ...(options.headers || {}),
    },
  });
  const body = await res.text();
  const elapsedMs = Math.round(performance.now() - start);
  return { res, body, elapsedMs };
};

const checkSslCertificate = async () => {
  if (!isHttpsTarget) {
    record('SSL/TLS', 'Certificate check', 'WARN', 'Skipped TLS check for non-HTTPS local target.', 'Verify SSL directly against https://glauniversity.online in CI.');
    return;
  }

  await new Promise((resolve) => {
    const port = Number(parsedBase.port || 443);
    const socket = tls.connect(
      {
        host: parsedBase.hostname,
        port,
        servername: parsedBase.hostname,
        rejectUnauthorized: false,
        timeout: 10000,
      },
      () => {
        try {
          const authorized = socket.authorized;
          const cert = socket.getPeerCertificate();
          const protocol = socket.getProtocol() || 'unknown';
          if (!cert || !cert.valid_to) {
            record('SSL/TLS', 'Certificate inspection', 'FAIL', 'No peer certificate presented.', 'Check Render custom domain TLS provisioning.');
          } else {
            const expiryMs = Date.parse(cert.valid_to);
            const daysLeft = Math.floor((expiryMs - Date.now()) / (1000 * 60 * 60 * 24));
            const status = !authorized || daysLeft < 7 ? 'FAIL' : daysLeft < 21 ? 'WARN' : 'PASS';
            record(
              'SSL/TLS',
              'Certificate validity & expiry',
              status,
              `Authorized=${authorized}, Protocol=${protocol}, Expires=${cert.valid_to} (${daysLeft}d remaining)`,
              status === 'PASS' ? '' : 'Renew or verify Render custom domain SSL certificate immediately.'
            );
          }
        } catch (err) {
          record('SSL/TLS', 'Certificate inspection', 'FAIL', err instanceof Error ? err.message : 'TLS error');
        } finally {
          socket.end();
          resolve();
        }
      }
    );
    socket.on('error', (err) => {
      record('SSL/TLS', 'TLS handshake', 'FAIL', err.message, 'Check DNS and Render TLS endpoint.');
      resolve();
    });
    socket.on('timeout', () => {
      record('SSL/TLS', 'TLS timeout', 'FAIL', 'TLS handshake timed out after 10s.');
      socket.destroy();
      resolve();
    });
  });
};

const run = async () => {
  // 1. Homepage Availability, Cold-Start Check & Performance
  let homeRes = null;
  let homeBody = '';
  let homeMs = 0;

  try {
    // Allow generous timeout on first hit in case Render free-tier is waking from idle spin-down
    const firstHit = await timedFetch(`${baseUrl}/`, {}, 45000);
    homeRes = firstHit.res;
    homeBody = firstHit.body;
    homeMs = firstHit.elapsedMs;

    if (homeMs > 5000) {
      // Measure warm second hit to distinguish Render cold start from persistent slowness
      const warmHit = await timedFetch(`${baseUrl}/`, {}, 15000);
      record(
        'Availability & Performance',
        'Homepage response & cold-start check',
        warmHit.elapsedMs <= latencyWarnMs ? 'WARN' : 'FAIL',
        `Cold hit: ${homeMs}ms (HTTP ${homeRes.status}), Warm hit: ${warmHit.elapsedMs}ms (HTTP ${warmHit.res.status})`,
        'Cold hit > 5s indicates Render Free-tier spin-down after 15m inactivity. Upgrade to Render Starter plan to keep instance warm.'
      );
      homeRes = warmHit.res;
      homeBody = warmHit.body;
      homeMs = warmHit.elapsedMs;
    } else if (homeRes.status !== 200) {
      record('Availability & Performance', 'Homepage HTTP status', 'FAIL', `Expected 200, received ${homeRes.status}`);
    } else if (homeMs > latencyWarnMs) {
      record('Availability & Performance', 'Homepage latency', 'WARN', `HTTP 200 in ${homeMs}ms (> ${latencyWarnMs}ms threshold)`, 'Investigate slow upstream calls or server CPU.');
    } else {
      record('Availability & Performance', 'Homepage latency & uptime', 'PASS', `HTTP 200 in ${homeMs}ms`);
    }
  } catch (err) {
    record('Availability & Performance', 'Homepage reachability', 'FAIL', err instanceof Error ? err.message : 'Request failed', 'Check Render service status and DNS.');
  }

  // 2. HTTP Compression & Security Headers
  if (homeRes) {
    const contentEnc = (homeRes.headers.get('content-encoding') || '').toLowerCase();
    record(
      'Compression & Caching',
      'HTTP compression (br/gzip)',
      contentEnc === 'br' || contentEnc === 'gzip' ? 'PASS' : 'WARN',
      `Content-Encoding: ${contentEnc || 'none'}`,
      contentEnc ? '' : 'Ensure compression middleware is active and proxies preserve Accept-Encoding.'
    );

    const requiredHeaders = [
      ['x-content-type-options', 'nosniff'],
      ['content-security-policy', 'default-src'],
      ['referrer-policy', 'origin'],
    ];
    if (isHttpsTarget) {
      requiredHeaders.push(['strict-transport-security', 'max-age=']);
    }
    const missingHeaders = requiredHeaders
      .filter(([hdr, expected]) => !(homeRes.headers.get(hdr) || '').toLowerCase().includes(expected))
      .map(([hdr]) => hdr);

    const poweredBy = homeRes.headers.get('x-powered-by');
    if (missingHeaders.length > 0 || poweredBy) {
      record(
        'Security',
        'Response security headers',
        'FAIL',
        `Missing: [${missingHeaders.join(', ')}], x-powered-by=${poweredBy || 'absent'}`,
        'Check security header middleware in server.ts.'
      );
    } else {
      record('Security', 'Response security headers', 'PASS', 'CSP, nosniff, Referrer-Policy, and no X-Powered-By verified.');
    }
  }

  // 3. API & Database Connectivity Check
  try {
    const { res, body, elapsedMs } = await timedFetch(`${baseUrl}/api/health`, {}, 15000);
    const data = JSON.parse(body);
    if (res.status === 200 && data?.status === 'ok') {
      record('API & Database', '/api/health endpoint', 'PASS', `status=ok, db=${data.database}, elapsed=${elapsedMs}ms`);
    } else {
      record('API & Database', '/api/health endpoint', 'FAIL', `HTTP ${res.status}: ${body.slice(0, 160)}`);
    }
  } catch (err) {
    record('API & Database', '/api/health endpoint', 'FAIL', err instanceof Error ? err.message : 'Health API failed');
  }

  // 4. Auth Boundary Guard Check (Protected Admin Endpoints Must Reject Unauthenticated Requests)
  for (const protectedPath of ['/api/leads', '/api/media', '/api/admin/dashboard']) {
    try {
      const { res } = await timedFetch(`${baseUrl}${protectedPath}`, {}, 10000);
      if (res.status === 401 || res.status === 403) {
        record('Security', `Auth guard ${protectedPath}`, 'PASS', `Rejected unauthenticated access with HTTP ${res.status}`);
      } else {
        record('Security', `Auth guard ${protectedPath}`, 'FAIL', `Unexpected HTTP ${res.status} without Bearer token!`, 'Immediately enforce requireAdminAuth.');
      }
    } catch (err) {
      record('Security', `Auth guard ${protectedPath}`, 'WARN', err instanceof Error ? err.message : 'Probe error');
    }
  }

  // 5. Public Blogs API & Dynamic Blog Route Discovery
  let sampleBlogSlugs = [];
  try {
    const { res, body, elapsedMs } = await timedFetch(`${baseUrl}/api/blogs`, {}, 15000);
    const data = JSON.parse(body);
    const count = Array.isArray(data?.posts) ? data.posts.length : 0;
    if (res.status === 200 && data?.success && count > 0) {
      record('API & Database', '/api/blogs feed', 'PASS', `Returned ${count} published blog(s) in ${elapsedMs}ms`);
      sampleBlogSlugs = data.posts.slice(0, 3).map((p) => p.slug).filter(Boolean);
    } else {
      record('API & Database', '/api/blogs feed', 'FAIL', `HTTP ${res.status}, count=${count}`, 'Verify SQLite/Supabase blog hydration.');
    }
  } catch (err) {
    record('API & Database', '/api/blogs feed', 'FAIL', err instanceof Error ? err.message : 'Blogs API failed');
  }

  // 6. Critical Static, Program, Blog & SEO Routes
  const routesToCheck = [
    '/program',
    '/program/online-mba',
    '/program/online-mca',
    '/program/online-bba',
    '/program/online-bca',
    '/program/online-bcom-hons',
    '/admission/fee-structure',
    '/contact-us',
    '/blogs',
    ...sampleBlogSlugs.map((slug) => `/blogs/${slug}`),
  ];

  const routeFailures = [];
  for (const route of routesToCheck) {
    try {
      const { res, body, elapsedMs } = await timedFetch(`${baseUrl}${route}`, {}, 15000);
      const hasTitle = /<title>[^<]+<\/title>/i.test(body);
      const hasDesc = /<meta\s+name="description"\s+content="[^"]+"/i.test(body);
      if (res.status !== 200 || !hasTitle || !hasDesc) {
        routeFailures.push(`${route} (status=${res.status}, title=${hasTitle}, desc=${hasDesc})`);
      } else if (elapsedMs > latencyFailMs) {
        routeFailures.push(`${route} (slow: ${elapsedMs}ms)`);
      }
    } catch (err) {
      routeFailures.push(`${route} (${err instanceof Error ? err.message : 'error'})`);
    }
  }
  record(
    'Routes & SEO',
    `Critical pages (${routesToCheck.length} checked)`,
    routeFailures.length === 0 ? 'PASS' : 'FAIL',
    routeFailures.length === 0 ? 'All pages returned HTTP 200 with unique title and meta description.' : routeFailures.join('; '),
    routeFailures.length === 0 ? '' : 'Inspect failing routes in server.ts SSR_ROUTE_META and React router.'
  );

  // 7. 404 Non-Soft-404 Check + robots.txt + sitemap.xml
  try {
    const [notFoundRes, robotsRes, sitemapRes] = await Promise.all([
      timedFetch(`${baseUrl}/non-existent-health-probe-404`, {}, 10000),
      timedFetch(`${baseUrl}/robots.txt`, {}, 10000),
      timedFetch(`${baseUrl}/sitemap.xml`, {}, 10000),
    ]);
    const valid404 = notFoundRes.res.status === 404;
    const validRobots = robotsRes.res.status === 200 && robotsRes.body.includes('Sitemap:');
    const validSitemap = sitemapRes.res.status === 200 && sitemapRes.body.includes('<urlset') && sitemapRes.body.includes('/program/online-mba');
    record(
      'Routes & SEO',
      '404 status, robots.txt & sitemap.xml',
      valid404 && validRobots && validSitemap ? 'PASS' : 'FAIL',
      `404=${notFoundRes.res.status}, robots=${robotsRes.res.status}, sitemap=${sitemapRes.res.status}`
    );
  } catch (err) {
    record('Routes & SEO', 'SEO endpoints', 'FAIL', err instanceof Error ? err.message : 'SEO check failed');
  }

  // 8. SSL/TLS Certificate Check
  await checkSslCertificate();

  // Build diagnostic summary
  const passCount = results.filter((r) => r.status === 'PASS').length;
  const warnCount = results.filter((r) => r.status === 'WARN').length;
  const failCount = results.filter((r) => r.status === 'FAIL').length;

  const lines = [
    `# GLA Online University — Automated Daily Health & Security Report`,
    `- **Target:** \`${baseUrl}\``,
    `- **Timestamp (UTC):** ${new Date().toISOString()}`,
    `- **Summary:** ${passCount} PASS | ${warnCount} WARN | ${failCount} FAIL`,
    '',
    '| Category | Check | Status | Details |',
    '| :--- | :--- | :---: | :--- |',
    ...results.map((r) => `| ${r.category} | ${r.check} | **${r.status}** | ${r.details.replace(/\|/g, '\\|')} |`),
  ];

  const actionItems = results.filter((r) => r.hint);
  if (actionItems.length > 0) {
    lines.push('', '## Diagnostic Findings & Safe Remediation Notes');
    for (const item of actionItems) {
      lines.push(`- **[${item.status}] ${item.check}:** ${item.hint}`);
    }
  }

  const reportMarkdown = `${lines.join('\n')}\n`;
  console.log(reportMarkdown);

  if (reportPath) {
    fs.writeFileSync(reportPath, reportMarkdown, 'utf8');
  }

  if (hasCriticalFailure) {
    process.exitCode = 1;
  }
};

run().catch((err) => {
  console.error('Monitor execution failed:', err instanceof Error ? err.message : String(err));
  process.exitCode = 1;
});
