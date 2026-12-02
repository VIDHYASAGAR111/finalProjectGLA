// Shared On-Page SEO, Technical SEO, H2/H3/H4 Table of Contents, and Safe Rich-Text helpers

export function slugifyText(input = '') {
  return String(input)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 110);
}

export function isSafeBlogUrl(rawUrl = '') {
  const val = String(rawUrl || '').trim();
  if (!val) return false;
  if (val.startsWith('/') && !val.startsWith('//')) return true;
  try {
    const parsed = new URL(val);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function normalizeBlogLinkUrl(rawUrl = '') {
  let val = String(rawUrl || '').trim();
  if (!val) return '';
  if (val.startsWith('/') && !val.startsWith('//')) return val;
  if (!/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(val) && /^[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}(?:[/?#].*)?$/.test(val)) {
    val = `https://${val}`;
  }
  return isSafeBlogUrl(val) ? val : '';
}

export function estimateReadTime(content = '') {
  const words = String(content)
    .replace(/[#*_`[\]()>-]/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
  const mins = Math.max(1, Math.ceil(words / 180));
  return `${mins} min read`;
}

export function countWords(text = '') {
  return String(text)
    .replace(/[#*_`[\]()>-]/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
}

export function extractContentHeadings(content = '') {
  const cleanHeadingText = (raw) =>
    String(raw || '')
      .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
      .replace(/[*_`]/g, '')
      .trim();

  const lines = String(content || '').split(/\r?\n/);
  const headings = [];
  for (const line of lines) {
    const trimmed = line.trim();
    const h1 = trimmed.match(/^#\s+(.+)$/);
    const h2 = trimmed.match(/^##\s+(.+)$/);
    const h3 = trimmed.match(/^###\s+(.+)$/);
    const h4 = trimmed.match(/^####\s+(.+)$/);
    if (h1) {
      const text = cleanHeadingText(h1[1]);
      headings.push({ level: 1, text, id: slugifyText(text) || `h1-${headings.length}` });
    } else if (h2) {
      const text = cleanHeadingText(h2[1]);
      headings.push({ level: 2, text, id: slugifyText(text) || `sec-${headings.length}` });
    } else if (h3) {
      const text = cleanHeadingText(h3[1]);
      headings.push({ level: 3, text, id: slugifyText(text) || `sub-${headings.length}` });
    } else if (h4) {
      const text = cleanHeadingText(h4[1]);
      headings.push({ level: 4, text, id: slugifyText(text) || `sub4-${headings.length}` });
    }
  }
  return headings;
}

export function inferCourseFromBlog(post = {}) {
  const haystack = `${post.title || ''} ${post.focusKeyword || ''} ${post.keywords || ''} ${post.slug || ''}`.toLowerCase();
  if (haystack.includes('mba')) return 'Master of Business Administration (MBA)';
  if (haystack.includes('mca')) return 'Master of Computer Applications (MCA)';
  if (haystack.includes('bba')) return 'Bachelor of Business Administration (BBA)';
  if (haystack.includes('bca')) return 'Bachelor of Computer Applications (BCA)';
  if (haystack.includes('b.com') || haystack.includes('bcom')) return 'Bachelor of Commerce (Hons.) [B.Com]';
  return 'Master of Business Administration (MBA)';
}

export function analyzeOnPageSeo(post = {}) {
  const title = String(post.seoTitle || post.title || '').trim();
  const desc = String(post.seoDescription || post.excerpt || '').trim();
  const slug = String(post.slug || '').trim().toLowerCase();
  const focus = String(post.focusKeyword || '').trim().toLowerCase();
  const content = String(post.content || '');
  const words = countWords(content);
  const headings = extractContentHeadings(content);
  const hasLinks = /\[[^\]]+\]\((https?:\/\/|\/)[^)]+\)/i.test(content);
  const hasImageAlt = Boolean(String(post.image || '').trim()) && Boolean(String(post.imageAlt || '').trim());
  const faqsCount = Array.isArray(post.faqs) ? post.faqs.filter((f) => f?.question && f?.answer).length : 0;

  const checks = [
    {
      id: 'seo-title',
      label: 'Meta Title length (35-65 chars)',
      passed: title.length >= 35 && title.length <= 68,
      detail: `${title.length} chars`,
    },
    {
      id: 'meta-desc',
      label: 'Meta Description (110-165 chars)',
      passed: desc.length >= 110 && desc.length <= 165,
      detail: `${desc.length} chars`,
    },
    {
      id: 'focus-title',
      label: 'Focus Keyword in Title',
      passed: Boolean(focus) && title.toLowerCase().includes(focus),
      detail: focus ? `"${focus}"` : 'Set focus keyword',
    },
    {
      id: 'focus-desc',
      label: 'Focus Keyword in Meta Description',
      passed: Boolean(focus) && desc.toLowerCase().includes(focus),
      detail: focus ? 'Checked' : 'Not set',
    },
    {
      id: 'focus-slug',
      label: 'Focus Keyword in URL Slug',
      passed: Boolean(focus) && slug.includes(slugifyText(focus)),
      detail: slug ? `/blogs/${slug}` : 'Missing slug',
    },
    {
      id: 'headings',
      label: 'Structured Headings (H2 / H3 / H4)',
      passed: headings.length >= 2,
      detail: `${headings.length} headings`,
    },
    {
      id: 'word-count',
      label: 'Content depth (200+ words)',
      passed: words >= 200,
      detail: `${words} words`,
    },
    {
      id: 'image-alt',
      label: 'Featured Image + Alt Text',
      passed: hasImageAlt,
      detail: hasImageAlt ? 'Optimized' : 'Add image alt text',
    },
    {
      id: 'links',
      label: 'Internal / External Links in Body',
      passed: hasLinks,
      detail: hasLinks ? 'Links present' : 'Add [Anchor](/program/online-mba)',
    },
    {
      id: 'faqs',
      label: 'FAQ Structured Data Block',
      passed: faqsCount >= 1,
      detail: `${faqsCount} FAQs`,
    },
  ];

  const passedCount = checks.filter((c) => c.passed).length;
  const score = Math.round((passedCount / checks.length) * 100);
  return { score, checks, words, headings };
}
