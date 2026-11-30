import React, { useEffect, useState, useCallback } from 'react';
import {
  ShieldCheck,
  Lock,
  RefreshCw,
  Database,
  Mail,
  AlertTriangle,
  CheckCircle2,
  LogOut,
  Phone,
  MapPin,
  FileText,
  Users,
} from 'lucide-react';
import BlogAdminPanel from '../components/admin/BlogAdminPanel.js';

export default function AdminLeadsPage({ onNavigate = (_path) => {}, initialTab = 'leads' }) {
  const [activeTab, setActiveTab] = useState(initialTab === 'blogs' ? 'blogs' : 'leads');
  const [authStatus, setAuthStatus] = useState({ loading: true, configured: true, envManaged: false });
  const [token, setToken] = useState('');
  const [passcode, setPasscode] = useState('');
  const [confirmPasscode, setConfirmPasscode] = useState('');
  const [authError, setAuthError] = useState('');
  const [isAuthenticating, setIsAuthenticating] = useState(false);

  const [provider, setProvider] = useState('sqlite');
  const [leads, setLeads] = useState([]);
  const [integrationStatus, setIntegrationStatus] = useState(null);
  const [loadingLeads, setLoadingLeads] = useState(false);
  const [leadsError, setLeadsError] = useState('');
  const [syncNotice, setSyncNotice] = useState('');
  const [isSyncing, setIsSyncing] = useState(false);

  useEffect(() => {
    let active = true;
    fetch('/api/admin/status')
      .then((res) => res.json())
      .then((data) => {
        if (active) {
          setAuthStatus({
            loading: false,
            configured: Boolean(data.configured),
            envManaged: Boolean(data.envManaged),
          });
        }
      })
      .catch(() => {
        if (active) {
          setAuthStatus({ loading: false, configured: true, envManaged: false });
        }
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (initialTab === 'blogs' || initialTab === 'leads') {
      setActiveTab(initialTab);
    }
  }, [initialTab]);

  const fetchLeads = useCallback(
    async (activeToken, activeProvider = provider) => {
      if (!activeToken) return;
      setLoadingLeads(true);
      setLeadsError('');
      try {
        const res = await fetch(`/api/leads?provider=${encodeURIComponent(activeProvider)}&limit=200`, {
          headers: {
            Authorization: `Bearer ${activeToken}`,
            Accept: 'application/json',
          },
        });
        const data = await res.json();
        if (res.status === 401) {
          setToken('');
          setAuthError('Session expired. Please sign in again.');
          return;
        }
        if (!res.ok || !data.success) {
          throw new Error(data.error || 'Unable to load leads.');
        }
        setLeads(Array.isArray(data.leads) ? data.leads : []);
        if (data.integrationStatus) {
          setIntegrationStatus(data.integrationStatus);
        }
      } catch (err) {
        setLeadsError(err instanceof Error ? err.message : 'Unable to retrieve leads.');
      } finally {
        setLoadingLeads(false);
      }
    },
    [provider]
  );

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');

    if (!authStatus.configured && passcode !== confirmPasscode) {
      setAuthError('Passcodes do not match.');
      return;
    }

    setIsAuthenticating(true);
    try {
      const endpoint = authStatus.configured ? '/api/admin/login' : '/api/admin/setup';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ passcode }),
      });
      const data = await res.json();
      if (!res.ok || !data.success || !data.token) {
        throw new Error(data.error || 'Authentication failed.');
      }
      setToken(data.token);
      setPasscode('');
      setConfirmPasscode('');
      setAuthStatus((prev) => ({ ...prev, configured: true }));
      await fetchLeads(data.token, 'sqlite');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Unable to authenticate.');
    } finally {
      setIsAuthenticating(false);
    }
  };

  const handleProviderChange = async (nextProvider) => {
    setProvider(nextProvider);
    if (token) {
      await fetchLeads(token, nextProvider);
    }
  };

  const handleSyncPendingToSupabase = async () => {
    if (!token) return;
    setIsSyncing(true);
    setSyncNotice('');
    try {
      const res = await fetch('/api/admin/sync-supabase', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: 'application/json',
        },
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Sync failed');
      }
      if (data.attempted === 0) {
        setSyncNotice('All SQLite leads are already synced with Supabase.');
      } else if (data.syncedCount > 0) {
        setSyncNotice(`Synced ${data.syncedCount} of ${data.attempted} pending leads to Supabase.`);
      } else {
        setSyncNotice(`Sync attempted (${data.attempted}): ${data.lastError || 'Check Supabase RLS policy'}`);
      }
      await fetchLeads(token, provider);
    } catch (err) {
      setSyncNotice(err instanceof Error ? err.message : 'Unable to sync pending leads.');
    } finally {
      setIsSyncing(false);
    }
  };

  const hasRlsWarning = leads.some(
    (lead) => typeof lead.supabaseNote === 'string' && lead.supabaseNote.toLowerCase().includes('rls')
  );
  const hasUnsynced = provider === 'sqlite' && leads.some((lead) => !lead.supabaseSynced);

  return (
    <div className="min-h-screen bg-slate-50 py-10 sm:py-14 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        {!token ? (
          <div className="max-w-md mx-auto bg-white rounded-2xl border border-gray-200 shadow-xl p-6 sm:p-8 space-y-5">
            <div className="text-center space-y-2">
              <div className="w-12 h-12 rounded-2xl bg-[#024b30] text-[#f5b318] flex items-center justify-center mx-auto">
                <Lock className="w-6 h-6" />
              </div>
              <h1 className="text-2xl font-extrabold font-heading text-gray-900">
                {authStatus.configured
                  ? activeTab === 'blogs'
                    ? 'Blog & SEO Manager Login'
                    : 'Counselor Leads & Blog Desk'
                  : 'Set Admin Passcode'}
              </h1>
              <p className="text-xs text-gray-600">
                {authStatus.loading
                  ? 'Checking portal configuration...'
                  : authStatus.configured
                    ? 'Enter your admin passcode to manage student leads, publish/edit blogs, and configure SEO.'
                    : 'First-time setup: create an admin passcode (8+ characters) to protect admin records.'}
              </p>
            </div>

            {authError && (
              <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl font-medium text-center">
                {authError}
              </div>
            )}

            <form onSubmit={handleAuthSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Admin Passcode
                </label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={passcode}
                  onChange={(e) => setPasscode(e.target.value)}
                  placeholder="Enter admin passcode (min 8 chars)"
                  className="w-full px-3.5 py-2.5 text-sm border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#024b30] outline-none"
                />
              </div>

              {!authStatus.configured && !authStatus.loading && (
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">
                    Confirm Admin Passcode
                  </label>
                  <input
                    type="password"
                    required
                    minLength={8}
                    value={confirmPasscode}
                    onChange={(e) => setConfirmPasscode(e.target.value)}
                    placeholder="Re-enter admin passcode"
                    className="w-full px-3.5 py-2.5 text-sm border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#024b30] outline-none"
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={isAuthenticating || authStatus.loading}
                className="w-full py-3 bg-[#024b30] hover:bg-[#013824] text-white font-bold text-sm rounded-xl shadow cursor-pointer transition-colors disabled:opacity-60"
              >
                {isAuthenticating
                  ? 'Verifying...'
                  : authStatus.configured
                    ? 'Sign In to View Leads'
                    : 'Save Passcode & Open Desk'}
              </button>
            </form>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Header Bar */}
            <div className="bg-white rounded-2xl border border-gray-200 p-5 sm:p-6 shadow-sm flex flex-col gap-4">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#024b30] uppercase tracking-wider mb-1">
                    <ShieldCheck className="w-4 h-4" />
                    <span>Protected Admin Workspace</span>
                  </div>
                  <h1 className="text-2xl font-extrabold font-heading text-gray-900">
                    {activeTab === 'blogs'
                      ? 'Blog Publishing & SEO Control Panel'
                      : `Submitted Student Enquiries (${leads.length})`}
                  </h1>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveTab('leads')}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold rounded-lg border cursor-pointer transition-colors ${
                      activeTab === 'leads'
                        ? 'bg-[#024b30] text-white border-[#024b30]'
                        : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                    }`}
                  >
                    <Users className="w-3.5 h-3.5" />
                    <span>Admission Leads ({leads.length})</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('blogs')}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold rounded-lg border cursor-pointer transition-colors ${
                      activeTab === 'blogs'
                        ? 'bg-[#024b30] text-white border-[#024b30]'
                        : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                    }`}
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>Blog &amp; SEO Manager</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setToken('')}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold bg-red-50 hover:bg-red-100 text-red-700 rounded-lg cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Sign Out</span>
                  </button>
                </div>
              </div>

              {activeTab === 'leads' && (
                <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-gray-100">
                  <button
                    type="button"
                    onClick={() => handleProviderChange('sqlite')}
                    className={`px-3 py-1.5 text-xs font-bold rounded-lg border cursor-pointer transition-colors ${
                      provider === 'sqlite'
                        ? 'bg-[#024b30] text-white border-[#024b30]'
                        : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                    }`}
                  >
                    Local SQLite ({provider === 'sqlite' ? leads.length : 'Backup'})
                  </button>
                  {integrationStatus?.supabaseConfigured && (
                    <button
                      type="button"
                      onClick={() => handleProviderChange('supabase')}
                      className={`px-3 py-1.5 text-xs font-bold rounded-lg border cursor-pointer transition-colors ${
                        provider === 'supabase'
                          ? 'bg-[#024b30] text-white border-[#024b30]'
                          : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                      }`}
                    >
                      Live Supabase Table
                    </button>
                  )}
                  {integrationStatus?.supabaseConfigured && hasUnsynced && (
                    <button
                      type="button"
                      onClick={handleSyncPendingToSupabase}
                      disabled={isSyncing}
                      className="px-3 py-1.5 text-xs font-bold bg-[#f5b318] hover:bg-amber-400 text-gray-900 rounded-lg cursor-pointer transition-colors"
                    >
                      {isSyncing ? 'Syncing...' : 'Retry Sync to Supabase'}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => fetchLeads(token, provider)}
                    disabled={loadingLeads}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold bg-slate-100 hover:bg-slate-200 text-gray-800 rounded-lg cursor-pointer"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${loadingLeads ? 'animate-spin' : ''}`} />
                    <span>Refresh</span>
                  </button>
                </div>
              )}
            </div>

            {activeTab === 'blogs' ? (
              <BlogAdminPanel
                token={token}
                onUnauthorized={() => {
                  setToken('');
                  setAuthError('Session expired. Please sign in again.');
                }}
                onNavigate={onNavigate}
              />
            ) : (
              <>
            {/* Integration Health Cards */}
            {integrationStatus && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-white rounded-xl border border-gray-200 p-4 flex items-start gap-3">
                  <Database className="w-5 h-5 text-[#024b30] shrink-0 mt-0.5" />
                  <div className="text-xs space-y-1">
                    <div className="font-bold text-gray-900 flex items-center gap-2">
                      <span>Supabase Table Sync</span>
                      {hasRlsWarning ? (
                        <span className="text-amber-700 bg-amber-100 px-2 py-0.5 rounded font-semibold">
                          RLS Policy Needed
                        </span>
                      ) : integrationStatus.supabaseConfigured ? (
                        <span className="text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded font-semibold">
                          Connected
                        </span>
                      ) : (
                        <span className="text-gray-600 bg-gray-100 px-2 py-0.5 rounded font-semibold">
                          SQLite Only
                        </span>
                      )}
                    </div>
                    {hasRlsWarning && (
                      <div className="text-amber-800 leading-relaxed space-y-1">
                        <p>
                          Supabase rejected inserts because Row Level Security (RLS) has no INSERT policy for the publishable key. Run this SQL in Supabase SQL Editor (or use your Supabase Secret key in <code className="font-semibold">SUPABASE_API_KEY</code>):
                        </p>
                        <code className="block p-2 bg-slate-900 text-emerald-300 rounded text-[11px] overflow-x-auto">
                          CREATE POLICY &quot;Allow public lead inserts&quot; ON public.leads FOR INSERT TO anon WITH CHECK (true);
                        </code>
                      </div>
                    )}
                    {syncNotice && (
                      <p className="text-[#024b30] font-semibold pt-1">{syncNotice}</p>
                    )}
                  </div>
                </div>

                <div className="bg-white rounded-xl border border-gray-200 p-4 flex items-start gap-3">
                  <Mail className="w-5 h-5 text-[#024b30] shrink-0 mt-0.5" />
                  <div className="text-xs space-y-1">
                    <div className="font-bold text-gray-900 flex items-center gap-2">
                      <span>Email Alerts ({integrationStatus.targetEmail})</span>
                      {integrationStatus.smtpConfigured ? (
                        <span className="text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded font-semibold">
                          SMTP Active
                        </span>
                      ) : (
                        <span className="text-amber-700 bg-amber-100 px-2 py-0.5 rounded font-semibold">
                          SMTP Secrets Recommended
                        </span>
                      )}
                    </div>
                    {!integrationStatus.smtpConfigured && (
                      <p className="text-gray-600 leading-relaxed">
                        For guaranteed Gmail delivery, set <code className="font-semibold">SMTP_HOST=smtp.gmail.com</code>, <code className="font-semibold">SMTP_PORT=465</code>, <code className="font-semibold">SMTP_USER</code>, and a Gmail App Password in <code className="font-semibold">SMTP_PASS</code>.
                      </p>
                    )}
                  </div>
                </div>
              </div>
            )}

            {leadsError && (
              <div className="p-4 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{leadsError}</span>
              </div>
            )}

            {/* Leads Table */}
            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
              {leads.length === 0 ? (
                <div className="p-10 text-center text-sm text-gray-500">
                  No leads recorded in {provider === 'supabase' ? 'Supabase' : 'SQLite'} yet.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-100 text-gray-700 border-b border-gray-200">
                        <th className="py-3 px-4 font-bold">Student</th>
                        <th className="py-3 px-4 font-bold">Contact</th>
                        <th className="py-3 px-4 font-bold">Program / Course</th>
                        <th className="py-3 px-4 font-bold">Location</th>
                        <th className="py-3 px-4 font-bold">Details / Source</th>
                        <th className="py-3 px-4 font-bold">Sync Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {leads.map((lead, idx) => (
                        <tr key={lead.referenceId || lead.id || idx} className="hover:bg-slate-50/80">
                          <td className="py-3.5 px-4 align-top">
                            <div className="font-bold text-gray-900">{lead.fullName || lead.name}</div>
                            {lead.referenceId && (
                              <div className="text-[11px] text-gray-500 mt-0.5">{lead.referenceId}</div>
                            )}
                            <div className="text-[11px] text-gray-400 mt-0.5">
                              {lead.submissionTime || lead.created_at || lead.createdAt}
                            </div>
                          </td>
                          <td className="py-3.5 px-4 align-top space-y-1">
                            <div className="flex items-center gap-1 font-semibold text-[#024b30]">
                              <Phone className="w-3 h-3" />
                              <span>{lead.phone}</span>
                            </div>
                            <div className="text-gray-600">{lead.email}</div>
                          </td>
                          <td className="py-3.5 px-4 align-top font-semibold text-gray-800">
                            {lead.program || lead.course}
                          </td>
                          <td className="py-3.5 px-4 align-top text-gray-600">
                            <div className="flex items-center gap-1">
                              <MapPin className="w-3 h-3 text-gray-400 shrink-0" />
                              <span>{[lead.city, lead.state].filter(Boolean).join(', ') || '—'}</span>
                            </div>
                          </td>
                          <td className="py-3.5 px-4 align-top text-gray-600 max-w-xs">
                            {(lead.leadSource || lead.website_source) && (
                              <div className="font-semibold text-gray-700 mb-0.5">
                                {lead.leadSource || lead.website_source}
                              </div>
                            )}
                            {lead.message && <div className="text-gray-500 break-words">{lead.message}</div>}
                          </td>
                          <td className="py-3.5 px-4 align-top">
                            {provider === 'supabase' || lead.supabaseSynced ? (
                              <span className="inline-flex items-center gap-1 text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded font-semibold">
                                <CheckCircle2 className="w-3 h-3" />
                                Supabase
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-amber-700 bg-amber-50 px-2 py-0.5 rounded font-semibold">
                                SQLite Only
                              </span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
