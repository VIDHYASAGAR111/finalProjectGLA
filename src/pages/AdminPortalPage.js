import React, { useState, useEffect, useCallback } from 'react';
import AdminAuthGate from '../components/admin/AdminAuthGate.js';
import AdminLayout from '../components/admin/AdminLayout.js';
import AdminDashboardView from '../components/admin/AdminDashboardView.js';
import BlogAdminPanel from '../components/admin/BlogAdminPanel.js';
import BlogEditorView from '../components/admin/BlogEditorView.js';
import AdminLeadsView from '../components/admin/AdminLeadsView.js';
import {
  CategoriesManagerView,
  AuthorsManagerView,
  MediaLibraryView,
  AdminSettingsView,
} from '../components/admin/CategoriesAuthorsMediaViews.js';

function resolveSectionFromPath(currentPath = '/admin') {
  const [rawPath, qs = ''] = String(currentPath).split('?');
  const clean = rawPath.replace(/\/$/, '') || '/';
  const params = new URLSearchParams(qs);

  if (clean === '/admin-leads') {
    return params.get('tab') === 'blogs' ? 'blogs' : 'leads';
  }
  if (clean === '/admin/login') return 'login';
  if (clean === '/admin/blogs') return 'blogs';
  if (clean === '/admin/blog-editor') return 'blog-editor';
  if (clean === '/admin/categories') return 'categories';
  if (clean === '/admin/authors') return 'authors';
  if (clean === '/admin/media') return 'media';
  if (clean === '/admin/leads') return 'leads';
  if (clean === '/admin/settings') return 'settings';
  return 'dashboard';
}

export default function AdminPortalPage({ currentPath = '/admin', onNavigate }) {
  const [token, setToken] = useState('');
  const [adminEmail, setAdminEmail] = useState('');
  const [activeSection, setActiveSection] = useState(() => resolveSectionFromPath(currentPath));
  const [editingBlog, setEditingBlog] = useState(null);

  const [categories, setCategories] = useState([]);
  const [authors, setAuthors] = useState([]);
  const [mediaList, setMediaList] = useState([]);

  useEffect(() => {
    const resolved = resolveSectionFromPath(currentPath);
    setActiveSection(resolved);
  }, [currentPath]);

  const loadTaxonomyAndMedia = useCallback(async () => {
    try {
      const [catRes, authRes] = await Promise.all([
        fetch('/api/categories').then((r) => (r.ok ? r.json() : null)),
        fetch('/api/authors').then((r) => (r.ok ? r.json() : null)),
      ]);
      if (catRes?.success) setCategories(catRes.categories || []);
      if (authRes?.success) setAuthors(authRes.authors || []);

      if (token) {
        const medRes = await fetch('/api/media', {
          headers: { Authorization: `Bearer ${token}` },
        }).then((r) => (r.ok ? r.json() : null));
        if (medRes?.success) setMediaList(medRes.media || []);
      }
    } catch {
      // Ignore background taxonomy fetch errors
    }
  }, [token]);

  useEffect(() => {
    if (token) loadTaxonomyAndMedia();
  }, [token, loadTaxonomyAndMedia]);

  const handleNavigateAdmin = (sectionKey, routePath) => {
    if (sectionKey === 'blog-editor') {
      setEditingBlog(null);
    }
    setActiveSection(sectionKey);
    if (routePath) onNavigate(routePath);
  };

  const handleOpenEditBlog = (post) => {
    setEditingBlog(post);
    setActiveSection('blog-editor');
    onNavigate('/admin/blog-editor');
  };

  const handleUnauthorized = () => {
    setToken('');
    setAdminEmail('');
  };

  if (!token) {
    return (
      <AdminAuthGate
        onAuthenticated={(newToken, emailVal) => {
          setToken(newToken);
          setAdminEmail(emailVal || '');
          if (activeSection === 'login') {
            handleNavigateAdmin('dashboard', '/admin');
          }
        }}
        onNavigatePublic={onNavigate}
      />
    );
  }

  return (
    <AdminLayout
      activeSection={activeSection}
      headerTitle={
        activeSection === 'blog-editor'
          ? editingBlog?.id
            ? 'Edit Blog'
            : 'New Blog'
          : undefined
      }
      adminEmail={adminEmail}
      onNavigateAdmin={handleNavigateAdmin}
      onNavigatePublic={onNavigate}
      onLogout={() => {
        setToken('');
        setAdminEmail('');
        onNavigate('/admin/login');
      }}
    >
      {activeSection === 'dashboard' && (
        <AdminDashboardView
          token={token}
          onUnauthorized={handleUnauthorized}
          onNavigateAdmin={handleNavigateAdmin}
          onEditBlog={handleOpenEditBlog}
        />
      )}

      {activeSection === 'blogs' && (
        <BlogAdminPanel
          token={token}
          categories={categories}
          onUnauthorized={handleUnauthorized}
          onNavigatePublic={onNavigate}
          onOpenNewEditor={() => handleNavigateAdmin('blog-editor', '/admin/blog-editor')}
          onOpenEditEditor={handleOpenEditBlog}
        />
      )}

      {activeSection === 'blog-editor' && (
        <BlogEditorView
          token={token}
          initialPost={editingBlog}
          categories={categories}
          authors={authors}
          mediaList={mediaList}
          onRefreshMedia={loadTaxonomyAndMedia}
          onRefreshTaxonomy={loadTaxonomyAndMedia}
          onUnauthorized={handleUnauthorized}
          onBackToList={() => handleNavigateAdmin('blogs', '/admin/blogs')}
          onNavigatePublic={onNavigate}
          onSaved={(savedPost) => setEditingBlog(savedPost)}
        />
      )}

      {activeSection === 'categories' && (
        <CategoriesManagerView
          token={token}
          categories={categories}
          onRefresh={loadTaxonomyAndMedia}
          onUnauthorized={handleUnauthorized}
        />
      )}

      {activeSection === 'authors' && (
        <AuthorsManagerView
          token={token}
          authors={authors}
          onRefresh={loadTaxonomyAndMedia}
          onUnauthorized={handleUnauthorized}
        />
      )}

      {activeSection === 'media' && (
        <MediaLibraryView
          token={token}
          mediaList={mediaList}
          onRefresh={loadTaxonomyAndMedia}
          onUnauthorized={handleUnauthorized}
        />
      )}

      {activeSection === 'leads' && (
        <AdminLeadsView token={token} onUnauthorized={handleUnauthorized} />
      )}

      {activeSection === 'settings' && (
        <AdminSettingsView token={token} onUnauthorized={handleUnauthorized} />
      )}
    </AdminLayout>
  );
}
