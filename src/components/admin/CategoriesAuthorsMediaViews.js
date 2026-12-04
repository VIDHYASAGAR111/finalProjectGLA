import React, { useState, useEffect, useRef } from 'react';
import {
  Plus,
  Edit3,
  Trash2,
  Upload,
  Copy,
  Check,
  Save,
  KeyRound,
  AlertCircle,
  CheckCircle2,
  Globe,
  ShieldCheck,
  Download,
  RefreshCw,
} from 'lucide-react';
import { slugifyText } from '../../lib/blogSeo.js';
import { UNIVERSITY_CONFIG } from '../../lib/constants.js';
import { prepareImageForUpload } from '../../lib/imageUploadHelper.js';

export function CategoriesManagerView({ token, categories, onRefresh, onUnauthorized }) {
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [description, setDescription] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const resetForm = () => {
    setName('');
    setSlug('');
    setDescription('');
    setEditingId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    try {
      const url = editingId ? `/api/categories/${editingId}` : '/api/categories';
      const method = editingId ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ name, slug: slug || slugifyText(name), description }),
      });
      if (res.status === 401) {
        onUnauthorized?.();
        return;
      }
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.error || 'Operation failed.');
      setSuccessMsg(editingId ? 'Category updated cleanly.' : 'New category created.');
      resetForm();
      await onRefresh();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to save category.');
    }
  };

  const handleDelete = async (id) => {
    setErrorMsg('');
    setSuccessMsg('');
    try {
      const res = await fetch(`/api/categories/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.status === 401) {
        onUnauthorized?.();
        return;
      }
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.error || 'Cannot delete category.');
      setSuccessMsg('Category deleted.');
      await onRefresh();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Delete failed.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-xs">
        <h1 className="text-xl sm:text-2xl font-extrabold font-heading text-gray-900">
          Blog Categories ({categories.length})
        </h1>
        <p className="text-xs text-gray-600 mt-1">
          Each category gets an SEO-friendly archive URL (`/blogs/category/slug`) and automatic sitemap inclusion.
        </p>
      </div>

      {errorMsg && <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl">{errorMsg}</div>}
      {successMsg && <div className="p-3 bg-emerald-50 border border-emerald-200 text-[#024b30] text-xs rounded-xl font-semibold">{successMsg}</div>}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form onSubmit={handleSubmit} className="lg:col-span-5 bg-white rounded-2xl border border-gray-200 p-5 shadow-xs space-y-3.5 h-fit">
          <h2 className="text-sm font-extrabold text-gray-900">{editingId ? 'Edit Category' : 'Add New Category'}</h2>
          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">Category Name *</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (!editingId) setSlug(slugifyText(e.target.value));
              }}
              placeholder="e.g., Online MBA Guides"
              className="w-full px-3 py-2 text-xs border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-[#024b30]"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">URL Slug</label>
            <input
              type="text"
              value={slug}
              onChange={(e) => setSlug(slugifyText(e.target.value))}
              placeholder="online-mba-guides"
              className="w-full px-3 py-2 text-xs font-mono border border-gray-300 rounded-lg outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">SEO Description</label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Brief category summary for archive page..."
              className="w-full px-3 py-2 text-xs border border-gray-300 rounded-lg outline-none"
            />
          </div>
          <div className="flex gap-2">
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#024b30] text-white text-xs font-bold rounded-xl cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{editingId ? 'Update Category' : 'Create Category'}</span>
            </button>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="px-3 py-2 bg-gray-100 text-gray-700 text-xs font-bold rounded-xl cursor-pointer"
              >
                Cancel
              </button>
            )}
          </div>
        </form>

        <div className="lg:col-span-7 bg-white rounded-2xl border border-gray-200 shadow-xs overflow-hidden">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-100 border-b border-gray-200">
                <th className="py-3 px-4 font-bold">Category</th>
                <th className="py-3 px-4 font-bold">Posts</th>
                <th className="py-3 px-4 font-bold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {categories.map((c) => (
                <tr key={c.id} className="hover:bg-slate-50">
                  <td className="py-3 px-4">
                    <div className="font-bold text-gray-900">{c.name}</div>
                    <div className="text-[11px] text-gray-500 font-mono">/blogs/category/{c.slug}</div>
                  </td>
                  <td className="py-3 px-4 text-gray-700 font-semibold">
                    {c.publishedCount ?? 0} live ({c.totalCount ?? 0} total)
                  </td>
                  <td className="py-3 px-4 text-right space-x-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(c.id);
                        setName(c.name);
                        setSlug(c.slug);
                        setDescription(c.description || '');
                      }}
                      className="p-1.5 bg-emerald-50 text-[#024b30] rounded-lg cursor-pointer"
                      title="Edit Category"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(c.id)}
                      className="p-1.5 bg-red-50 text-red-700 rounded-lg cursor-pointer"
                      title="Delete Category"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export function AuthorsManagerView({ token, authors, onRefresh, onUnauthorized }) {
  const [name, setName] = useState('');
  const [role, setRole] = useState('Faculty & Academic Advisor');
  const [bio, setBio] = useState('');
  const [email, setEmail] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    try {
      const url = editingId ? `/api/authors/${editingId}` : '/api/authors';
      const method = editingId ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ name, slug: slugifyText(name), role, bio, email }),
      });
      if (res.status === 401) {
        onUnauthorized?.();
        return;
      }
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.error || 'Failed to save author.');
      setSuccessMsg(editingId ? 'Author profile updated.' : 'Author profile created.');
      setName('');
      setRole('Faculty & Academic Advisor');
      setBio('');
      setEmail('');
      setEditingId(null);
      await onRefresh();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to save author.');
    }
  };

  const handleDelete = async (id) => {
    setErrorMsg('');
    try {
      const res = await fetch(`/api/authors/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.error || 'Unable to delete author.');
      setSuccessMsg('Author removed.');
      await onRefresh();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Delete failed.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-xs">
        <h1 className="text-xl sm:text-2xl font-extrabold font-heading text-gray-900">
          Editorial Authors ({authors.length})
        </h1>
        <p className="text-xs text-gray-600 mt-1">Manage E-E-A-T university faculty and editorial contributors.</p>
      </div>

      {errorMsg && <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl">{errorMsg}</div>}
      {successMsg && <div className="p-3 bg-emerald-50 border border-emerald-200 text-[#024b30] text-xs rounded-xl font-semibold">{successMsg}</div>}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form onSubmit={handleSubmit} className="lg:col-span-5 bg-white rounded-2xl border border-gray-200 p-5 shadow-xs space-y-3 h-fit">
          <h2 className="text-sm font-extrabold text-gray-900">{editingId ? 'Edit Author' : 'Add Author Profile'}</h2>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Full Name (e.g., Dr. Kavita Singh)"
            className="w-full px-3 py-2 text-xs border border-gray-300 rounded-lg outline-none"
          />
          <input
            type="text"
            value={role}
            onChange={(e) => setRole(e.target.value)}
            placeholder="Designation / Department"
            className="w-full px-3 py-2 text-xs border border-gray-300 rounded-lg outline-none"
          />
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Optional Faculty Email"
            className="w-full px-3 py-2 text-xs border border-gray-300 rounded-lg outline-none"
          />
          <textarea
            rows={2}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="Short author bio..."
            className="w-full px-3 py-2 text-xs border border-gray-300 rounded-lg outline-none"
          />
          <div className="flex gap-2">
            <button type="submit" className="px-4 py-2 bg-[#024b30] text-white text-xs font-bold rounded-xl cursor-pointer">
              {editingId ? 'Update Author' : 'Add Author'}
            </button>
            {editingId && (
              <button
                type="button"
                onClick={() => {
                  setEditingId(null);
                  setName('');
                  setBio('');
                }}
                className="px-3 py-2 bg-gray-100 text-xs font-bold rounded-xl cursor-pointer"
              >
                Cancel
              </button>
            )}
          </div>
        </form>

        <div className="lg:col-span-7 bg-white rounded-2xl border border-gray-200 shadow-xs overflow-hidden divide-y divide-gray-100">
          {authors.map((a) => (
            <div key={a.id} className="p-4 flex items-start justify-between gap-3">
              <div>
                <div className="text-sm font-bold text-gray-900">{a.name}</div>
                <div className="text-[11px] font-semibold text-[#024b30]">{a.role}</div>
                {a.bio && <p className="text-xs text-gray-600 mt-1">{a.bio}</p>}
                <div className="text-[11px] text-gray-400 mt-1">{a.postCount ?? 0} assigned posts</div>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(a.id);
                    setName(a.name);
                    setRole(a.role || '');
                    setBio(a.bio || '');
                    setEmail(a.email || '');
                  }}
                  className="p-1.5 bg-emerald-50 text-[#024b30] rounded-lg cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(a.id)}
                  className="p-1.5 bg-red-50 text-red-700 rounded-lg cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function MediaLibraryView({ token, mediaList, onRefresh, onUnauthorized }) {
  const [uploading, setUploading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [copiedId, setCopiedId] = useState(null);
  const inputRef = useRef(null);

  const handleUpload = async (file) => {
    if (!file || !token) return;
    setErrorMsg('');
    setUploading(true);
    try {
      const { filename, dataUrl } = await prepareImageForUpload(file);
      const cleanAlt = filename.replace(/\.[^.]+$/, '');
      const res = await fetch('/api/media', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          filename,
          dataUrl,
          altText: cleanAlt,
          titleText: cleanAlt,
        }),
      });
      if (res.status === 401) {
        onUnauthorized?.();
        return;
      }
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.error || 'Upload failed.');
      await onRefresh();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id) => {
    const res = await fetch(`/api/media/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) await onRefresh();
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold font-heading text-gray-900">
            Media Library ({mediaList.length} Cloud Assets)
          </h1>
          <p className="text-xs text-gray-600 mt-0.5">Upload featured blog images (PNG/JPEG/WEBP/GIF, up to 10 MB auto-optimized, permanently saved in cloud storage).</p>
        </div>
        <div>
          <input
            ref={inputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              e.target.value = '';
              if (f) handleUpload(f);
            }}
          />
          <button
            type="button"
            disabled={uploading}
            onClick={() => inputRef.current?.click()}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#024b30] hover:bg-[#013824] text-white text-xs font-bold rounded-xl shadow cursor-pointer disabled:opacity-60"
          >
            <Upload className="w-4 h-4 text-[#f5b318]" />
            <span>{uploading ? 'Uploading...' : 'Upload Image'}</span>
          </button>
        </div>
      </div>

      {errorMsg && <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl">{errorMsg}</div>}

      {mediaList.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-gray-300 p-10 text-center space-y-2">
          <p className="text-sm font-bold text-gray-700">No custom uploaded images in cloud storage yet.</p>
          <p className="text-xs text-gray-500">Click &quot;Upload Image&quot; above to upload blog banners permanently to Supabase Cloud Storage.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {mediaList.map((m) => (
            <div key={m.id} className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-xs flex flex-col">
              <img
                src={m.url}
                alt={m.altText || m.filename}
                onError={(e) => {
                  const imgEl = e.currentTarget;
                  if (imgEl.dataset.fbApplied) return;
                  imgEl.dataset.fbApplied = '1';
                  imgEl.src = '/gla_banner_1.webp';
                }}
                className="w-full h-44 object-cover bg-slate-100"
              />
              <div className="p-4 space-y-2 flex-1 flex flex-col justify-between">
                <div>
                  <div className="text-xs font-bold text-gray-900 truncate">{m.filename}</div>
                  <div className="text-[11px] text-gray-500">{Math.round((m.sizeBytes || 0) / 1024)} KB • Alt: {m.altText || 'None'}</div>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-gray-100">
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(m.url);
                      setCopiedId(m.id);
                      setTimeout(() => setCopiedId(null), 2000);
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-xs font-bold rounded-lg cursor-pointer"
                  >
                    {copiedId === m.id ? <Check className="w-3.5 h-3.5 text-emerald-700" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedId === m.id ? 'Copied URL' : 'Copy URL'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(m.id)}
                    className="p-1.5 bg-red-50 hover:bg-red-100 text-red-700 rounded-lg cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function AdminSettingsView({ token, onUnauthorized }) {
  const [settings, setSettings] = useState({
    cta_enabled: 'true',
    cta_title: '',
    cta_subtitle: '',
    cta_button_text: '',
    cta_default_course: UNIVERSITY_CONFIG.courses[0],
    default_og_image: '/gla_banner_1.webp',
  });
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [adminUsers, setAdminUsers] = useState([]);
  const [ownerManageAllowed, setOwnerManageAllowed] = useState(true);
  const [teamAdminId, setTeamAdminId] = useState('');
  const [teamAdminName, setTeamAdminName] = useState('');
  const [teamAdminPassword, setTeamAdminPassword] = useState('');
  const [recoveryStatus, setRecoveryStatus] = useState({
    loaded: false,
    remainingCount: 0,
    smtpOtpAvailable: false,
    ownerEmail: '',
  });
  const [generatedRecoveryCodes, setGeneratedRecoveryCodes] = useState([]);
  const [isGeneratingCodes, setIsGeneratingCodes] = useState(false);
  const [codesCopied, setCodesCopied] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const loadUsers = () => {
    if (!token) return;
    fetch('/api/admin/users', { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => {
        if (r.status === 403) {
          setOwnerManageAllowed(false);
          return null;
        }
        return r.ok ? r.json() : null;
      })
      .then((d) => {
        if (d?.success && Array.isArray(d.users)) {
          setOwnerManageAllowed(true);
          setAdminUsers(d.users);
        }
      })
      .catch(() => {});
  };

  const loadRecoveryStatus = () => {
    if (!token) return;
    fetch('/api/admin/recovery-codes/status', { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.success) {
          setRecoveryStatus({
            loaded: true,
            remainingCount: Number(d.remainingCount || 0),
            smtpOtpAvailable: Boolean(d.smtpOtpAvailable),
            ownerEmail: d.ownerEmail || '',
          });
        }
      })
      .catch(() => {});
  };

  useEffect(() => {
    fetch('/api/settings')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.success && d.settings) setSettings((prev) => ({ ...prev, ...d.settings }));
      })
      .catch(() => {});
    loadUsers();
    loadRecoveryStatus();
  }, [token]);

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    setStatusMsg('');
    setErrorMsg('');
    try {
      const res = await fetch('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ settings }),
      });
      if (res.status === 401) {
        onUnauthorized?.();
        return;
      }
      if (!res.ok) throw new Error('Could not save settings.');
      setStatusMsg('Global CTA & Blog SEO settings saved.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Save failed.');
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setStatusMsg('');
    setErrorMsg('');
    try {
      const res = await fetch('/api/admin/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ currentPassword, newPassword, newEmail }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || 'Password update failed.');
      setCurrentPassword('');
      setNewPassword('');
      setNewEmail('');
      setStatusMsg('Administrator credentials updated securely.');
      loadUsers();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to update password.');
    }
  };

  const handleAddTeamAdmin = async (e) => {
    e.preventDefault();
    setStatusMsg('');
    setErrorMsg('');
    try {
      const res = await fetch('/api/admin/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          adminId: teamAdminId.trim(),
          displayName: teamAdminName.trim(),
          passcode: teamAdminPassword,
        }),
      });
      if (res.status === 401) {
        onUnauthorized?.();
        return;
      }
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || 'Could not add team administrator.');
      setTeamAdminId('');
      setTeamAdminName('');
      setTeamAdminPassword('');
      setStatusMsg(`Added admin account "${data.user?.adminId}" successfully.`);
      loadUsers();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to add approved user.');
    }
  };

  const handleRevokeTeamAdmin = async (userId, userAdminId) => {
    setStatusMsg('');
    setErrorMsg('');
    try {
      const res = await fetch(`/api/admin/users/${userId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.status === 401) {
        onUnauthorized?.();
        return;
      }
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || 'Could not revoke access.');
      setStatusMsg(`Revoked CMS access for "${userAdminId}".`);
      loadUsers();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to revoke access.');
    }
  };

  const handleGenerateRecoveryCodes = async () => {
    setStatusMsg('');
    setErrorMsg('');
    setIsGeneratingCodes(true);
    try {
      const res = await fetch('/api/admin/recovery-codes/generate', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.status === 401) {
        onUnauthorized?.();
        return;
      }
      const data = await res.json();
      if (!res.ok || !data.success || !Array.isArray(data.codes)) {
        throw new Error(data.error || 'Could not generate Owner Recovery Codes.');
      }
      setGeneratedRecoveryCodes(data.codes);
      setRecoveryStatus((prev) => ({ ...prev, remainingCount: Number(data.remainingCount || data.codes.length) }));
      setStatusMsg(data.message || 'Generated 6 new single-use Owner Recovery Codes.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to generate recovery codes.');
    } finally {
      setIsGeneratingCodes(false);
    }
  };

  const handleCopyRecoveryCodes = async () => {
    if (!generatedRecoveryCodes.length) return;
    try {
      await navigator.clipboard.writeText(generatedRecoveryCodes.join('\n'));
      setCodesCopied(true);
      setTimeout(() => setCodesCopied(false), 2000);
    } catch {
      // Clipboard blocked in non-HTTPS context; user can still copy or download .txt
    }
  };

  const handleDownloadRecoveryCodes = () => {
    if (!generatedRecoveryCodes.length) return;
    const content = [
      'GLA Online University CMS — Owner-Only Password Recovery Codes',
      `Primary Owner Account: ${recoveryStatus.ownerEmail || 'Registered Owner'}`,
      `Generated On: ${new Date().toISOString()}`,
      '',
      'Each code below can be used ONCE on the "Forgot Owner Password?" screen.',
      'Keep this file private. Anyone with these codes cannot use them without knowing your Primary Owner ID.',
      '',
      ...generatedRecoveryCodes.map((c, idx) => `${idx + 1}. ${c}`),
      '',
    ].join('\n');
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'gla-owner-recovery-codes.txt';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-xs">
        <h1 className="text-xl sm:text-2xl font-extrabold font-heading text-gray-900">
          CMS, SEO &amp; Security Settings
        </h1>
      </div>

      {errorMsg && (
        <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl flex items-center gap-2">
          <AlertCircle className="w-4 h-4" /> <span>{errorMsg}</span>
        </div>
      )}
      {statusMsg && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 text-[#024b30] text-xs rounded-xl font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" /> <span>{statusMsg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <form onSubmit={handleSaveSettings} className="bg-white rounded-2xl border border-gray-200 p-5 shadow-xs space-y-3.5">
          <div className="flex items-center gap-2 text-xs font-extrabold uppercase text-[#024b30]">
            <Globe className="w-4 h-4" /> Global Blog CTA &amp; OG Defaults
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">Default CTA Headline</label>
            <input
              type="text"
              value={settings.cta_title}
              onChange={(e) => setSettings((s) => ({ ...s, cta_title: e.target.value }))}
              className="w-full px-3 py-2 text-xs border border-gray-300 rounded-lg outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">Default CTA Button Label</label>
            <input
              type="text"
              value={settings.cta_button_text}
              onChange={(e) => setSettings((s) => ({ ...s, cta_button_text: e.target.value }))}
              className="w-full px-3 py-2 text-xs border border-gray-300 rounded-lg outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">Default Program for Lead Forms</label>
            <select
              value={settings.cta_default_course}
              onChange={(e) => setSettings((s) => ({ ...s, cta_default_course: e.target.value }))}
              className="w-full px-3 py-2 text-xs border border-gray-300 rounded-lg bg-white outline-none"
            >
              {UNIVERSITY_CONFIG.courses.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#024b30] text-white text-xs font-bold rounded-xl cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" /> Save Global Settings
          </button>
        </form>

        <form onSubmit={handleChangePassword} className="bg-white rounded-2xl border border-gray-200 p-5 shadow-xs space-y-3.5">
          <div className="flex items-center gap-2 text-xs font-extrabold uppercase text-[#024b30]">
            <KeyRound className="w-4 h-4" /> Update Admin Credentials
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">Current Password *</label>
            <input
              type="password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-gray-300 rounded-lg outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">New Password (min 8 chars) *</label>
            <input
              type="password"
              required
              minLength={8}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-gray-300 rounded-lg outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">Update Admin ID / Email (Optional)</label>
            <input
              type="text"
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
              placeholder="Leave blank to keep existing ID"
              className="w-full px-3 py-2 text-xs border border-gray-300 rounded-lg outline-none"
            />
          </div>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#024b30] text-white text-xs font-bold rounded-xl cursor-pointer"
          >
            <KeyRound className="w-3.5 h-3.5" /> Update Password
          </button>
        </form>
      </div>

      {/* Owner-Only Password Recovery Keys */}
      {ownerManageAllowed && (
        <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-xs space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs font-extrabold uppercase text-[#024b30]">
                <ShieldCheck className="w-4 h-4" /> Owner-Only Password Recovery Keys
              </div>
              <p className="text-xs text-gray-600">
                Session keys are now managed automatically by the server—no manual <code className="bg-slate-100 px-1 rounded">SESSION_SECRET</code> is needed. Generate 6 one-time personal backup codes below so <strong>only you</strong> can reset your forgotten password anytime.
              </p>
            </div>
            <button
              type="button"
              onClick={handleGenerateRecoveryCodes}
              disabled={isGeneratingCodes}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#024b30] hover:bg-[#013824] disabled:opacity-60 text-white text-xs font-bold rounded-xl cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isGeneratingCodes ? 'animate-spin' : ''}`} />
              <span>
                {isGeneratingCodes
                  ? 'Generating...'
                  : recoveryStatus.remainingCount > 0
                    ? 'Regenerate 6 Recovery Codes'
                    : 'Generate 6 One-Time Recovery Codes'}
              </span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs">
            <span className="px-2.5 py-1 bg-emerald-50 text-[#024b30] font-bold rounded-lg">
              Unused Backup Codes: {recoveryStatus.remainingCount}
            </span>
            <span
              className={`px-2.5 py-1 font-semibold rounded-lg ${
                recoveryStatus.smtpOtpAvailable
                  ? 'bg-emerald-50 text-[#024b30]'
                  : 'bg-slate-100 text-gray-600'
              }`}
            >
              Email OTP: {recoveryStatus.smtpOtpAvailable ? `Active (${recoveryStatus.ownerEmail})` : 'Optional (SMTP not configured — Recovery Codes active)'}
            </span>
          </div>

          {generatedRecoveryCodes.length > 0 && (
            <div className="p-4 bg-emerald-50/60 border border-emerald-200 rounded-xl space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-bold text-[#024b30]">
                  Save or download these single-use codes now — they will not be shown again in plain text:
                </p>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleCopyRecoveryCodes}
                    className="inline-flex items-center gap-1 px-3 py-1.5 bg-white border border-emerald-200 hover:bg-emerald-50 text-[#024b30] text-xs font-bold rounded-lg cursor-pointer"
                  >
                    {codesCopied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{codesCopied ? 'Copied' : 'Copy All'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleDownloadRecoveryCodes}
                    className="inline-flex items-center gap-1 px-3 py-1.5 bg-[#024b30] text-white text-xs font-bold rounded-lg cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download .txt Backup Key File</span>
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
                {generatedRecoveryCodes.map((code) => (
                  <div
                    key={code}
                    className="px-3 py-2 bg-white border border-emerald-200 rounded-lg font-mono text-xs font-bold text-gray-900 text-center tracking-wider select-all"
                  >
                    {code}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Owner-Only Access Control & Approved Users */}
      <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-extrabold text-gray-900">
              Owner Access Control &amp; Approved Users ({adminUsers.length})
            </h2>
            <p className="text-[11px] text-gray-500">
              Only the Primary Owner can enter by default. Another user can access this CMS only after you explicitly grant them permission below.
            </p>
          </div>
        </div>

        {!ownerManageAllowed ? (
          <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-gray-600">
            Only the Primary Owner can grant or revoke CMS access for other users.
          </div>
        ) : (
          <>
            <form onSubmit={handleAddTeamAdmin} className="grid grid-cols-1 md:grid-cols-4 gap-3 pt-1">
              <input
                type="text"
                required
                minLength={3}
                value={teamAdminId}
                onChange={(e) => setTeamAdminId(e.target.value)}
                placeholder="Approved User ID / Email *"
                className="px-3 py-2 text-xs border border-gray-300 rounded-lg outline-none"
              />
              <input
                type="text"
                value={teamAdminName}
                onChange={(e) => setTeamAdminName(e.target.value)}
                placeholder="Full Name"
                className="px-3 py-2 text-xs border border-gray-300 rounded-lg outline-none"
              />
              <input
                type="password"
                required
                minLength={8}
                value={teamAdminPassword}
                onChange={(e) => setTeamAdminPassword(e.target.value)}
                placeholder="Password (min 8 chars) *"
                className="px-3 py-2 text-xs border border-gray-300 rounded-lg outline-none"
              />
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-[#024b30] hover:bg-[#013824] text-white text-xs font-bold rounded-lg cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Grant CMS Access
              </button>
            </form>

            {adminUsers.length > 0 && (
              <div className="divide-y divide-gray-100 border border-gray-100 rounded-xl">
                {adminUsers.map((u) => (
                  <div key={u.id} className="px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs">
                    <div>
                      <span className="font-bold text-gray-900">{u.adminId}</span>
                      {u.displayName && <span className="text-gray-500 ml-2">({u.displayName})</span>}
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 bg-emerald-50 text-[#024b30] font-bold rounded text-[10px] uppercase">
                        {u.role === 'super_admin' ? 'Primary Owner' : 'Approved User'}
                      </span>
                      {u.role !== 'super_admin' && (
                        <button
                          type="button"
                          onClick={() => handleRevokeTeamAdmin(u.id, u.adminId)}
                          className="p-1 bg-red-50 hover:bg-red-100 text-red-700 rounded-md cursor-pointer"
                          title="Revoke CMS access"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
