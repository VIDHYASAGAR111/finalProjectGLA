import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  RefreshCw,
  Database,
  AlertTriangle,
  CheckCircle2,
  Phone,
  MapPin,
  Search,
  Download,
  Eye,
  X,
  ExternalLink,
} from 'lucide-react';
import { UNIVERSITY_CONFIG } from '../../lib/constants.js';

const LEAD_STATUSES = ['New', 'Contacted', 'Qualified', 'Enrolled', 'Not Interested'];

export default function AdminLeadsView({ token, onUnauthorized }) {
  const [provider, setProvider] = useState('supabase');
  const [leads, setLeads] = useState([]);
  const [integrationStatus, setIntegrationStatus] = useState(null);
  const [notice, setNotice] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [isSyncing, setIsSyncing] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [sourceFilter, setSourceFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [courseFilter, setCourseFilter] = useState('all');
  const [selectedLead, setSelectedLead] = useState(null);

  const fetchLeads = useCallback(
    async (activeProvider = provider) => {
      if (!token) return;
      setLoading(true);
      setErrorMsg('');
      setNotice('');
      try {
        const res = await fetch(`/api/leads?provider=${encodeURIComponent(activeProvider)}&limit=500`, {
          headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
        });
        if (res.status === 401) {
          onUnauthorized?.();
          return;
        }
        const data = await res.json();
        if (!res.ok || !data.success) throw new Error(data.error || 'Unable to load leads.');
        setLeads(Array.isArray(data.leads) ? data.leads : []);
        if (data.integrationStatus) setIntegrationStatus(data.integrationStatus);
        if (data.notice) setNotice(data.notice);
      } catch (err) {
        setErrorMsg(err instanceof Error ? err.message : 'Unable to retrieve leads.');
      } finally {
        setLoading(false);
      }
    },
    [token, provider, onUnauthorized]
  );

  useEffect(() => {
    fetchLeads('supabase');
  }, [fetchLeads]);

  const handleSyncPending = async () => {
    if (!token) return;
    setIsSyncing(true);
    setNotice('');
    try {
      const res = await fetch('/api/admin/sync-supabase', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || 'Sync failed.');
      setNotice(
        data.attempted === 0
          ? 'All leads are already synced with Supabase.'
          : `Synced ${data.syncedCount} of ${data.attempted} pending leads to Supabase.`
      );
      await fetchLeads(provider);
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Unable to sync.');
    } finally {
      setIsSyncing(false);
    }
  };

  const handleStatusChange = async (referenceId, nextStatus) => {
    if (!token || !referenceId) return;
    try {
      const res = await fetch(`/api/leads/${encodeURIComponent(referenceId)}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (res.ok) {
        setLeads((prev) =>
          prev.map((l) => (l.referenceId === referenceId ? { ...l, leadStatus: nextStatus } : l))
        );
      }
    } catch {
      // Ignore update error
    }
  };

  const handleExportCsv = async () => {
    if (!token) return;
    try {
      const res = await fetch(`/api/leads/export.csv?provider=${encodeURIComponent(provider)}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error('CSV download failed.');
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `gla-online-leads-${provider}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Export failed.');
    }
  };

  const filteredLeads = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return leads.filter((l) => {
      if (sourceFilter !== 'all' && String(l.sourceType || 'website').toLowerCase() !== sourceFilter) return false;
      if (statusFilter !== 'all' && String(l.leadStatus || 'New').toLowerCase() !== statusFilter.toLowerCase()) return false;
      if (courseFilter !== 'all' && !String(l.program || l.course || '').toLowerCase().includes(courseFilter.toLowerCase())) {
        return false;
      }
      if (!q) return true;
      return [
        l.fullName,
        l.name,
        l.phone,
        l.email,
        l.program,
        l.course,
        l.sourceBlogTitle,
        l.city,
        l.referenceId,
        l.website_source,
      ].some((f) => String(f || '').toLowerCase().includes(q));
    });
  }, [leads, searchQuery, sourceFilter, statusFilter, courseFilter]);

  const hasUnsynced = provider === 'sqlite' && leads.some((l) => !l.supabaseSynced);

  return (
    <div className="space-y-5">
      {/* Header Bar */}
      <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold font-heading text-gray-900">
            Centralized Student Leads ({filteredLeads.length})
          </h1>
          <p className="text-xs text-gray-600 mt-0.5">
            Tracks university, course, page URL, blog post title &amp; CTA form source across all enquiries.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setProvider('supabase');
              fetchLeads('supabase');
            }}
            className={`px-3 py-1.5 text-xs font-bold rounded-lg border cursor-pointer ${
              provider === 'supabase' ? 'bg-[#024b30] text-white border-[#024b30]' : 'bg-white text-gray-700 border-gray-300'
            }`}
          >
            Supabase Database Leads
          </button>
          <button
            type="button"
            onClick={() => {
              setProvider('sqlite');
              fetchLeads('sqlite');
            }}
            className={`px-3 py-1.5 text-xs font-bold rounded-lg border cursor-pointer ${
              provider === 'sqlite' ? 'bg-[#024b30] text-white border-[#024b30]' : 'bg-white text-gray-700 border-gray-300'
            }`}
          >
            Local Mirror &amp; Sync Log
          </button>
          {hasUnsynced && (
            <button
              type="button"
              disabled={isSyncing}
              onClick={handleSyncPending}
              className="px-3 py-1.5 text-xs font-bold bg-[#f5b318] text-gray-950 rounded-lg cursor-pointer"
            >
              {isSyncing ? 'Syncing...' : 'Retry Sync to Supabase'}
            </button>
          )}
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold bg-emerald-50 hover:bg-emerald-100 text-[#024b30] border border-emerald-200 rounded-lg cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" /> Export CSV
          </button>
          <button
            type="button"
            onClick={() => fetchLeads(provider)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Filters Row */}
      <div className="bg-white rounded-2xl border border-gray-200 p-4 shadow-xs grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="relative">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search name, phone, blog, email..."
            className="w-full pl-9 pr-3 py-2 text-xs border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-[#024b30]"
          />
        </div>
        <select
          value={sourceFilter}
          onChange={(e) => setSourceFilter(e.target.value)}
          className="px-3 py-2 text-xs font-semibold border border-gray-300 rounded-lg bg-white outline-none"
        >
          <option value="all">All Sources</option>
          <option value="blog">Blog Articles &amp; CTAs</option>
          <option value="landing_page">Home / Landing Page</option>
          <option value="admission_page">Admission Pages</option>
          <option value="website">Other Website Pages</option>
        </select>
        <select
          value={courseFilter}
          onChange={(e) => setCourseFilter(e.target.value)}
          className="px-3 py-2 text-xs font-semibold border border-gray-300 rounded-lg bg-white outline-none"
        >
          <option value="all">All Courses</option>
          {UNIVERSITY_CONFIG.courses.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 text-xs font-semibold border border-gray-300 rounded-lg bg-white outline-none"
        >
          <option value="all">All Statuses</option>
          {LEAD_STATUSES.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>

      {notice && (
        <div className="p-3.5 bg-amber-50 border border-amber-200 text-amber-900 text-xs rounded-xl flex items-start gap-2">
          <Database className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" />
          <span>{notice}</span>
        </div>
      )}

      {errorMsg && (
        <div className="p-3.5 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Leads Table */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-xs overflow-hidden">
        {filteredLeads.length === 0 ? (
          <div className="p-10 text-center text-sm text-gray-500">No leads match the current filter criteria.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-100 text-gray-700 border-b border-gray-200">
                  <th className="py-3 px-4 font-bold">Student</th>
                  <th className="py-3 px-4 font-bold">Contact</th>
                  <th className="py-3 px-4 font-bold">Program / City</th>
                  <th className="py-3 px-4 font-bold">Source &amp; Blog Attribution</th>
                  <th className="py-3 px-4 font-bold">Status / Sync</th>
                  <th className="py-3 px-4 font-bold text-right">View</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredLeads.map((lead, idx) => (
                  <tr key={lead.referenceId || lead.id || idx} className="hover:bg-slate-50">
                    <td className="py-3.5 px-4 align-top">
                      <div className="font-bold text-gray-900">{lead.fullName || lead.name}</div>
                      {lead.referenceId && <div className="text-[11px] text-gray-500">{lead.referenceId}</div>}
                      <div className="text-[11px] text-gray-400">{lead.submissionTime || lead.created_at}</div>
                    </td>
                    <td className="py-3.5 px-4 align-top space-y-1">
                      <div className="flex items-center gap-1 font-bold text-[#024b30]">
                        <Phone className="w-3 h-3" /> {lead.phone}
                      </div>
                      <div className="text-gray-600">{lead.email}</div>
                    </td>
                    <td className="py-3.5 px-4 align-top">
                      <div className="font-semibold text-gray-800">{lead.program || lead.course}</div>
                      <div className="text-[11px] text-gray-500 flex items-center gap-1 mt-0.5">
                        <MapPin className="w-3 h-3 text-gray-400" />
                        <span>{[lead.city, lead.state].filter(Boolean).join(', ') || '—'}</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 align-top max-w-xs">
                      <div className="font-bold text-gray-800">
                        {lead.formName || lead.leadSource || lead.website_source}
                      </div>
                      {lead.sourceBlogTitle && (
                        <div className="text-[11px] text-[#024b30] font-semibold mt-0.5">
                          Blog: {lead.sourceBlogTitle}
                        </div>
                      )}
                      {lead.sourceType && (
                        <span className="inline-block mt-1 px-1.5 py-0.5 bg-slate-100 text-slate-600 rounded text-[10px] font-bold uppercase">
                          {lead.sourceType}
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 align-top space-y-1.5">
                      {lead.referenceId && (
                        <select
                          value={lead.leadStatus || 'New'}
                          onChange={(e) => handleStatusChange(lead.referenceId, e.target.value)}
                          className="px-2 py-1 text-[11px] font-bold border border-gray-300 rounded bg-white outline-none block"
                        >
                          {LEAD_STATUSES.map((s) => (
                            <option key={s} value={s}>{s}</option>
                          ))}
                        </select>
                      )}
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded font-semibold text-[10px] ${
                          provider === 'supabase' || lead.supabaseSynced
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-amber-50 text-amber-700'
                        }`}
                      >
                        <CheckCircle2 className="w-3 h-3" />
                        {provider === 'supabase' || lead.supabaseSynced ? 'Supabase Synced' : 'SQLite Mirror'}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 align-top text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedLead(lead)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 rounded-lg font-bold text-gray-800 cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" /> Detail
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Lead Detail Modal */}
      {selectedLead && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <div>
                <span className="text-[10px] font-black uppercase text-[#024b30]">Lead Attribution Details</span>
                <h3 className="text-lg font-extrabold text-gray-900">{selectedLead.fullName || selectedLead.name}</h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedLead(null)}
                className="p-1.5 hover:bg-gray-100 rounded-full cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-2 text-xs">
              <div><strong>Reference ID:</strong> {selectedLead.referenceId || selectedLead.id}</div>
              <div><strong>University:</strong> {selectedLead.universityName || selectedLead.website_source || 'GLA Online University'}</div>
              <div><strong>Phone / WhatsApp:</strong> {selectedLead.phone} {selectedLead.whatsapp ? `/ ${selectedLead.whatsapp}` : ''}</div>
              <div><strong>Email:</strong> {selectedLead.email}</div>
              <div><strong>Program:</strong> {selectedLead.program || selectedLead.course}</div>
              <div><strong>City / State:</strong> {[selectedLead.city, selectedLead.state].filter(Boolean).join(', ') || '—'}</div>
              <div><strong>Form Name:</strong> {selectedLead.formName || selectedLead.leadSource || '—'}</div>
              <div><strong>Source Type / Page:</strong> {selectedLead.sourceType || '—'} • {selectedLead.sourcePage || '—'}</div>
              {selectedLead.sourceBlogTitle && (
                <div><strong>Blog Post:</strong> {selectedLead.sourceBlogTitle} ({selectedLead.sourceBlogSlug})</div>
              )}
              {selectedLead.sourceUrl && (
                <div className="break-all">
                  <strong>Source URL:</strong>{' '}
                  <a href={selectedLead.sourceUrl} target="_blank" rel="noopener noreferrer" className="text-[#024b30] underline inline-flex items-center gap-1">
                    {selectedLead.sourceUrl} <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              )}
              {selectedLead.message && (
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-gray-700">
                  <strong>Message / Notes:</strong><br />
                  {selectedLead.message}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
