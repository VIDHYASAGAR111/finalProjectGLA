import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Plus,
  Edit3,
  Trash2,
  Eye,
  CheckCircle2,
  AlertCircle,
  Globe,
  Share2,
  Copy,
  Check,
  Search,
  FileCode2,
  CopyPlus,
  Send,
  Archive,
} from 'lucide-react';
import { analyzeOnPageSeo } from '../../lib/blogSeo.js';

export default function BlogAdminPanel({
  token,
  categories = [],
  onUnauthorized,
  onNavigatePublic,
  onOpenNewEditor,
  onOpenEditEditor,
}) {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');

  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [activeOffPagePost, setActiveOffPagePost] = useState(null);
  const [utmSource, setUtmSource] = useState('linkedin');
  const [copiedKey, setCopiedKey] = useState('');

  const siteOrigin = typeof window !== 'undefined' ? window.location.origin : '';

  const fetchAllPosts = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setErrorMsg('');
    try {
      const res = await fetch('/api/blogs?all=1', {
        cache: 'no-store',
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: 'application/json',
        },
      });
      if (res.status === 401) {
        onUnauthorized?.();
        return;
      }
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to load blog posts.');
      }
      setPosts(Array.isArray(data.posts) ? data.posts : []);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to load blog posts.');
    } finally {
      setLoading(false);
    }
  }, [token, onUnauthorized]);

  useEffect(() => {
    fetchAllPosts();
  }, [fetchAllPosts]);

  const handleCopy = async (key, text) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(''), 2200);
    } catch {
      // Clipboard unavailable
    }
  };

  const handleDeletePost = async (id) => {
    if (!token) return;
    setErrorMsg('');
    try {
      const res = await fetch(`/api/blogs/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
      });
      if (res.status === 401) {
        onUnauthorized?.();
        return;
      }
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || 'Delete failed.');
      setConfirmDeleteId(null);
      if (activeOffPagePost?.id === id) setActiveOffPagePost(null);
      setSuccessMsg('Article deleted permanently and removed from sitemap.');
      await fetchAllPosts();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to delete article.');
    }
  };

  const handleQuickStatus = async (post, nextStatus) => {
    if (!token) return;
    setErrorMsg('');
    try {
      const res = await fetch(`/api/blogs/${post.id}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (res.status === 401) {
        onUnauthorized?.();
        return;
      }
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || 'Status change failed');
      setSuccessMsg(`Article moved to "${nextStatus}".`);
      await fetchAllPosts();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to change status.');
    }
  };

  const handleDuplicate = async (post) => {
    if (!token) return;
    setErrorMsg('');
    try {
      const res = await fetch(`/api/blogs/${post.id}/duplicate`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.status === 401) {
        onUnauthorized?.();
        return;
      }
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || 'Duplicate failed');
      setSuccessMsg('Duplicated as draft copy.');
      await fetchAllPosts();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to duplicate article.');
    }
  };

  const filteredPosts = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return posts.filter((p) => {
      if (statusFilter !== 'all' && String(p.status).toLowerCase() !== statusFilter) return false;
      if (categoryFilter !== 'all' && String(p.category).toLowerCase() !== categoryFilter.toLowerCase()) return false;
      if (!q) return true;
      return (
        String(p.title || '').toLowerCase().includes(q) ||
        String(p.slug || '').toLowerCase().includes(q) ||
        String(p.focusKeyword || '').toLowerCase().includes(q) ||
        String(p.author || '').toLowerCase().includes(q)
      );
    });
  }, [posts, searchTerm, statusFilter, categoryFilter]);

  const offPageData = useMemo(() => {
    if (!activeOffPagePost) return null;
    const baseUrl = `${siteOrigin}/blogs/${activeOffPagePost.slug}`;
    const utmUrl = `${baseUrl}?utm_source=${encodeURIComponent(utmSource)}&utm_medium=offpage_seo&utm_campaign=gla_online`;
    const anchor = activeOffPagePost.focusKeyword || activeOffPagePost.title;
    const htmlBacklink = `<a href="${utmUrl}" target="_blank" rel="noopener noreferrer">${anchor} - GLA Online University</a>`;
    const mdBacklink = `[${anchor}](${utmUrl})`;
    return { baseUrl, utmUrl, htmlBacklink, mdBacklink };
  }, [activeOffPagePost, siteOrigin, utmSource]);

  return (
    <div className="space-y-5">
      {/* Header Strip */}
      <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-xs flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#024b30] uppercase tracking-wider mb-1">
            <Globe className="w-4 h-4" />
            <span>Blog Publishing &amp; Technical SEO Desk</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold font-heading text-gray-900">
            All Blog Articles ({posts.length})
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          {[
            { label: 'sitemap.xml', path: '/sitemap.xml' },
            { label: 'robots.txt', path: '/robots.txt' },
            { label: 'rss.xml', path: '/rss.xml' },
          ].map((item) => (
            <a
              key={item.label}
              href={item.path}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 bg-emerald-50 border border-emerald-200 rounded-lg text-[#024b30] font-semibold hover:bg-emerald-100"
            >
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
              <span>{item.label}</span>
            </a>
          ))}
          <button
            type="button"
            onClick={onOpenNewEditor}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#024b30] hover:bg-[#013824] text-white text-xs sm:text-sm font-bold rounded-xl shadow cursor-pointer"
          >
            <Plus className="w-4 h-4 text-[#f5b318]" />
            <span>New Blog</span>
          </button>
        </div>
      </div>

      {errorMsg && (
        <div className="p-3.5 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl flex items-center gap-2 font-medium">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {successMsg && (
        <div className="p-3.5 bg-emerald-50 border border-emerald-200 text-[#024b30] text-xs rounded-xl flex items-center gap-2 font-semibold">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Search + Status Tabs + Category Filter */}
      <div className="bg-white rounded-2xl border border-gray-200 p-4 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {['all', 'published', 'draft', 'pending', 'scheduled'].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold capitalize cursor-pointer ${
                statusFilter === st ? 'bg-[#024b30] text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-3 py-2 text-xs font-semibold border border-gray-300 rounded-lg bg-white outline-none"
          >
            <option value="all">All Categories</option>
            {categories.map((c) => (
              <option key={c.id || c.name} value={c.name}>
                {c.name}
              </option>
            ))}
          </select>

          <div className="relative sm:w-64">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search title, slug, keyword..."
              className="w-full pl-9 pr-3 py-2 text-xs border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#024b30] outline-none"
            />
          </div>
        </div>
      </div>

      {/* Off-Page SEO & Backlink Builder */}
      {activeOffPagePost && offPageData && (
        <div className="bg-gradient-to-br from-[#024b30] to-[#013320] text-white rounded-2xl p-5 shadow-lg border border-emerald-800 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-emerald-800 pb-3">
            <div>
              <span className="text-[10px] font-black uppercase tracking-wider text-[#f5b318]">
                Off-Page SEO &amp; UTM Backlink Generator
              </span>
              <h3 className="text-base font-bold mt-0.5">{activeOffPagePost.title}</h3>
            </div>
            <button
              type="button"
              onClick={() => setActiveOffPagePost(null)}
              className="text-xs px-3 py-1 bg-white/10 hover:bg-white/20 rounded-lg cursor-pointer self-start"
            >
              Close
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="space-y-2 bg-white/10 p-4 rounded-xl">
              <div className="flex items-center justify-between">
                <label className="font-bold text-emerald-100">Channel Tag:</label>
                <select
                  value={utmSource}
                  onChange={(e) => setUtmSource(e.target.value)}
                  className="px-2 py-1 rounded bg-white text-gray-900 font-semibold"
                >
                  <option value="linkedin">LinkedIn</option>
                  <option value="quora">Quora</option>
                  <option value="medium">Medium</option>
                  <option value="whatsapp">WhatsApp</option>
                </select>
              </div>
              <div className="bg-black/30 p-2 rounded font-mono text-[11px] break-all">{offPageData.utmUrl}</div>
              <button
                type="button"
                onClick={() => handleCopy('utm', offPageData.utmUrl)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#f5b318] text-gray-950 font-bold rounded-lg cursor-pointer"
              >
                {copiedKey === 'utm' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedKey === 'utm' ? 'Copied UTM' : 'Copy UTM URL'}</span>
              </button>
            </div>

            <div className="space-y-2 bg-white/10 p-4 rounded-xl">
              <div className="font-bold text-emerald-100 flex items-center gap-1.5">
                <FileCode2 className="w-4 h-4 text-[#f5b318]" /> Backlink Snippets
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => handleCopy('html', offPageData.htmlBacklink)}
                  className="px-3 py-1.5 bg-white/15 hover:bg-white/25 rounded-lg font-semibold cursor-pointer"
                >
                  {copiedKey === 'html' ? 'Copied HTML' : 'Copy HTML Backlink'}
                </button>
                <button
                  type="button"
                  onClick={() => handleCopy('md', offPageData.mdBacklink)}
                  className="px-3 py-1.5 bg-white/15 hover:bg-white/25 rounded-lg font-semibold cursor-pointer"
                >
                  {copiedKey === 'md' ? 'Copied Markdown' : 'Copy Markdown'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Articles Table */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-xs overflow-hidden">
        {loading ? (
          <div className="p-10 text-center text-sm text-gray-500">Loading blog articles...</div>
        ) : filteredPosts.length === 0 ? (
          <div className="p-10 text-center text-sm text-gray-500">No articles match your filter.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-100 text-gray-700 border-b border-gray-200">
                  <th className="py-3 px-4 font-bold">Article &amp; Slug</th>
                  <th className="py-3 px-4 font-bold">Category &amp; Author</th>
                  <th className="py-3 px-4 font-bold">SEO Score</th>
                  <th className="py-3 px-4 font-bold">Status</th>
                  <th className="py-3 px-4 font-bold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredPosts.map((post) => {
                  const seo = analyzeOnPageSeo(post);
                  return (
                    <tr key={post.id} className="hover:bg-slate-50/80">
                      <td className="py-3.5 px-4 align-top max-w-sm">
                        <div className="font-bold text-gray-900">{post.title}</div>
                        <div className="text-[11px] text-gray-500 mt-0.5 break-all">/blogs/{post.slug}</div>
                        {post.focusKeyword && (
                          <div className="text-[11px] text-[#024b30] font-semibold mt-0.5">
                            Keyword: {post.focusKeyword}
                          </div>
                        )}
                      </td>
                      <td className="py-3.5 px-4 align-top">
                        <div className="font-semibold text-gray-800">{post.category}</div>
                        <div className="text-[11px] text-gray-500 mt-0.5">{post.author}</div>
                        <div className="text-[11px] text-gray-400">{post.date}</div>
                      </td>
                      <td className="py-3.5 px-4 align-top">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded font-bold ${
                            seo.score >= 80
                              ? 'bg-emerald-100 text-emerald-800'
                              : seo.score >= 55
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-red-100 text-red-700'
                          }`}
                        >
                          SEO {seo.score}%
                        </span>
                        <div className="text-[11px] text-gray-400 mt-1">{seo.words} words</div>
                      </td>
                      <td className="py-3.5 px-4 align-top">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded font-bold uppercase text-[10px] ${
                            post.status === 'published'
                              ? 'bg-emerald-50 text-[#024b30] border border-emerald-200'
                              : post.status === 'pending'
                                ? 'bg-amber-50 text-amber-800 border border-amber-200'
                                : post.status === 'scheduled'
                                  ? 'bg-sky-50 text-sky-800 border border-sky-200'
                                  : 'bg-gray-100 text-gray-600 border border-gray-200'
                          }`}
                        >
                          {post.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 align-top text-right">
                        <div className="inline-flex flex-wrap items-center justify-end gap-1.5">
                          {post.status === 'published' ? (
                            <>
                              <button
                                type="button"
                                onClick={() => setActiveOffPagePost(post)}
                                className="inline-flex items-center gap-1 px-2 py-1.5 bg-amber-50 hover:bg-amber-100 text-amber-900 font-bold rounded-md cursor-pointer"
                                title="Off-Page Backlink Builder"
                              >
                                <Share2 className="w-3 h-3" />
                              </button>
                              <button
                                type="button"
                                onClick={() => onNavigatePublic(`/blogs/${post.slug}`)}
                                className="inline-flex items-center gap-1 px-2 py-1.5 bg-slate-100 hover:bg-slate-200 text-gray-800 font-semibold rounded-md cursor-pointer"
                                title="View Live Article"
                              >
                                <Eye className="w-3 h-3" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleQuickStatus(post, 'draft')}
                                className="inline-flex items-center gap-1 px-2 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold rounded-md cursor-pointer"
                                title="Unpublish / Move to Draft"
                              >
                                <Archive className="w-3 h-3" />
                              </button>
                            </>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleQuickStatus(post, 'published')}
                              className="inline-flex items-center gap-1 px-2 py-1.5 bg-emerald-100 hover:bg-emerald-200 text-[#024b30] font-bold rounded-md cursor-pointer"
                              title="Publish Now"
                            >
                              <Send className="w-3 h-3" /> Publish
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => onOpenEditEditor(post)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-[#024b30] font-bold rounded-md cursor-pointer"
                          >
                            <Edit3 className="w-3 h-3" />
                            <span>Edit</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDuplicate(post)}
                            className="inline-flex items-center gap-1 px-2 py-1.5 bg-slate-100 hover:bg-slate-200 text-gray-700 font-semibold rounded-md cursor-pointer"
                            title="Duplicate as Draft"
                          >
                            <CopyPlus className="w-3 h-3" />
                          </button>

                          {confirmDeleteId === post.id ? (
                            <span className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => handleDeletePost(post.id)}
                                className="px-2 py-1.5 bg-red-600 text-white font-bold rounded-md cursor-pointer"
                              >
                                Confirm Delete
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="px-2 py-1.5 bg-gray-200 text-gray-700 font-semibold rounded-md cursor-pointer"
                              >
                                Cancel
                              </button>
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(post.id)}
                              className="inline-flex items-center gap-1 px-2 py-1.5 bg-red-50 hover:bg-red-100 text-red-700 font-semibold rounded-md cursor-pointer"
                              title="Delete Blog Post"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
