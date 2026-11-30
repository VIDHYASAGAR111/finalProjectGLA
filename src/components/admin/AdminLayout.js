import React, { useState } from 'react';
import {
  LayoutDashboard,
  FileText,
  PenSquare,
  FolderTree,
  Users,
  Image as ImageIcon,
  MessageSquare,
  Settings,
  ExternalLink,
  LogOut,
  Menu,
  X,
  ShieldCheck,
  Eye,
  Plus,
} from 'lucide-react';
import GlaLogo from '../common/GlaLogo.js';
import { UNIVERSITY_CONFIG } from '../../lib/constants.js';

const SIDEBAR_ITEMS = [
  { key: 'dashboard', label: 'Dashboard', path: '/admin', icon: LayoutDashboard },
  { key: 'blogs', label: 'All Blogs', path: '/admin/blogs', icon: FileText },
  { key: 'blog-editor', label: 'New Blog', path: '/admin/blog-editor', icon: PenSquare },
  { key: 'categories', label: 'Categories', path: '/admin/categories', icon: FolderTree },
  { key: 'authors', label: 'Authors', path: '/admin/authors', icon: Users },
  { key: 'media', label: 'Media Library', path: '/admin/media', icon: ImageIcon },
  { key: 'leads', label: 'Leads', path: '/admin/leads', icon: MessageSquare },
  { key: 'settings', label: 'Settings', path: '/admin/settings', icon: Settings },
];

const HEADER_TITLES = {
  dashboard: 'Dashboard',
  blogs: 'All Blogs',
  'blog-editor': 'New Blog',
  categories: 'Categories',
  authors: 'Authors',
  media: 'Media Library',
  leads: 'Student Leads (Supabase)',
  settings: 'CMS & Security Settings',
};

export default function AdminLayout({
  activeSection,
  headerTitle,
  onNavigateAdmin,
  onNavigatePublic,
  adminEmail,
  onLogout,
  children,
}) {
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  const handleNav = (item) => {
    setMobileDrawerOpen(false);
    onNavigateAdmin(item.key, item.path);
  };

  const resolvedTitle = headerTitle || HEADER_TITLES[activeSection] || 'Admin CMS';

  const renderSidebarContent = () => (
    <div className="flex flex-col h-full bg-[#013320] text-white">
      <div className="p-5 border-b border-emerald-900/70">
        <GlaLogo variant="compact" />
        <div className="mt-2.5 flex items-center gap-1.5 text-[11px] font-bold text-[#f5b318] uppercase tracking-wider">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>{UNIVERSITY_CONFIG.shortName} CMS</span>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1" aria-label="Admin Navigation">
        {SIDEBAR_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeSection === item.key;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => handleNav(item)}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                isActive
                  ? 'bg-[#f5b318] text-gray-950 font-extrabold shadow-sm'
                  : 'text-emerald-100 hover:bg-emerald-900/60 hover:text-white'
              }`}
            >
              <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-gray-950' : 'text-emerald-300'}`} />
              <span>{item.label}</span>
            </button>
          );
        })}

        <div className="pt-4 mt-4 border-t border-emerald-900/70 space-y-1">
          <button
            type="button"
            onClick={() => {
              setMobileDrawerOpen(false);
              onNavigatePublic('/');
            }}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-emerald-100 hover:bg-emerald-900/60 hover:text-white cursor-pointer"
          >
            <ExternalLink className="w-4 h-4 text-[#f5b318]" />
            <span>View Website</span>
          </button>
          <button
            type="button"
            onClick={onLogout}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-red-200 hover:bg-red-950/60 hover:text-white cursor-pointer"
          >
            <LogOut className="w-4 h-4 text-red-300" />
            <span>Logout</span>
          </button>
        </div>
      </nav>

      {adminEmail && (
        <div className="p-4 border-t border-emerald-900/70 bg-emerald-950/50 text-[11px] text-emerald-200 truncate">
          Signed in: <span className="font-bold text-white">{adminEmail}</span>
        </div>
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-[#f4f6fa] flex flex-col lg:flex-row">
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 border-r border-emerald-950 shadow-xl">
        <div className="sticky top-0 h-screen">{renderSidebarContent()}</div>
      </aside>

      {/* Mobile Top Bar + Drawer */}
      <div className="lg:hidden bg-[#013320] text-white px-4 py-3 flex items-center justify-between border-b border-emerald-900 sticky top-0 z-40">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileDrawerOpen(true)}
            aria-label="Open admin menu"
            className="p-1.5 rounded-lg bg-emerald-900/70 text-white cursor-pointer"
          >
            <Menu className="w-5 h-5" />
          </button>
          <div>
            <div className="text-sm font-extrabold">{UNIVERSITY_CONFIG.name}</div>
            <div className="text-[10px] text-[#f5b318] font-bold uppercase tracking-wider">CMS Admin Panel</div>
          </div>
        </div>
        <button
          type="button"
          onClick={onLogout}
          className="px-2.5 py-1.5 text-xs font-bold bg-red-900/60 text-red-100 rounded-lg cursor-pointer"
        >
          Logout
        </button>
      </div>

      {mobileDrawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="w-68 max-w-[82vw] h-full relative shadow-2xl">
            <button
              type="button"
              onClick={() => setMobileDrawerOpen(false)}
              aria-label="Close admin menu"
              className="absolute top-3 right-3 p-1.5 rounded-full bg-white/10 text-white z-10 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
            {renderSidebarContent()}
          </div>
          <div className="flex-1 bg-black/50" onClick={() => setMobileDrawerOpen(false)} />
        </div>
      )}

      {/* Main Content Area with Exact White CMS Top Header */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 bg-white border-b border-gray-200 px-4 sm:px-7 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-lg sm:text-xl font-extrabold text-gray-900 tracking-tight">
            {resolvedTitle}
          </h1>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => onNavigatePublic('/')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-semibold text-gray-800 bg-white border border-gray-200 hover:bg-gray-50 rounded-lg shadow-2xs cursor-pointer transition-colors"
            >
              <Eye className="w-4 h-4 text-gray-700" />
              <span>View Site</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigateAdmin('blog-editor', '/admin/blog-editor')}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-bold text-white bg-[#dc2626] hover:bg-[#b91c1c] rounded-lg shadow-xs cursor-pointer transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>New Blog</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-7">
          <div className="max-w-7xl mx-auto">{children}</div>
        </main>
      </div>
    </div>
  );
}
