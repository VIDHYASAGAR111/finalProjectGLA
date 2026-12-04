import React, { useState, useEffect, useMemo } from 'react';
import { blogPosts as initialBlogPosts } from '../data/blog.js';
import { slugifyText } from '../lib/blogSeo.js';
import {
  Calendar,
  Clock,
  ArrowRight,
  Search,
  PenSquare,
  Rss,
  User,
  Tag,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

const POSTS_PER_PAGE = 9;

export default function BlogPage({ onNavigate, categorySlug = '' }) {
  const [posts, setPosts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCatSlug, setSelectedCatSlug] = useState(categorySlug || 'all');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    setSelectedCatSlug(categorySlug || 'all');
    setCurrentPage(1);
  }, [categorySlug]);

  useEffect(() => {
    let active = true;
    setLoading(true);

    Promise.all([
      fetch('/api/blogs', { cache: 'no-store', headers: { Accept: 'application/json' } }).then((r) => (r.ok ? r.json() : null)),
      fetch('/api/categories', { cache: 'no-store', headers: { Accept: 'application/json' } }).then((r) => (r.ok ? r.json() : null)),
    ])
      .then(([blogsRes, catsRes]) => {
        if (!active) return;
        if (blogsRes?.success && Array.isArray(blogsRes.posts)) {
          setPosts(blogsRes.posts);
        } else {
          setPosts(initialBlogPosts);
        }
        if (catsRes?.success && Array.isArray(catsRes.categories)) {
          setCategories(catsRes.categories);
        }
      })
      .catch(() => {
        if (active) setPosts(initialBlogPosts);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const activeCategoryObj = useMemo(() => {
    if (!selectedCatSlug || selectedCatSlug === 'all') return null;
    return categories.find((c) => c.slug === selectedCatSlug) || null;
  }, [categories, selectedCatSlug]);

  // Client-side On-Page & Technical SEO sync for /blogs and /blogs/category/:slug
  useEffect(() => {
    try {
      const origin = window.location.origin || '';
      const hubPath =
        selectedCatSlug && selectedCatSlug !== 'all'
          ? `/blogs/category/${selectedCatSlug}`
          : '/blogs';
      const hubTitle = activeCategoryObj
        ? `${activeCategoryObj.name} Articles | GLA Online University Blog`
        : 'GLA Online University Blog | Career Guides, Syllabus & Admission Tips';
      const hubDesc =
        activeCategoryObj?.description ||
        'Explore expert articles on Online MBA, MCA, BBA, BCA, B.Com (Hons.), career insights, and UGC-entitled degree admissions at GLA Online University.';
      document.title = hubTitle;

      const setMeta = (selector, attr, val) => {
        const el = document.querySelector(selector);
        if (el) el.setAttribute(attr, val);
      };
      setMeta('meta[name="description"]', 'content', hubDesc);
      setMeta('meta[name="robots"]', 'content', 'index, follow');
      setMeta('meta[property="og:title"]', 'content', hubTitle);
      setMeta('meta[property="og:description"]', 'content', hubDesc);
      setMeta('meta[property="og:type"]', 'content', 'website');
      setMeta('meta[property="og:url"]', 'content', `${origin}${hubPath}`);
      setMeta('link[rel="canonical"]', 'href', `${origin}${hubPath}`);
    } catch {
      // Ignore DOM errors
    }
  }, [selectedCatSlug, activeCategoryObj]);

  const categoryButtons = useMemo(() => {
    if (categories.length > 0) {
      return categories.map((c) => ({ name: c.name, slug: c.slug }));
    }
    const seen = new Map();
    posts.forEach((p) => {
      if (p.category) {
        const sl = p.categorySlug || slugifyText(p.category);
        if (!seen.has(sl)) seen.set(sl, p.category);
      }
    });
    return Array.from(seen.entries()).map(([slug, name]) => ({ slug, name }));
  }, [categories, posts]);

  const filteredPosts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return posts.filter((p) => {
      const pCatSlug = p.categorySlug || slugifyText(p.category || '');
      const catMatch = !selectedCatSlug || selectedCatSlug === 'all' || pCatSlug === selectedCatSlug;
      if (!catMatch) return false;
      if (!q) return true;
      return (
        String(p.title || '').toLowerCase().includes(q) ||
        String(p.excerpt || '').toLowerCase().includes(q) ||
        String(p.keywords || '').toLowerCase().includes(q) ||
        String(p.category || '').toLowerCase().includes(q)
      );
    });
  }, [posts, selectedCatSlug, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filteredPosts.length / POSTS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedPosts = useMemo(() => {
    const start = (safePage - 1) * POSTS_PER_PAGE;
    return filteredPosts.slice(start, start + POSTS_PER_PAGE);
  }, [filteredPosts, safePage]);

  const handleCategoryClick = (slug) => {
    setSelectedCatSlug(slug);
    setCurrentPage(1);
    onNavigate(slug === 'all' ? '/blogs' : `/blogs/category/${slug}`);
  };

  return (
    <div className="py-10 sm:py-14 bg-white min-h-screen">
      {/* Banner */}
      <div className="bg-gradient-to-r from-[#013320] via-[#024b30] to-[#046c45] text-white py-12 sm:py-16 mb-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <nav aria-label="Breadcrumb" className="text-xs text-emerald-200/90 mb-3 flex items-center justify-center gap-2">
            <button type="button" onClick={() => onNavigate('/')} className="hover:text-white cursor-pointer">
              Home
            </button>
            <span>/</span>
            <button type="button" onClick={() => handleCategoryClick('all')} className="hover:text-white cursor-pointer">
              Blogs
            </button>
            {activeCategoryObj && (
              <>
                <span>/</span>
                <span className="text-[#f5b318] font-semibold">{activeCategoryObj.name}</span>
              </>
            )}
          </nav>

          <span className="text-xs sm:text-sm font-black text-[#f5b318] uppercase tracking-wider block mb-2">
            GLA Online University Editorial
          </span>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold font-heading text-white tracking-tight">
            {activeCategoryObj ? activeCategoryObj.name : 'GLA Online Blog & Career Articles'}
          </h1>
          <p className="mt-3 text-sm sm:text-base text-emerald-100 max-w-2xl mx-auto">
            {activeCategoryObj?.description ||
              'Actionable career strategies, UGC degree guides, industry trends, and curriculum insights for lifelong learners.'}
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('/admin/blogs')}
              className="inline-flex items-center gap-2 px-4 py-2 bg-[#f5b318] hover:bg-[#e5a40c] text-gray-950 text-xs sm:text-sm font-bold rounded-lg shadow transition-colors cursor-pointer"
            >
              <PenSquare className="w-4 h-4" />
              <span>CMS Admin Portal</span>
            </button>
            <a
              href="/rss.xml"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white/10 hover:bg-white/20 text-white text-xs font-semibold rounded-lg border border-white/20 transition-colors"
            >
              <Rss className="w-3.5 h-3.5 text-[#f5b318]" />
              <span>RSS Feed</span>
            </a>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Search + Category Controls */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-8">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => handleCategoryClick('all')}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                selectedCatSlug === 'all'
                  ? 'bg-[#024b30] text-white shadow-sm'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              All ({posts.length})
            </button>
            {categoryButtons.map((cat) => (
              <button
                key={cat.slug}
                type="button"
                onClick={() => handleCategoryClick(cat.slug)}
                className={`px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  selectedCatSlug === cat.slug
                    ? 'bg-[#024b30] text-white shadow-sm'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>

          <div className="relative w-full lg:w-72">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search articles or keywords..."
              aria-label="Search blog articles"
              className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#024b30] outline-none bg-white"
            />
          </div>
        </div>

        {/* Blog Posts Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7 mb-16">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-80 rounded-2xl bg-gray-100 animate-pulse border border-gray-200" />
            ))}
          </div>
        ) : paginatedPosts.length === 0 ? (
          <div className="p-12 text-center bg-gray-50 rounded-2xl border border-gray-200 mb-16">
            <p className="text-sm font-semibold text-gray-700">No published articles matched your filter.</p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                handleCategoryClick('all');
              }}
              className="mt-3 px-4 py-2 bg-[#024b30] text-white text-xs font-bold rounded-lg cursor-pointer"
            >
              Show All Articles
            </button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7 mb-12">
              {paginatedPosts.map((post) => {
                const targetSlug = post.slug || post.id;
                const postUrl = `/blogs/${targetSlug}`;
                return (
                  <article
                    key={post.id || targetSlug}
                    className="bg-gray-50 rounded-2xl overflow-hidden border border-gray-200 hover:border-emerald-600/40 shadow-xs hover:shadow-lg transition-all flex flex-col justify-between group"
                  >
                    <div>
                      <a
                        href={postUrl}
                        onClick={(e) => {
                          e.preventDefault();
                          onNavigate(postUrl);
                        }}
                        className="block relative h-48 w-full overflow-hidden bg-gray-200"
                      >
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
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          loading="lazy"
                        />
                        <span className="absolute top-3 left-3 bg-[#024b30] text-white text-[10px] font-bold px-2.5 py-1 rounded-md uppercase">
                          {post.category}
                        </span>
                      </a>

                      <div className="p-5 sm:p-6">
                        <div className="flex flex-wrap items-center gap-3 text-[11px] text-gray-500 mb-2">
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3.5 h-3.5 text-[#024b30]" />
                            {post.date}
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5 text-[#024b30]" />
                            {post.readTime}
                          </span>
                        </div>

                        <h2 className="text-base sm:text-lg font-bold font-heading text-gray-900 group-hover:text-[#024b30] transition-colors leading-snug mb-2">
                          <a
                            href={postUrl}
                            onClick={(e) => {
                              e.preventDefault();
                              onNavigate(postUrl);
                            }}
                          >
                            {post.title}
                          </a>
                        </h2>

                        <p className="text-xs text-gray-600 leading-relaxed line-clamp-3 mb-3">
                          {post.excerpt}
                        </p>

                        {post.focusKeyword && (
                          <div className="flex items-center gap-1 text-[11px] text-[#024b30] font-semibold">
                            <Tag className="w-3 h-3 shrink-0" />
                            <span className="truncate">{post.focusKeyword}</span>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="px-5 sm:px-6 pb-5 pt-2 border-t border-gray-200/60 flex items-center justify-between gap-2">
                      <span className="text-[11px] text-gray-500 flex items-center gap-1 truncate">
                        <User className="w-3 h-3 shrink-0 text-gray-400" />
                        <span className="truncate">{post.author || 'GLA Editorial'}</span>
                      </span>
                      <button
                        type="button"
                        onClick={() => onNavigate(postUrl)}
                        className="text-xs font-bold text-[#024b30] hover:text-emerald-800 flex items-center gap-1 transition-colors cursor-pointer shrink-0"
                      >
                        <span>Read Article</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-2 mb-12">
                <button
                  type="button"
                  disabled={safePage <= 1}
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-bold rounded-lg border border-gray-300 bg-white hover:bg-gray-50 disabled:opacity-40 cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" /> Prev
                </button>
                <span className="text-xs font-semibold text-gray-600 px-3">
                  Page {safePage} of {totalPages}
                </span>
                <button
                  type="button"
                  disabled={safePage >= totalPages}
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-bold rounded-lg border border-gray-300 bg-white hover:bg-gray-50 disabled:opacity-40 cursor-pointer"
                >
                  Next <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
