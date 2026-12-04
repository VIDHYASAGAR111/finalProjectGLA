import React, { useEffect, useState, useMemo } from 'react';
import {
  extractContentHeadings,
  inferCourseFromBlog,
  slugifyText,
} from '../lib/blogSeo.js';
import { BlogRichContent, FaqAccordion } from '../components/common/BlogRichContent.js';
import { GlobalEnquiryForm, GlobalEnquiryModal } from '../components/common/GlobalEnquiryForm.js';
import {
  Calendar,
  User,
  Clock,
  ArrowLeft,
  ArrowRight,
  Share2,
  Copy,
  Check,
  Tag,
  ListTree,
  FileWarning,
} from 'lucide-react';

export default function BlogPostPage({ slug, onNavigate }) {
  const [post, setPost] = useState(null);
  const [allPosts, setAllPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const [applyModalOpen, setApplyModalOpen] = useState(false);
  const [modalCourseOverride, setModalCourseOverride] = useState('');

  useEffect(() => {
    let active = true;
    const cleanSlug = String(slug || '').trim();
    setLoading(true);
    setNotFound(false);

    if (!cleanSlug) {
      setNotFound(true);
      setLoading(false);
      return;
    }

    fetch(`/api/blogs/${encodeURIComponent(cleanSlug)}`, {
      cache: 'no-store',
      headers: { Accept: 'application/json' },
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active) return;
        if (data?.success && data.post && data.post.status === 'published') {
          setPost(data.post);
          setNotFound(false);
        } else {
          setPost(null);
          setNotFound(true);
        }
      })
      .catch(() => {
        if (active) {
          setPost(null);
          setNotFound(true);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    fetch('/api/blogs', { cache: 'no-store', headers: { Accept: 'application/json' } })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data?.success && Array.isArray(data.posts)) {
          setAllPosts(data.posts);
        }
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [slug]);

  const headings = useMemo(() => extractContentHeadings(post?.content || ''), [post?.content]);
  const keywordTags = useMemo(() => {
    if (Array.isArray(post?.tags) && post.tags.length > 0) return post.tags;
    return String(post?.keywords || '')
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);
  }, [post?.tags, post?.keywords]);

  const relatedPosts = useMemo(
    () => allPosts.filter((p) => p.slug !== post?.slug).slice(0, 3),
    [allPosts, post?.slug]
  );

  const defaultCourse = useMemo(
    () => post?.ctaCourse || inferCourseFromBlog(post || {}),
    [post]
  );

  // Dynamic On-Page & Technical SEO + BlogPosting, BreadcrumbList & FAQPage Schema.org JSON-LD
  useEffect(() => {
    if (!post) return;
    try {
      const origin = window.location.origin || '';
      const targetSlug = post.slug || post.id;
      const canonical = post.canonicalUrl
        ? post.canonicalUrl.startsWith('http')
          ? post.canonicalUrl
          : `${origin}${post.canonicalUrl}`
        : `${origin}/blogs/${targetSlug}`;
      const imgRaw = post.ogImage || post.image || '/gla_banner_1.webp';
      const imageAbs = imgRaw.startsWith('http') ? imgRaw : `${origin}${imgRaw}`;
      const seoTitle = post.seoTitle || post.title;
      const seoDesc = post.seoDescription || post.excerpt;

      document.title = `${seoTitle} | GLA Online University`;

      const setOrCreateMeta = (attrName, attrVal, content) => {
        let el = document.querySelector(`meta[${attrName}="${attrVal}"]`);
        if (!el) {
          el = document.createElement('meta');
          el.setAttribute(attrName, attrVal);
          document.head.appendChild(el);
        }
        el.setAttribute('content', content);
      };

      setOrCreateMeta('name', 'description', seoDesc);
      if (post.keywords) setOrCreateMeta('name', 'keywords', post.keywords);
      setOrCreateMeta('name', 'robots', post.noIndex ? 'noindex, nofollow' : 'index, follow');
      setOrCreateMeta('property', 'og:type', 'article');
      setOrCreateMeta('property', 'og:title', post.ogTitle || seoTitle);
      setOrCreateMeta('property', 'og:description', post.ogDescription || seoDesc);
      setOrCreateMeta('property', 'og:url', canonical);
      setOrCreateMeta('property', 'og:image', imageAbs);
      setOrCreateMeta('name', 'twitter:title', post.ogTitle || seoTitle);
      setOrCreateMeta('name', 'twitter:description', post.ogDescription || seoDesc);
      setOrCreateMeta('name', 'twitter:image', imageAbs);

      const canonicalEl = document.querySelector('link[rel="canonical"]');
      if (canonicalEl) canonicalEl.setAttribute('href', canonical);

      let ldScript = document.getElementById('blog-posting-jsonld');
      if (!ldScript) {
        ldScript = document.createElement('script');
        ldScript.setAttribute('type', 'application/ld+json');
        ldScript.setAttribute('id', 'blog-posting-jsonld');
        document.head.appendChild(ldScript);
      }

      const graph = [
        {
          '@type': 'BlogPosting',
          headline: seoTitle,
          description: seoDesc,
          image: imageAbs,
          author: { '@type': 'Person', name: post.author || 'GLA Online Editorial' },
          publisher: {
            '@type': 'EducationalOrganization',
            name: 'GLA Online University',
            logo: { '@type': 'ImageObject', url: `${origin}/gla-crest-logo.png` },
          },
          datePublished: post.publishedAt || post.createdAt || post.date,
          dateModified: post.updatedAt || post.createdAt || post.date,
          mainEntityOfPage: { '@type': 'WebPage', '@id': canonical },
          keywords: post.keywords || post.focusKeyword || post.category,
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${origin}/` },
            { '@type': 'ListItem', position: 2, name: 'Blogs', item: `${origin}/blogs` },
            {
              '@type': 'ListItem',
              position: 3,
              name: post.category,
              item: `${origin}/blogs/category/${post.categorySlug || slugifyText(post.category || 'guide')}`,
            },
            { '@type': 'ListItem', position: 4, name: post.title, item: canonical },
          ],
        },
      ];

      if (Array.isArray(post.faqs) && post.faqs.length > 0) {
        graph.push({
          '@type': 'FAQPage',
          mainEntity: post.faqs
            .filter((f) => f?.question && f?.answer)
            .map((f) => ({
              '@type': 'Question',
              name: f.question,
              acceptedAnswer: { '@type': 'Answer', text: f.answer },
            })),
        });
      }

      ldScript.textContent = JSON.stringify({ '@context': 'https://schema.org', '@graph': graph });
    } catch {
      // Ignore DOM sync errors
    }

    return () => {
      const ldScript = document.getElementById('blog-posting-jsonld');
      if (ldScript && ldScript.parentNode) {
        ldScript.parentNode.removeChild(ldScript);
      }
    };
  }, [post]);

  if (loading) {
    return (
      <div className="py-16 max-w-4xl mx-auto px-4 space-y-5 min-h-screen">
        <div className="h-8 w-3/4 bg-gray-100 animate-pulse rounded-lg" />
        <div className="h-72 bg-gray-100 animate-pulse rounded-2xl" />
        <div className="h-40 bg-gray-100 animate-pulse rounded-xl" />
      </div>
    );
  }

  if (notFound || !post) {
    return (
      <div className="py-20 px-4 min-h-[70vh] flex items-center justify-center bg-white">
        <div className="max-w-md text-center space-y-4 bg-slate-50 border border-slate-200 rounded-2xl p-8">
          <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center mx-auto">
            <FileWarning className="w-6 h-6" />
          </div>
          <h1 className="text-xl font-extrabold text-gray-900">Article Not Found or Unpublished</h1>
          <p className="text-xs sm:text-sm text-gray-600">
            This article is either a draft/scheduled post or the URL does not exist. Explore our published guides below.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('/blogs')}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#024b30] hover:bg-[#013824] text-white text-xs sm:text-sm font-bold rounded-xl cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Explore All Articles</span>
          </button>
        </div>
      </div>
    );
  }

  const currentUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/blogs/${post.slug}`
      : '';

  const handleCopyShareUrl = async () => {
    try {
      await navigator.clipboard.writeText(currentUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    } catch {
      // Clipboard unavailable
    }
  };

  const openBlogCtaModal = (courseOverride) => {
    setModalCourseOverride(courseOverride || defaultCourse);
    setApplyModalOpen(true);
  };

  return (
    <div className="py-10 sm:py-14 bg-white min-h-screen">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb + Back Link */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <nav aria-label="Breadcrumb" className="text-xs text-gray-500 flex flex-wrap items-center gap-1.5">
            <button type="button" onClick={() => onNavigate('/')} className="hover:text-[#024b30] cursor-pointer">
              Home
            </button>
            <span>/</span>
            <button type="button" onClick={() => onNavigate('/blogs')} className="hover:text-[#024b30] cursor-pointer">
              Blogs
            </button>
            <span>/</span>
            <button
              type="button"
              onClick={() => onNavigate(`/blogs/category/${post.categorySlug || slugifyText(post.category)}`)}
              className="text-[#024b30] font-semibold hover:underline cursor-pointer truncate max-w-[200px]"
            >
              {post.category}
            </button>
          </nav>

          <button
            type="button"
            onClick={() => onNavigate('/blogs')}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#024b30] hover:text-emerald-800 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to All Articles</span>
          </button>
        </div>

        {/* Post Header */}
        <header className="space-y-4 mb-7">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="bg-emerald-100 text-[#024b30] text-xs font-bold px-3 py-1 rounded-md uppercase">
              {post.category}
            </span>
            <span className="text-xs text-gray-500 flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" />
              {post.readTime}
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold font-heading text-gray-900 leading-tight">
            {post.title}
          </h1>

          <div className="flex flex-wrap items-center justify-between gap-4 text-xs text-gray-500 pt-3 border-t border-gray-100">
            <div className="flex flex-wrap items-center gap-4">
              <span className="flex items-center gap-1 font-semibold text-gray-800">
                <User className="w-3.5 h-3.5 text-[#024b30]" />
                {post.author || 'GLA Online Editorial'}
              </span>
              <span className="flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-[#024b30]" />
                {post.date}
              </span>
            </div>

            {/* Social Share Quick Bar */}
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-semibold text-gray-500 flex items-center gap-1">
                <Share2 className="w-3.5 h-3.5" /> Share:
              </span>
              <a
                href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(currentUrl)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded text-[11px] font-bold"
              >
                LinkedIn
              </a>
              <a
                href={`https://twitter.com/intent/tweet?url=${encodeURIComponent(currentUrl)}&text=${encodeURIComponent(post.title)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded text-[11px] font-bold"
              >
                X
              </a>
              <button
                type="button"
                onClick={handleCopyShareUrl}
                className="inline-flex items-center gap-1 px-2.5 py-1 bg-emerald-50 hover:bg-emerald-100 text-[#024b30] rounded text-[11px] font-bold cursor-pointer"
              >
                {copiedLink ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                <span>{copiedLink ? 'Copied' : 'Copy Link'}</span>
              </button>
            </div>
          </div>
        </header>

        {/* Hero Image */}
        <div className="rounded-2xl overflow-hidden shadow-md mb-8 border border-gray-200 bg-gray-50 flex items-center justify-center">
          <img
            src={post.image || post.ogImage || '/gla_banner_1.webp'}
            alt={post.imageAlt || post.title}
            title={post.imageTitle || post.title}
            onError={(e) => {
              const imgEl = e.currentTarget;
              if (imgEl.dataset.fbStep === '2') return;
              const ogSrc = post.ogImage && post.ogImage !== imgEl.src ? post.ogImage : '';
              if (!imgEl.dataset.fbStep && ogSrc && !/^\/api\/media\//.test(ogSrc)) {
                imgEl.dataset.fbStep = '1';
                imgEl.src = ogSrc;
              } else {
                imgEl.dataset.fbStep = '2';
                imgEl.src = '/gla_banner_1.webp';
              }
            }}
            className="w-full h-auto max-h-[440px] object-cover block"
          />
        </div>

        {/* Auto-Generated Table of Contents (H2/H3/H4) */}
        {headings.length >= 2 && (
          <nav
            aria-label="Table of Contents"
            className="mb-8 p-4 sm:p-5 bg-emerald-50/70 rounded-xl border border-emerald-200/80"
          >
            <div className="flex items-center gap-2 text-xs font-extrabold text-[#024b30] uppercase tracking-wider mb-2.5">
              <ListTree className="w-4 h-4" />
              <span>Table of Contents</span>
            </div>
            <ul className="space-y-1.5 text-xs sm:text-sm">
              {headings.map((h, i) => (
                <li
                  key={i}
                  className={
                    h.level === 4 ? 'pl-8 text-xs' : h.level === 3 ? 'pl-4' : 'font-semibold'
                  }
                >
                  <a href={`#${h.id}`} className="text-gray-700 hover:text-[#024b30] hover:underline">
                    {h.text}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        )}

        {/* Excerpt + Safe Rich Content Body (H2/H3/H4, Tables, Blockquotes, CTAs, Inline Lead Forms) */}
        <article className="max-w-none">
          {post.excerpt && (
            <p className="text-base sm:text-lg font-medium text-gray-900 bg-slate-50 border-l-4 border-[#f5b318] p-4 rounded-r-xl mb-6 leading-relaxed">
              {post.excerpt}
            </p>
          )}
          <BlogRichContent
            content={post.content}
            onNavigate={onNavigate}
            onOpenApplyModal={openBlogCtaModal}
            defaultCourse={defaultCourse}
            ctaTitle={post.ctaTitle || 'Admissions Open for 2026-27 Batch'}
            ctaButtonText={post.ctaButtonText || 'Apply Now'}
            sourceBlogTitle={post.title}
            sourceBlogSlug={post.slug}
          />
        </article>

        {/* FAQ Accordion + Schema */}
        <FaqAccordion faqs={post.faqs} />

        {/* Topic Tags */}
        {keywordTags.length > 0 && (
          <div className="mt-8 pt-5 border-t border-gray-200 flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-gray-500 flex items-center gap-1 mr-1">
              <Tag className="w-3.5 h-3.5" /> Topics:
            </span>
            {keywordTags.map((tag, idx) => (
              <span
                key={idx}
                className="px-2.5 py-1 bg-slate-100 text-slate-700 text-[11px] font-semibold rounded-md"
              >
                {tag}
              </span>
            ))}
          </div>
        )}

        {/* Per-Post Apply Now Conversion Form (Matches Screenshot 6 Design & Saves Directly to Supabase) */}
        {post.ctaEnabled !== false && !/\[LEAD_FORM(?:\s|\])/.test(String(post.content || '')) && (
          <div className="mt-10">
            <GlobalEnquiryForm
              defaultCourse={defaultCourse}
              sourceType="blog"
              sourcePage={`Blog: ${post.title}`}
              sourceBlogTitle={post.title}
              sourceBlogSlug={post.slug}
              formName="Blog Bottom Apply Now Form"
              title={post.ctaTitle && post.ctaTitle !== 'Admissions Open for 2026-27 Batch' ? post.ctaTitle : ''}
              buttonText={post.ctaButtonText || 'Apply Now'}
            />
          </div>
        )}

        {/* Related Articles */}
        {relatedPosts.length > 0 && (
          <section className="mt-12 pt-8 border-t border-gray-200">
            <h3 className="text-lg sm:text-xl font-bold font-heading text-gray-900 mb-5">
              Related Guides &amp; Articles
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
              {relatedPosts.map((rp) => {
                const rpUrl = `/blogs/${rp.slug || rp.id}`;
                return (
                  <a
                    key={rp.slug || rp.id}
                    href={rpUrl}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(rpUrl);
                    }}
                    className="p-4 rounded-xl border border-gray-200 hover:border-[#024b30] bg-gray-50 transition-all group block"
                  >
                    <span className="text-[10px] font-bold uppercase text-[#024b30]">{rp.category}</span>
                    <h4 className="text-sm font-bold text-gray-900 group-hover:text-[#024b30] mt-1 line-clamp-2">
                      {rp.title}
                    </h4>
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#024b30] mt-2">
                      Read More <ArrowRight className="w-3 h-3" />
                    </span>
                  </a>
                );
              })}
            </div>
          </section>
        )}
      </div>

      {/* Blog Apply Now Popup Modal (Captures Blog Title, Slug, URL & Auto-Preselected Course) */}
      <GlobalEnquiryModal
        isOpen={applyModalOpen}
        onClose={() => setApplyModalOpen(false)}
        defaultCourse={modalCourseOverride || defaultCourse}
        sourceType="blog"
        sourcePage={`Blog: ${post.title}`}
        sourceBlogTitle={post.title}
        sourceBlogSlug={post.slug}
        formName="Blog Apply Now CTA Popup"
        heading={post.ctaTitle || `Apply for ${defaultCourse}`}
      />
    </div>
  );
}
