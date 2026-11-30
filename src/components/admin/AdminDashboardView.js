import React, { useEffect, useState, useCallback } from 'react';
import {
  FileText,
  CheckCircle2,
  Clock,
  FolderTree,
  Users,
  MessageSquare,
  PenSquare,
  RefreshCw,
  ArrowRight,
  Database,
} from 'lucide-react';

export default function AdminDashboardView({ token, onUnauthorized, onNavigateAdmin, onEditBlog }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  const loadDashboard = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setErrorMsg('');
    try {
      const res = await fetch('/api/admin/dashboard', {
        headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
      });
      if (res.status === 401) {
        onUnauthorized?.();
        return;
      }
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.error || 'Failed to load dashboard');
      setData(json);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to load dashboard.');
    } finally {
      setLoading(false);
    }
  }, [token, onUnauthorized]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  if (loading && !data) {
    return (
      <div className="space-y-6">
        <div className="h-20 bg-white rounded-2xl border border-gray-200 animate-pulse" />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-28 bg-white rounded-2xl border border-gray-200 animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  const stats = data?.stats;
  const statCards = [
    {
      label: 'Total Blogs',
      value: stats?.blogs?.total ?? 0,
      sub: `${stats?.blogs?.published ?? 0} Published`,
      icon: FileText,
      color: 'bg-emerald-50 text-[#024b30]',
      action: () => onNavigateAdmin('blogs', '/admin/blogs'),
    },
    {
      label: 'Draft / Review / Sched',
      value: (stats?.blogs?.draft ?? 0) + (stats?.blogs?.pending ?? 0) + (stats?.blogs?.scheduled ?? 0),
      sub: `${stats?.blogs?.draft ?? 0} Draft • ${stats?.blogs?.pending ?? 0} Pending`,
      icon: Clock,
      color: 'bg-amber-50 text-amber-800',
      action: () => onNavigateAdmin('blogs', '/admin/blogs'),
    },
    {
      label: 'Categories & Authors',
      value: `${stats?.categoriesCount ?? 0} / ${stats?.authorsCount ?? 0}`,
      sub: `${stats?.mediaCount ?? 0} Uploaded Images`,
      icon: FolderTree,
      color: 'bg-sky-50 text-sky-800',
      action: () => onNavigateAdmin('categories', '/admin/categories'),
    },
    {
      label: 'Total Student Leads',
      value: stats?.leads?.total ?? 0,
      sub: `${stats?.leads?.syncedSupabase ?? 0} Synced to Supabase`,
      icon: MessageSquare,
      color: 'bg-purple-50 text-purple-800',
      action: () => onNavigateAdmin('leads', '/admin/leads'),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-2xl border border-gray-200 p-5 sm:p-6 shadow-xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold font-heading text-gray-900">CMS Overview Dashboard</h1>
          <p className="text-xs sm:text-sm text-gray-600 mt-0.5">
            Live database statistics for GLA Online University blogs, SEO taxonomy, media, and student leads.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={loadDashboard}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold bg-slate-100 hover:bg-slate-200 text-gray-800 rounded-xl cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigateAdmin('blog-editor', '/admin/blog-editor')}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-extrabold bg-[#024b30] hover:bg-[#013824] text-white rounded-xl shadow cursor-pointer"
          >
            <PenSquare className="w-3.5 h-3.5 text-[#f5b318]" />
            <span>Write New Blog</span>
          </button>
        </div>
      </div>

      {errorMsg && (
        <div className="p-3.5 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl font-medium">
          {errorMsg}
        </div>
      )}

      {/* Live Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {statCards.map((c) => {
          const Icon = c.icon;
          return (
            <button
              key={c.label}
              type="button"
              onClick={c.action}
              className="text-left bg-white rounded-2xl border border-gray-200 hover:border-[#024b30] p-5 shadow-xs transition-all cursor-pointer group"
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">{c.label}</span>
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${c.color}`}>
                  <Icon className="w-4.5 h-4.5" />
                </div>
              </div>
              <div className="text-2xl sm:text-3xl font-extrabold text-gray-900">{c.value}</div>
              <div className="text-[11px] text-gray-500 mt-1 flex items-center justify-between">
                <span>{c.sub}</span>
                <ArrowRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 text-[#024b30] transition-opacity" />
              </div>
            </button>
          );
        })}
      </div>

      {/* Supabase & Blog Attribution Strip */}
      {data?.integrations && (
        <div className="bg-emerald-950 text-white rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#f5b318] text-gray-950 flex items-center justify-center shrink-0">
              <Database className="w-5 h-5" />
            </div>
            <div className="text-xs">
              <div className="font-bold flex items-center gap-2">
                <span>Centralized Supabase Lead Database</span>
                <span className="px-2 py-0.5 rounded bg-emerald-800 text-emerald-100 text-[10px] font-bold">
                  {data.integrations.supabaseConfigured ? 'Connected' : 'SQLite Mode'}
                </span>
              </div>
              <p className="text-emerald-200/90 mt-0.5">
                {stats?.leads?.blogAttributed ?? 0} leads captured from Blog Articles •{' '}
                {data.integrations.supabaseServiceRoleConfigured
                  ? 'Full Server Service-Role Read Active'
                  : 'Public Insert Active (Set SUPABASE_SERVICE_ROLE_KEY in Secrets for Admin Read/RLS)'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onNavigateAdmin('leads', '/admin/leads')}
            className="px-4 py-2 bg-[#f5b318] text-gray-950 text-xs font-extrabold rounded-xl cursor-pointer shrink-0"
          >
            Open Leads Manager
          </button>
        </div>
      )}

      {/* Two-Column Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Blogs */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-xs overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
            <h2 className="text-sm font-extrabold text-gray-900">Recent Blog Articles</h2>
            <button
              type="button"
              onClick={() => onNavigateAdmin('blogs', '/admin/blogs')}
              className="text-xs font-bold text-[#024b30] hover:underline cursor-pointer"
            >
              View All
            </button>
          </div>
          <div className="divide-y divide-gray-100">
            {(data?.recentBlogs || []).length === 0 ? (
              <div className="p-6 text-xs text-gray-500 text-center">No articles created yet.</div>
            ) : (
              data.recentBlogs.map((b) => (
                <div key={b.id} className="px-5 py-3.5 flex items-center justify-between gap-3 hover:bg-slate-50">
                  <div className="min-w-0">
                    <div className="text-xs sm:text-sm font-bold text-gray-900 truncate">{b.title}</div>
                    <div className="text-[11px] text-gray-500 mt-0.5">
                      {b.category} • {b.date}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                        b.status === 'published'
                          ? 'bg-emerald-100 text-[#024b30]'
                          : b.status === 'pending'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-gray-100 text-gray-700'
                      }`}
                    >
                      {b.status}
                    </span>
                    <button
                      type="button"
                      onClick={() => onEditBlog(b)}
                      className="text-xs font-bold text-[#024b30] hover:underline cursor-pointer"
                    >
                      Edit
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Recent Leads */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-xs overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
            <h2 className="text-sm font-extrabold text-gray-900">Recent Student Leads</h2>
            <button
              type="button"
              onClick={() => onNavigateAdmin('leads', '/admin/leads')}
              className="text-xs font-bold text-[#024b30] hover:underline cursor-pointer"
            >
              View All
            </button>
          </div>
          <div className="divide-y divide-gray-100">
            {(data?.recentLeads || []).length === 0 ? (
              <div className="p-6 text-xs text-gray-500 text-center">No student leads captured yet.</div>
            ) : (
              data.recentLeads.map((l) => (
                <div key={l.referenceId} className="px-5 py-3.5 flex items-center justify-between gap-3 hover:bg-slate-50">
                  <div className="min-w-0">
                    <div className="text-xs sm:text-sm font-bold text-gray-900 truncate">
                      {l.fullName} • <span className="text-[#024b30]">{l.phone}</span>
                    </div>
                    <div className="text-[11px] text-gray-500 truncate mt-0.5">
                      {l.program} {l.sourceBlogTitle ? `• From Blog: ${l.sourceBlogTitle}` : `• ${l.formName || l.leadSource}`}
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 shrink-0">
                    <CheckCircle2 className="w-3 h-3" />
                    {l.leadStatus || 'New'}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
