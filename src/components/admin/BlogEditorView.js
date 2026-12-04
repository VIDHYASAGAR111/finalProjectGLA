import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  ArrowLeft,
  Save,
  Eye,
  Upload,
  Image as ImageIcon,
  CheckCircle2,
  AlertCircle,
  ListOrdered,
  Plus,
  Trash2,
  X,
  Code2,
  Search,
  Link2,
  Calendar,
  Folder,
  Tag,
  UserCheck,
  Heading as HeadingIcon,
  Edit3,
  FileText,
  Hourglass,
  Zap,
  Clock,
  Undo2,
  Redo2,
  Bold,
  Italic,
  Underline,
  Strikethrough,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  List,
  Indent,
  Outdent,
  Unlink,
  Table as TableIcon,
  HelpCircle,
  Maximize2,
  Minimize2,
  RemoveFormatting,
  CloudUpload,
  Sparkles,
  ChevronDown,
  ExternalLink,
} from 'lucide-react';
import {
  slugifyText,
  estimateReadTime,
  analyzeOnPageSeo,
  extractContentHeadings,
  inferCourseFromBlog,
  isSafeBlogUrl,
  normalizeBlogLinkUrl,
} from '../../lib/blogSeo.js';
import { UNIVERSITY_CONFIG } from '../../lib/constants.js';
import { prepareImageForUpload } from '../../lib/imageUploadHelper.js';
import { BlogRichContent, FaqAccordion } from '../common/BlogRichContent.js';
import { GlobalEnquiryForm } from '../common/GlobalEnquiryForm.js';

export const EMPTY_BLOG_DRAFT = {
  id: null,
  title: '',
  slug: '',
  category: 'Online MBA',
  categoryId: '',
  author: '',
  authorId: '',
  image: '/gla_banner_1.webp',
  imageAlt: '',
  imageTitle: '',
  readTime: '5 min read',
  date: '',
  status: 'draft',
  scheduledAt: '',
  featured: false,
  excerpt: '',
  content: '',
  seoTitle: '',
  seoDescription: '',
  focusKeyword: '',
  primaryKeyword: '',
  keywords: '',
  canonicalUrl: '',
  noIndex: false,
  ogTitle: '',
  ogDescription: '',
  ogImage: '',
  ctaEnabled: true,
  ctaTitle: 'MBA',
  ctaButtonText: 'Apply Now',
  ctaCourse: '',
  faqs: [],
};

// Safe HTML escaping for structured Markdown -> Visual WYSIWYG conversion
function escapeEditorText(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function sanitizeLeadFormAttr(val = '') {
  return String(val || '')
    .replace(/"/g, "'")
    .replace(/\[/g, '(')
    .replace(/\]/g, ')')
    .replace(/[\r\n]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function parseLeadFormShortcode(line = '') {
  const trimmed = String(line || '').trim();
  if (trimmed === '[APPLY_NOW_CTA]') {
    return {
      headline: 'Get Free Counseling',
      subtext: 'Fill the form and our team will call you back',
      button: 'Apply Now',
    };
  }
  const m = trimmed.match(/^\[LEAD_FORM(?:\s+([^\]]+))?\]$/);
  if (!m) return null;
  const attrStr = m[1] || '';
  const readAttr = (key) => {
    const am = attrStr.match(new RegExp(`${key}="([^"]*)"`, 'i'));
    return am ? am[1].replace(/&quot;/g, '"').trim() : '';
  };
  return {
    headline: readAttr('headline') || 'Get Free Counseling',
    subtext: readAttr('subtext') || 'Fill the form and our team will call you back',
    button: readAttr('button') || 'Apply Now',
  };
}

function buildLeadFormEditorHtml({
  headline = 'Get Free Counseling',
  subtext = 'Fill the form and our team will call you back',
  button = 'Apply Now',
} = {}) {
  const cleanHeadline = sanitizeLeadFormAttr(headline) || 'Get Free Counseling';
  const cleanSubtext = sanitizeLeadFormAttr(subtext) || 'Fill the form and our team will call you back';
  const cleanButton = sanitizeLeadFormAttr(button) || 'Apply Now';

  const eHeadline = escapeEditorText(cleanHeadline);
  const eSubtext = escapeEditorText(cleanSubtext);
  const eButton = escapeEditorText(cleanButton);

  return `
<div
  data-lead-form="true"
  data-headline="${eHeadline}"
  data-subtext="${eSubtext}"
  data-button="${eButton}"
  contenteditable="false"
  class="not-prose"
  style="position:relative;overflow:hidden;background:#0d233f;color:#ffffff;border-radius:14px;padding:28px 24px 24px;margin:16px 0;box-shadow:0 12px 28px rgba(13,35,63,0.18);user-select:none;"
>
  <div style="pointer-events:none;position:absolute;top:-44px;right:-36px;width:168px;height:168px;border-radius:9999px;background:rgba(93,48,108,0.42);"></div>
  <div data-editor-control="true" style="position:absolute;top:10px;left:12px;z-index:20;display:flex;gap:6px;">
    <button type="button" data-edit-lead-form="true" style="background:rgba(255,255,255,0.14);color:#e2e8f0;border:1px solid rgba(255,255,255,0.22);border-radius:6px;padding:3px 9px;font-size:11px;font-weight:700;cursor:pointer;">Edit</button>
    <button type="button" data-remove-lead-form="true" style="background:rgba(220,38,38,0.25);color:#fecaca;border:1px solid rgba(248,113,113,0.35);border-radius:6px;padding:3px 9px;font-size:11px;font-weight:700;cursor:pointer;">Remove</button>
  </div>
  <div style="position:relative;z-index:10;text-align:center;margin-bottom:20px;">
    <div style="font-size:24px;font-weight:800;line-height:1.2;color:#ffffff;margin:0;letter-spacing:-0.01em;">${eHeadline}</div>
    <div style="font-size:13px;color:#cbd5e1;margin-top:6px;line-height:1.45;">${eSubtext}</div>
  </div>
  <div style="position:relative;z-index:10;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin-bottom:12px;">
    <div style="background:#ffffff;color:#64748b;border-radius:8px;padding:11px 14px;font-size:13px;font-weight:500;">Your Name *</div>
    <div style="background:#ffffff;color:#64748b;border-radius:8px;padding:11px 14px;font-size:13px;font-weight:500;">Phone Number *</div>
    <div style="background:#ffffff;color:#64748b;border-radius:8px;padding:11px 14px;font-size:13px;font-weight:500;">Email Address *</div>
    <div style="background:#ffffff;color:#1e293b;border-radius:8px;padding:11px 14px;font-size:13px;font-weight:500;display:flex;align-items:center;justify-content:space-between;"><span>Select Course *</span><span style="font-size:11px;color:#475569;">&#9662;</span></div>
  </div>
  <div style="position:relative;z-index:10;background:#dc2626;color:#ffffff;text-align:center;border-radius:8px;padding:12px 16px;font-size:14px;font-weight:800;">${eButton}</div>
</div>`.trim();
}

function inlineMdToHtml(text = '') {
  return escapeEditorText(text)
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/__([^_]+)__/g, '<u>$1</u>')
    .replace(/\*([^*\n]+)\*/g, '<em>$1</em>')
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_m, label, href) => {
      const cleanHref = String(href || '').replace(/&amp;/g, '&').trim();
      return isSafeBlogUrl(cleanHref)
        ? `<a href="${escapeEditorText(cleanHref)}">${label}</a>`
        : label;
    });
}

// Convert stored structured Markdown/text cleanly to sanitized HTML for visual WYSIWYG editing
function structuredTextToEditorHtml(content = '') {
  const src = String(content || '').trim();
  if (!src) return '<p><br></p>';

  // If raw HTML is stored, strictly strip active tags, event handlers (quoted & unquoted), and unsafe URL schemes
  if (/^\s*<(p|h[1-6]|ul|ol|div|table|blockquote)/i.test(src)) {
    return src
      .replace(/<(script|iframe|object|embed|svg|style|meta|link|base|form)\b[\s\S]*?>[\s\S]*?<\/\1>/gi, '')
      .replace(/<(script|iframe|object|embed|svg|style|meta|link|base|form)\b[^>]*\/?>/gi, '')
      .replace(/\s(?:on[a-z]+|srcdoc)\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
      .replace(/(?:javascript|vbscript|data\s*:\s*text\/html)\s*:/gi, '');
  }

  const lines = src.split(/\r?\n/);
  const out = [];
  let ulItems = [];
  let olItems = [];
  let tableRows = [];

  const flushLists = () => {
    if (ulItems.length) {
      out.push(`<ul>${ulItems.map((i) => `<li>${inlineMdToHtml(i)}</li>`).join('')}</ul>`);
      ulItems = [];
    }
    if (olItems.length) {
      out.push(`<ol>${olItems.map((i) => `<li>${inlineMdToHtml(i)}</li>`).join('')}</ol>`);
      olItems = [];
    }
  };

  const flushTable = () => {
    if (tableRows.length >= 2) {
      const parse = (r) => r.replace(/^\|/, '').replace(/\|$/, '').split('|').map((c) => c.trim());
      const headers = parse(tableRows[0]);
      const bodyRows = tableRows.slice(1).filter((r) => !/^\|?[\s:-]+\|/.test(r)).map(parse);
      out.push(
        `<table><thead><tr>${headers.map((h) => `<th>${inlineMdToHtml(h)}</th>`).join('')}</tr></thead><tbody>${bodyRows
          .map((row) => `<tr>${row.map((c) => `<td>${inlineMdToHtml(c)}</td>`).join('')}</tr>`)
          .join('')}</tbody></table>`
      );
    }
    tableRows = [];
  };

  lines.forEach((line) => {
    const t = line.trim();
    if (!t) {
      flushLists();
      flushTable();
      return;
    }
    if (t.startsWith('|') && t.endsWith('|')) {
      flushLists();
      tableRows.push(t);
      return;
    }
    flushTable();

    const leadFormMeta = parseLeadFormShortcode(t);
    if (leadFormMeta) {
      flushLists();
      out.push(buildLeadFormEditorHtml(leadFormMeta));
      return;
    }
    const h1 = t.match(/^#\s+(.+)$/);
    if (h1) {
      flushLists();
      out.push(`<h1>${inlineMdToHtml(h1[1])}</h1>`);
      return;
    }
    const h2 = t.match(/^##\s+(.+)$/);
    if (h2) {
      flushLists();
      out.push(`<h2>${inlineMdToHtml(h2[1])}</h2>`);
      return;
    }
    const h3 = t.match(/^###\s+(.+)$/);
    if (h3) {
      flushLists();
      out.push(`<h3>${inlineMdToHtml(h3[1])}</h3>`);
      return;
    }
    const h4 = t.match(/^####\s+(.+)$/);
    if (h4) {
      flushLists();
      out.push(`<h4>${inlineMdToHtml(h4[1])}</h4>`);
      return;
    }
    const quote = t.match(/^>\s+(.+)$/);
    if (quote) {
      flushLists();
      out.push(`<blockquote>${inlineMdToHtml(quote[1])}</blockquote>`);
      return;
    }
    const img = t.match(/^!\[([^\]]*)\]\(([^)]+)\)$/);
    if (img && isSafeBlogUrl(img[2])) {
      flushLists();
      out.push(`<p><img src="${escapeEditorText(img[2])}" alt="${escapeEditorText(img[1])}" /></p>`);
      return;
    }
    const ul = t.match(/^[-*]\s+(.+)$/);
    if (ul) {
      if (olItems.length) flushLists();
      ulItems.push(ul[1]);
      return;
    }
    const ol = t.match(/^\d+\.\s+(.+)$/);
    if (ol) {
      if (ulItems.length) flushLists();
      olItems.push(ol[1]);
      return;
    }
    flushLists();
    out.push(`<p>${inlineMdToHtml(t)}</p>`);
  });

  flushLists();
  flushTable();
  return out.join('') || '<p><br></p>';
}

// Convert visual WYSIWYG DOM HTML back into clean structured Markdown/tokens
function editorHtmlToStructuredText(html = '') {
  if (typeof document === 'undefined') return html;
  const container = document.createElement('div');
  container.innerHTML = String(html || '');

  const serializeInline = (node) => {
    if (node.nodeType === 3) return node.textContent || '';
    if (node.nodeType !== 1) return '';
    const tag = node.tagName.toLowerCase();
    const inner = Array.from(node.childNodes).map(serializeInline).join('');
    if (tag === 'br') return '\n';
    if (tag === 'strong' || tag === 'b') {
      const trimmed = inner.trim();
      if (parseLeadFormShortcode(trimmed)) return trimmed;
      return inner ? `**${inner}**` : '';
    }
    if (tag === 'em' || tag === 'i') return inner ? `*${inner}*` : '';
    if (tag === 'u') return inner ? `__${inner}__` : '';
    if (tag === 'code') return inner ? `\`${inner}\`` : '';
    if (tag === 'a') {
      const href = (node.getAttribute('href') || '').trim();
      return isSafeBlogUrl(href) ? `[${inner || href}](${href})` : inner;
    }
    if (tag === 'img') {
      const src = (node.getAttribute('src') || '').trim();
      const alt = (node.getAttribute('alt') || 'Image').trim();
      return isSafeBlogUrl(src) ? `![${alt}](${src})` : '';
    }
    return inner;
  };

  const blocks = [];
  const walkBlock = (node) => {
    if (node.nodeType === 3) {
      const t = (node.textContent || '').trim();
      if (t) blocks.push(t);
      return;
    }
    if (node.nodeType !== 1) return;
    if (node.getAttribute && node.getAttribute('data-lead-form') === 'true') {
      const h = sanitizeLeadFormAttr(node.getAttribute('data-headline') || 'Get Free Counseling');
      const s = sanitizeLeadFormAttr(node.getAttribute('data-subtext') || 'Fill the form and our team will call you back');
      const b = sanitizeLeadFormAttr(node.getAttribute('data-button') || 'Apply Now');
      blocks.push(`[LEAD_FORM headline="${h}" subtext="${s}" button="${b}"]`);
      return;
    }
    const tag = node.tagName.toLowerCase();

    if (tag === 'h1') {
      const txt = Array.from(node.childNodes).map(serializeInline).join('').trim();
      if (txt) blocks.push(`# ${txt}`);
      return;
    }
    if (tag === 'h2') {
      const txt = Array.from(node.childNodes).map(serializeInline).join('').trim();
      if (txt) blocks.push(`## ${txt}`);
      return;
    }
    if (tag === 'h3') {
      const txt = Array.from(node.childNodes).map(serializeInline).join('').trim();
      if (txt) blocks.push(`### ${txt}`);
      return;
    }
    if (tag === 'h4' || tag === 'h5' || tag === 'h6') {
      const txt = Array.from(node.childNodes).map(serializeInline).join('').trim();
      if (txt) blocks.push(`#### ${txt}`);
      return;
    }
    if (tag === 'blockquote') {
      const txt = Array.from(node.childNodes).map(serializeInline).join('').trim();
      if (txt) blocks.push(`> ${txt}`);
      return;
    }
    if (tag === 'ul') {
      const items = Array.from(node.querySelectorAll(':scope > li'))
        .map((li) => `- ${Array.from(li.childNodes).map(serializeInline).join('').trim()}`)
        .filter((s) => s.length > 2);
      if (items.length) blocks.push(items.join('\n'));
      return;
    }
    if (tag === 'ol') {
      const items = Array.from(node.querySelectorAll(':scope > li'))
        .map((li, i) => `${i + 1}. ${Array.from(li.childNodes).map(serializeInline).join('').trim()}`)
        .filter((s) => s.length > 3);
      if (items.length) blocks.push(items.join('\n'));
      return;
    }
    if (tag === 'table') {
      const rows = Array.from(node.querySelectorAll('tr')).map((tr) =>
        Array.from(tr.querySelectorAll('th, td')).map((cell) =>
          Array.from(cell.childNodes).map(serializeInline).join('').replace(/\|/g, '/').trim()
        )
      );
      if (rows.length > 0 && rows[0].length > 0) {
        const hdr = `| ${rows[0].join(' | ')} |`;
        const sep = `| ${rows[0].map(() => '---').join(' | ')} |`;
        const body = rows.slice(1).map((r) => `| ${r.join(' | ')} |`);
        blocks.push([hdr, sep, ...body].join('\n'));
      }
      return;
    }
    if (tag === 'p' || tag === 'div') {
      const hasChildBlocks = Array.from(node.children).some((c) =>
        ['P', 'DIV', 'H1', 'H2', 'H3', 'H4', 'UL', 'OL', 'TABLE', 'BLOCKQUOTE'].includes(c.tagName)
      );
      if (hasChildBlocks) {
        Array.from(node.childNodes).forEach(walkBlock);
      } else {
        const txt = Array.from(node.childNodes).map(serializeInline).join('').trim();
        if (txt) blocks.push(txt);
      }
      return;
    }
    const fallback = serializeInline(node).trim();
    if (fallback) blocks.push(fallback);
  };

  Array.from(container.childNodes).forEach(walkBlock);
  return blocks.join('\n\n');
}

export default function BlogEditorView({
  token,
  initialPost,
  categories = [],
  authors = [],
  mediaList = [],
  onRefreshMedia,
  onRefreshTaxonomy,
  onUnauthorized,
  onBackToList,
  onNavigatePublic,
  onSaved,
}) {
  const [draft, setDraft] = useState(EMPTY_BLOG_DRAFT);
  const [selectedCategories, setSelectedCategories] = useState(['Online MBA']);
  const [slugLocked, setSlugLocked] = useState(false);
  const [slugAvailable, setSlugAvailable] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // UI Modal / Drawer / Interactive states
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [showMediaPicker, setShowMediaPicker] = useState(false);
  const [mediaPickerMode, setMediaPickerMode] = useState('featured');
  const [sourceMode, setSourceMode] = useState(false);
  const [fullscreenEditor, setFullscreenEditor] = useState(false);
  const [showShortcutHelp, setShowShortcutHelp] = useState(false);
  const [showFaqBuilder, setShowFaqBuilder] = useState(false);
  const [showTechSeo, setShowTechSeo] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [showLeadFormModal, setShowLeadFormModal] = useState(false);
  const [editingLeadFormActive, setEditingLeadFormActive] = useState(false);
  const [leadFormInputs, setLeadFormInputs] = useState({
    headline: '',
    subtext: '',
    button: '',
  });
  const [showLinkModal, setShowLinkModal] = useState(false);
  const [linkModalInputs, setLinkModalInputs] = useState({
    text: '',
    url: '',
  });
  const [linkModalError, setLinkModalError] = useState('');
  const [editingLinkActive, setEditingLinkActive] = useState(false);

  // Tags chip input
  const [tagInput, setTagInput] = useState('');
  const [tagList, setTagList] = useState([]);

  // Inline Category / Author creation
  const [addingCat, setAddingCat] = useState(false);
  const [newCatName, setNewCatName] = useState('');
  const [addingAuthor, setAddingAuthor] = useState(false);
  const [newAuthorName, setNewAuthorName] = useState('');

  // Active dropdown menu in TinyMCE-style top strip & controlled block format
  const [openMenu, setOpenMenu] = useState('');
  const [blockMenuOpen, setBlockMenuOpen] = useState(false);
  const [blockFormat, setBlockFormat] = useState('p');

  const fileInputRef = useRef(null);
  const modalFileInputRef = useRef(null);
  const visualEditorRef = useRef(null);
  const sourceTextareaRef = useRef(null);
  const feedbackBannerRef = useRef(null);
  const blockMenuRef = useRef(null);
  const menuBarRef = useRef(null);
  const loadedPostKeyRef = useRef(null);
  const justSavedIdRef = useRef(null);
  const savedRangeRef = useRef(null);
  const latestEditorSelectionRef = useRef(null);
  const savedLinkRangeRef = useRef(null);
  const savedLinkInitialTextRef = useRef('');
  const editingLinkNodeRef = useRef(null);
  const savedSourceSelectionRef = useRef(null);
  const editingLeadFormNodeRef = useRef(null);
  const siteOrigin = typeof window !== 'undefined' ? window.location.origin : '';

  // Initialize draft only when opening a different post (never wipe success banner right after saving)
  useEffect(() => {
    const incomingKey = initialPost?.id ? String(initialPost.id) : 'new';
    if (justSavedIdRef.current && initialPost?.id === justSavedIdRef.current) {
      loadedPostKeyRef.current = incomingKey;
      justSavedIdRef.current = null;
      return;
    }
    justSavedIdRef.current = null;

    if (initialPost) {
      const initialCat = initialPost.category || 'Online MBA';
      const initialTags = Array.isArray(initialPost.tags) && initialPost.tags.length > 0
        ? initialPost.tags
        : String(initialPost.keywords || '')
            .split(',')
            .map((t) => t.trim())
            .filter(Boolean);

      setDraft({
        ...EMPTY_BLOG_DRAFT,
        ...initialPost,
        primaryKeyword: initialPost.primaryKeyword || initialPost.focusKeyword || '',
        faqs: Array.isArray(initialPost.faqs) ? initialPost.faqs : [],
        ctaEnabled: initialPost.ctaEnabled !== false,
      });
      setSelectedCategories([initialCat]);
      setTagList(initialTags);
      setSlugLocked(true);
      setShowFaqBuilder(Array.isArray(initialPost.faqs) && initialPost.faqs.length > 0);
      if (visualEditorRef.current) {
        visualEditorRef.current.innerHTML = structuredTextToEditorHtml(initialPost.content || '');
      }
    } else {
      setDraft(EMPTY_BLOG_DRAFT);
      setSelectedCategories([]);
      setTagList([]);
      setSlugLocked(false);
      setShowFaqBuilder(false);
      if (visualEditorRef.current) {
        visualEditorRef.current.innerHTML = '<p><br></p>';
      }
    }
    loadedPostKeyRef.current = incomingKey;
    setBlockFormat('p');
    setErrorMsg('');
    setSuccessMsg('');
  }, [initialPost]);

  // Keep visual editor populated when switching out of Source Mode
  useEffect(() => {
    if (!sourceMode && visualEditorRef.current) {
      visualEditorRef.current.innerHTML = structuredTextToEditorHtml(draft.content || '');
    }
    setBlockFormat('p');
  }, [sourceMode]);

  // Live duplicate slug validation
  useEffect(() => {
    const cleanSlug = slugifyText(draft.slug);
    if (!token || !cleanSlug) return;
    const timer = setTimeout(() => {
      fetch(`/api/blogs/check-slug?slug=${encodeURIComponent(cleanSlug)}&excludeId=${draft.id || 0}`, {
        headers: { Authorization: `Bearer ${token}` },
      })
        .then((r) => (r.ok ? r.json() : null))
        .then((res) => {
          if (res && typeof res.available === 'boolean') {
            setSlugAvailable(res.available);
          }
        })
        .catch(() => {});
    }, 350);
    return () => clearTimeout(timer);
  }, [draft.slug, draft.id, token]);

  const updateField = (field, value) => {
    setDraft((prev) => {
      const next = { ...prev, [field]: value };
      if (field === 'title' && !slugLocked && !prev.id) {
        next.slug = slugifyText(value);
      }
      if (field === 'title' && (!prev.seoTitle || prev.seoTitle === prev.title.slice(0, 60))) {
        next.seoTitle = value.slice(0, 60);
      }
      if (field === 'content') {
        next.readTime = estimateReadTime(value);
      }
      return next;
    });
  };

  const syncFromVisualEditor = () => {
    if (!visualEditorRef.current) return '';
    const structured = editorHtmlToStructuredText(visualEditorRef.current.innerHTML);
    updateField('content', structured);
    return structured;
  };

  const detectBlockFormat = () => {
    if (sourceMode) {
      const ta = sourceTextareaRef.current;
      const contentStr = String(draft.content || '');
      const pos = ta?.selectionStart ?? 0;
      const lineStart = contentStr.lastIndexOf('\n', Math.max(0, pos - 1)) + 1;
      const nextNl = contentStr.indexOf('\n', pos);
      const line = contentStr.slice(lineStart, nextNl === -1 ? contentStr.length : nextNl).trimStart();
      if (/^####\s/.test(line)) return 'h4';
      if (/^###\s/.test(line)) return 'h3';
      if (/^##\s/.test(line)) return 'h2';
      if (/^#\s/.test(line)) return 'h1';
      if (/^>\s/.test(line)) return 'blockquote';
      return 'p';
    }

    const editorEl = visualEditorRef.current;
    if (!editorEl || typeof window === 'undefined') return 'p';

    let range = null;
    const sel = window.getSelection();
    if (sel && sel.rangeCount > 0) {
      const r = sel.getRangeAt(0);
      if (editorEl.contains(r.commonAncestorContainer)) range = r;
    }
    if (!range && latestEditorSelectionRef.current && editorEl.contains(latestEditorSelectionRef.current.commonAncestorContainer)) {
      range = latestEditorSelectionRef.current;
    }

    if (range) {
      let node = range.startContainer.nodeType === 1 ? range.startContainer : range.startContainer.parentElement;
      while (node && node !== editorEl) {
        const tag = node.tagName ? node.tagName.toLowerCase() : '';
        if (tag === 'h1') return 'h1';
        if (tag === 'h2') return 'h2';
        if (tag === 'h3') return 'h3';
        if (tag === 'h4' || tag === 'h5' || tag === 'h6') return 'h4';
        if (tag === 'blockquote') return 'blockquote';
        if (tag === 'p') return 'p';
        node = node.parentElement;
      }
    }

    try {
      const rawCmd = String(document.queryCommandValue('formatBlock') || '')
        .toLowerCase()
        .replace(/[<>]/g, '')
        .trim();
      if (['h1', 'h2', 'h3', 'h4', 'blockquote', 'p'].includes(rawCmd)) {
        return rawCmd;
      }
    } catch {
      // Ignore queryCommandValue error
    }
    return 'p';
  };

  const refreshBlockFormatIndicator = () => {
    setBlockFormat(detectBlockFormat());
  };

  useEffect(() => {
    if (typeof document === 'undefined') return undefined;
    const handleOutsideClick = (e) => {
      if (blockMenuRef.current && !blockMenuRef.current.contains(e.target)) {
        setBlockMenuOpen(false);
      }
      if (menuBarRef.current && !menuBarRef.current.contains(e.target)) {
        setOpenMenu('');
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const applyBlockFormat = (targetTag) => {
    setOpenMenu('');
    setBlockMenuOpen(false);
    const validTags = new Set(['p', 'h1', 'h2', 'h3', 'h4', 'blockquote']);
    const nextTag = validTags.has(targetTag) ? targetTag : 'p';

    if (sourceMode) {
      const ta = sourceTextareaRef.current;
      const contentStr = String(draft.content || '');
      const pos = ta?.selectionStart ?? contentStr.length;
      const lineStart = contentStr.lastIndexOf('\n', Math.max(0, pos - 1)) + 1;
      const nextNl = contentStr.indexOf('\n', pos);
      const lineEnd = nextNl === -1 ? contentStr.length : nextNl;
      const currentLine = contentStr.slice(lineStart, lineEnd);
      const stripped = currentLine.replace(/^\s*(?:#{1,4}|>)\s*/, '').trimStart();
      const prefixMap = {
        p: '',
        h1: '# ',
        h2: '## ',
        h3: '### ',
        h4: '#### ',
        blockquote: '> ',
      };
      const replacement = `${prefixMap[nextTag]}${stripped || (nextTag === 'p' ? '' : 'Heading Text')}`;
      const nextContent = contentStr.slice(0, lineStart) + replacement + contentStr.slice(lineEnd);
      updateField('content', nextContent);
      setBlockFormat(nextTag);
      setTimeout(() => {
        if (ta) {
          ta.focus();
          const newCursor = lineStart + replacement.length;
          ta.setSelectionRange(newCursor, newCursor);
        }
      }, 0);
      return;
    }

    const editorEl = visualEditorRef.current;
    if (!editorEl || typeof window === 'undefined') return;

    // Capture the active/saved range BEFORE calling editorEl.focus(), because focus() fires onFocus synchronously
    const sel = window.getSelection();
    let activeRange = null;
    if (sel && sel.rangeCount > 0) {
      const cur = sel.getRangeAt(0);
      if (editorEl.contains(cur.commonAncestorContainer)) {
        activeRange = cur.cloneRange();
      }
    }
    if (
      !activeRange &&
      latestEditorSelectionRef.current &&
      editorEl.contains(latestEditorSelectionRef.current.commonAncestorContainer)
    ) {
      activeRange = latestEditorSelectionRef.current.cloneRange();
    }

    editorEl.focus({ preventScroll: true });
    if (sel && activeRange) {
      sel.removeAllRanges();
      sel.addRange(activeRange);
    }

    const BLOCK_TAGS = new Set(['P', 'DIV', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'BLOCKQUOTE']);
    const NON_INLINE_TAGS = new Set([
      ...BLOCK_TAGS,
      'UL',
      'OL',
      'LI',
      'TABLE',
      'THEAD',
      'TBODY',
      'TR',
      'TD',
      'TH',
      'HR',
      'SECTION',
      'ARTICLE',
    ]);

    const findBlockAncestor = (node) => {
      let cur = node?.nodeType === 1 ? node : node?.parentElement;
      while (cur && cur !== editorEl) {
        if (cur.getAttribute?.('data-lead-form') === 'true') return null;
        if (BLOCK_TAGS.has(cur.tagName)) return cur;
        cur = cur.parentElement;
      }
      return null;
    };

    const findClosestLi = (node) => {
      let cur = node?.nodeType === 1 ? node : node?.parentElement;
      while (cur && cur !== editorEl) {
        if (cur.tagName === 'LI') return cur;
        cur = cur.parentElement;
      }
      return null;
    };

    const stripConflictingTypography = (node) => {
      if (!node || node.nodeType !== 1) return;
      node.style?.removeProperty?.('font-size');
      node.style?.removeProperty?.('line-height');
      node.querySelectorAll?.('[style]').forEach((el) => {
        el.style.removeProperty('font-size');
        el.style.removeProperty('line-height');
      });
    };

    const convertBlockNode = (oldBlock, tagName) => {
      const newBlock = document.createElement(tagName);
      if (oldBlock.style?.textAlign) {
        newBlock.style.textAlign = oldBlock.style.textAlign;
      }
      while (oldBlock.firstChild) {
        const child = oldBlock.firstChild;
        stripConflictingTypography(child);
        newBlock.appendChild(child);
      }
      if (!newBlock.textContent?.trim() && !newBlock.querySelector('img, br')) {
        newBlock.innerHTML = '<br>';
      }
      oldBlock.replaceWith(newBlock);
      return newBlock;
    };

    const selectConvertedBlocks = (nodes, collapsed) => {
      if (!sel || !nodes || nodes.length === 0) return;
      const r = document.createRange();
      const first = nodes[0];
      const last = nodes[nodes.length - 1];
      if (collapsed) {
        r.selectNodeContents(last);
        r.collapse(false);
      } else {
        r.setStart(first, 0);
        r.setEnd(last, last.childNodes.length);
      }
      sel.removeAllRanges();
      sel.addRange(r);
      latestEditorSelectionRef.current = r.cloneRange();
    };

    try {
      // Ensure non-empty range or handle empty editor cleanly
      if (!editorEl.firstChild || (!editorEl.textContent?.trim() && editorEl.children.length === 0)) {
        editorEl.innerHTML = '';
        const fresh = document.createElement(nextTag);
        fresh.innerHTML = '<br>';
        editorEl.appendChild(fresh);
        if (sel) {
          const r = document.createRange();
          r.setStart(fresh, 0);
          r.collapse(true);
          sel.removeAllRanges();
          sel.addRange(r);
          latestEditorSelectionRef.current = r.cloneRange();
        }
        syncFromVisualEditor();
        setBlockFormat(nextTag);
        return;
      }

      const rangeToUse = activeRange || (sel && sel.rangeCount > 0 ? sel.getRangeAt(0) : null);
      if (rangeToUse && editorEl.contains(rangeToUse.commonAncestorContainer)) {
        // Handle direct editorEl container ranges (e.g. cursor positioned between child blocks)
        let startNode = rangeToUse.startContainer;
        let endNode = rangeToUse.endContainer;
        if (startNode === editorEl) {
          startNode =
            editorEl.childNodes[rangeToUse.startOffset] ||
            editorEl.childNodes[Math.max(0, rangeToUse.startOffset - 1)] ||
            editorEl.firstChild;
        }
        if (endNode === editorEl) {
          endNode =
            editorEl.childNodes[Math.max(0, rangeToUse.endOffset - 1)] ||
            editorEl.childNodes[rangeToUse.endOffset] ||
            startNode;
        }

        const startBlock = findBlockAncestor(startNode);
        const endBlock = findBlockAncestor(endNode);

        // Case 1: Selection starts/ends inside existing block elements directly under editorEl
        if (startBlock && endBlock && startBlock.parentElement === editorEl && endBlock.parentElement === editorEl) {
          const targets = [];
          let cursorEl = startBlock;
          while (cursorEl) {
            if (BLOCK_TAGS.has(cursorEl.tagName) && cursorEl.getAttribute?.('data-lead-form') !== 'true') {
              targets.push(cursorEl);
            }
            if (cursorEl === endBlock) break;
            cursorEl = cursorEl.nextElementSibling;
          }
          if (targets.length > 0) {
            const converted = targets.map((b) => convertBlockNode(b, nextTag));
            selectConvertedBlocks(converted, rangeToUse.collapsed);
            syncFromVisualEditor();
            setBlockFormat(nextTag);
            return;
          }
        } else if (startBlock) {
          const converted = convertBlockNode(startBlock, nextTag);
          selectConvertedBlocks([converted], rangeToUse.collapsed);
          syncFromVisualEditor();
          setBlockFormat(nextTag);
          return;
        } else {
          // Case 2: Selection inside a list item (<li>) -> unwrap that item cleanly into the target block tag
          const liEl = findClosestLi(startNode);
          const listEl = liEl?.parentElement;
          if (liEl && listEl && (listEl.tagName === 'UL' || listEl.tagName === 'OL') && listEl.parentElement === editorEl) {
            const items = Array.from(listEl.children).filter((ch) => ch.tagName === 'LI');
            const liIdx = items.indexOf(liEl);
            if (liIdx !== -1) {
              const beforeItems = items.slice(0, liIdx);
              const afterItems = items.slice(liIdx + 1);
              const converted = document.createElement(nextTag);
              while (liEl.firstChild) {
                stripConflictingTypography(liEl.firstChild);
                converted.appendChild(liEl.firstChild);
              }
              if (!converted.textContent?.trim() && !converted.querySelector('img, br')) {
                converted.innerHTML = '<br>';
              }

              const parent = listEl.parentElement;
              if (beforeItems.length > 0) {
                const beforeList = document.createElement(listEl.tagName.toLowerCase());
                beforeItems.forEach((it) => beforeList.appendChild(it));
                parent.insertBefore(beforeList, listEl);
              }
              parent.insertBefore(converted, listEl);
              if (afterItems.length > 0) {
                const afterList = document.createElement(listEl.tagName.toLowerCase());
                afterItems.forEach((it) => afterList.appendChild(it));
                parent.insertBefore(afterList, listEl);
              }
              listEl.remove();

              selectConvertedBlocks([converted], rangeToUse.collapsed);
              syncFromVisualEditor();
              setBlockFormat(nextTag);
              return;
            }
          }

          // Case 3: Text node or inline node sitting directly inside visualEditorRef (no block wrapper yet)
          const directNodes = Array.from(editorEl.childNodes);
          const findDirectChild = (node) => {
            let cur = node;
            while (cur && cur !== editorEl && cur.parentNode !== editorEl) {
              cur = cur.parentNode;
            }
            return cur && cur.parentNode === editorEl ? cur : null;
          };
          const isInlineDirectNode = (n) =>
            Boolean(n) &&
            (n.nodeType === 3 || (n.nodeType === 1 && !NON_INLINE_TAGS.has(n.tagName) && n.tagName !== 'BR'));

          const anchorDirect = findDirectChild(startNode);
          if (isInlineDirectNode(anchorDirect)) {
            const idx = directNodes.indexOf(anchorDirect);
            if (idx !== -1) {
              let startIdx = idx;
              let endIdx = idx;
              while (startIdx > 0 && isInlineDirectNode(directNodes[startIdx - 1])) {
                startIdx--;
              }
              while (endIdx < directNodes.length - 1 && isInlineDirectNode(directNodes[endIdx + 1])) {
                endIdx++;
              }
              const newBlock = document.createElement(nextTag);
              const firstDirect = directNodes[startIdx];
              editorEl.insertBefore(newBlock, firstDirect);
              for (let i = startIdx; i <= endIdx; i++) {
                stripConflictingTypography(directNodes[i]);
                newBlock.appendChild(directNodes[i]);
              }
              selectConvertedBlocks([newBlock], rangeToUse.collapsed);
              syncFromVisualEditor();
              setBlockFormat(nextTag);
              return;
            }
          }
        }
      }

      // Final fallback via execCommand
      document.execCommand('formatBlock', false, `<${nextTag}>`);
    } catch {
      try {
        document.execCommand('formatBlock', false, nextTag);
      } catch {
        // Ignore unsupported browser command
      }
    }

    syncFromVisualEditor();
    setBlockFormat(nextTag);
  };

  const execEditorCmd = (cmd, val = null) => {
    setOpenMenu('');
    setBlockMenuOpen(false);
    if (cmd === 'formatBlock' && val) {
      applyBlockFormat(String(val).replace(/[<>]/g, '').toLowerCase());
      return;
    }
    if (sourceMode) {
      const map = {
        bold: '**SELECTED**',
        italic: '*SELECTED*',
        underline: '__SELECTED__',
        insertUnorderedList: '\n- List item\n',
        insertOrderedList: '\n1. Numbered step\n',
      };
      if (map[cmd]) insertTokenIntoEditor(map[cmd]);
      return;
    }

    const editorEl = visualEditorRef.current;
    const savedBeforeFocus =
      latestEditorSelectionRef.current && editorEl?.contains(latestEditorSelectionRef.current.commonAncestorContainer)
        ? latestEditorSelectionRef.current.cloneRange()
        : null;

    editorEl?.focus({ preventScroll: true });
    const sel = window.getSelection();
    if (sel && savedBeforeFocus) {
      sel.removeAllRanges();
      sel.addRange(savedBeforeFocus);
    }
    try {
      document.execCommand(cmd, false, val);
      syncFromVisualEditor();
      captureVisualSelection();
      refreshBlockFormatIndicator();
    } catch {
      // Ignore unsupported command
    }
  };

  const insertTokenIntoEditor = (snippet) => {
    setOpenMenu('');
    if (sourceMode) {
      const ta = sourceTextareaRef.current;
      if (!ta) {
        updateField('content', draft.content ? `${draft.content}\n\n${snippet}` : snippet);
        return;
      }
      const start = ta.selectionStart ?? draft.content.length;
      const end = ta.selectionEnd ?? draft.content.length;
      const selected = draft.content.slice(start, end);
      const wrapped = snippet.includes('SELECTED') ? snippet.replace('SELECTED', selected || 'Text') : snippet;
      updateField('content', draft.content.slice(0, start) + wrapped + draft.content.slice(end));
      return;
    }

    visualEditorRef.current?.focus();
    const htmlChunk = structuredTextToEditorHtml(snippet);
    try {
      document.execCommand('insertHTML', false, htmlChunk);
    } catch {
      if (visualEditorRef.current) {
        visualEditorRef.current.innerHTML += htmlChunk;
      }
    }
    syncFromVisualEditor();
    refreshBlockFormatIndicator();
  };

  const captureVisualSelection = () => {
    if (typeof window === 'undefined') return null;
    if (sourceMode) {
      setBlockFormat(detectBlockFormat());
      return null;
    }
    if (!visualEditorRef.current) return null;
    const sel = window.getSelection();
    if (sel && sel.rangeCount > 0) {
      const range = sel.getRangeAt(0);
      if (visualEditorRef.current.contains(range.commonAncestorContainer)) {
        const cloned = range.cloneRange();
        latestEditorSelectionRef.current = cloned;
        refreshBlockFormatIndicator();
        return cloned;
      }
    }
    refreshBlockFormatIndicator();
    return latestEditorSelectionRef.current;
  };

  useEffect(() => {
    if (typeof document === 'undefined') return undefined;
    const onSelectionChange = () => {
      if (sourceMode) {
        if (document.activeElement === sourceTextareaRef.current) {
          setBlockFormat(detectBlockFormat());
        }
        return;
      }
      if (!visualEditorRef.current) return;
      const sel = window.getSelection();
      if (!sel || sel.rangeCount === 0) return;
      const range = sel.getRangeAt(0);
      if (visualEditorRef.current.contains(range.commonAncestorContainer)) {
        latestEditorSelectionRef.current = range.cloneRange();
        refreshBlockFormatIndicator();
      }
    };
    document.addEventListener('selectionchange', onSelectionChange);
    return () => document.removeEventListener('selectionchange', onSelectionChange);
  }, [sourceMode, draft.content]);

  const handleInsertLink = () => {
    setOpenMenu('');
    setLinkModalError('');
    editingLinkNodeRef.current = null;
    setEditingLinkActive(false);

    if (sourceMode) {
      const ta = sourceTextareaRef.current;
      const start = ta?.selectionStart ?? draft.content.length;
      const end = ta?.selectionEnd ?? draft.content.length;
      const selected = draft.content.slice(start, end);
      savedSourceSelectionRef.current = { start, end };
      savedLinkInitialTextRef.current = selected;
      setLinkModalInputs({
        text: selected,
        url: '',
      });
      setShowLinkModal(true);
      return;
    }

    const activeRange = captureVisualSelection();
    let initialText = '';
    let initialUrl = '';

    if (activeRange && visualEditorRef.current?.contains(activeRange.commonAncestorContainer)) {
      savedLinkRangeRef.current = activeRange.cloneRange();
      const baseNode =
        activeRange.startContainer.nodeType === 1
          ? activeRange.startContainer
          : activeRange.startContainer.parentElement;
      const existingAnchor = baseNode?.closest ? baseNode.closest('a') : null;
      if (existingAnchor && visualEditorRef.current.contains(existingAnchor)) {
        editingLinkNodeRef.current = existingAnchor;
        setEditingLinkActive(true);
        initialText = existingAnchor.textContent || '';
        initialUrl = existingAnchor.getAttribute('href') || '';
      } else {
        initialText = activeRange.toString();
      }
    } else {
      savedLinkRangeRef.current = null;
    }

    savedLinkInitialTextRef.current = initialText;
    setLinkModalInputs({
      text: initialText,
      url: initialUrl,
    });
    setShowLinkModal(true);
  };

  const handleConfirmLinkInsert = (e) => {
    e.preventDefault();
    setLinkModalError('');
    const normalizedUrl = normalizeBlogLinkUrl(linkModalInputs.url);
    if (!normalizedUrl) {
      setLinkModalError('Please enter a valid URL starting with https://, http://, or / (e.g. /program/online-mba).');
      return;
    }
    const desiredText = linkModalInputs.text.trim();

    if (sourceMode) {
      const pos = savedSourceSelectionRef.current || {
        start: draft.content.length,
        end: draft.content.length,
      };
      const label = desiredText || normalizedUrl;
      const snippet = `[${label}](${normalizedUrl})`;
      const nextContent = draft.content.slice(0, pos.start) + snippet + draft.content.slice(pos.end);
      updateField('content', nextContent);
      savedSourceSelectionRef.current = null;
      setShowLinkModal(false);
      return;
    }

    const editorEl = visualEditorRef.current;
    if (!editorEl) {
      setShowLinkModal(false);
      return;
    }

    editorEl.focus();

    if (editingLinkNodeRef.current && editorEl.contains(editingLinkNodeRef.current)) {
      const anchorEl = editingLinkNodeRef.current;
      anchorEl.setAttribute('href', normalizedUrl);
      if (desiredText && desiredText !== (anchorEl.textContent || '').trim()) {
        anchorEl.textContent = desiredText;
      } else if (!anchorEl.textContent?.trim()) {
        anchorEl.textContent = normalizedUrl;
      }
      editingLinkNodeRef.current = null;
      syncFromVisualEditor();
      setShowLinkModal(false);
      return;
    }

    const range = savedLinkRangeRef.current;
    const anchorEl = document.createElement('a');
    anchorEl.setAttribute('href', normalizedUrl);

    if (range && editorEl.contains(range.commonAncestorContainer)) {
      const hadSelection = !range.collapsed;
      const extractedStr = range.toString();
      const sel = window.getSelection();

      if (hadSelection && (!desiredText || desiredText === savedLinkInitialTextRef.current || desiredText === extractedStr)) {
        const frag = range.extractContents();
        frag.querySelectorAll?.('a').forEach((nested) => {
          const textNode = document.createTextNode(nested.textContent || '');
          nested.replaceWith(textNode);
        });
        anchorEl.appendChild(frag);
        if (!anchorEl.textContent?.trim()) {
          anchorEl.textContent = desiredText || normalizedUrl;
        }
        range.insertNode(anchorEl);
      } else {
        range.deleteContents();
        anchorEl.textContent = desiredText || extractedStr || normalizedUrl;
        range.insertNode(anchorEl);
      }

      if (sel) {
        const afterRange = document.createRange();
        afterRange.setStartAfter(anchorEl);
        afterRange.collapse(true);
        sel.removeAllRanges();
        sel.addRange(afterRange);
        latestEditorSelectionRef.current = afterRange.cloneRange();
      }
    } else {
      anchorEl.textContent = desiredText || normalizedUrl;
      const lastBlock = editorEl.lastElementChild;
      if (lastBlock && ['P', 'DIV'].includes(lastBlock.tagName)) {
        lastBlock.appendChild(document.createTextNode(' '));
        lastBlock.appendChild(anchorEl);
      } else {
        const p = document.createElement('p');
        p.appendChild(anchorEl);
        editorEl.appendChild(p);
      }
    }

    savedLinkRangeRef.current = null;
    syncFromVisualEditor();
    setShowLinkModal(false);
  };

  const handleRemoveLink = () => {
    setOpenMenu('');
    if (sourceMode) return;
    const editorEl = visualEditorRef.current;
    if (!editorEl) return;
    editorEl.focus();
    const activeRange = captureVisualSelection();
    if (activeRange && editorEl.contains(activeRange.commonAncestorContainer)) {
      const baseNode =
        activeRange.startContainer.nodeType === 1
          ? activeRange.startContainer
          : activeRange.startContainer.parentElement;
      const anchor = baseNode?.closest ? baseNode.closest('a') : null;
      if (anchor && editorEl.contains(anchor)) {
        const frag = document.createDocumentFragment();
        while (anchor.firstChild) frag.appendChild(anchor.firstChild);
        anchor.replaceWith(frag);
        syncFromVisualEditor();
        return;
      }
    }
    execEditorCmd('unlink');
  };

  const handleInsertTable = () => {
    insertTokenIntoEditor('\n| Parameter | Details |\n| --- | --- |\n| Duration | 2 Years (4 Semesters) |\n| Eligibility | Graduation 50% |\n');
  };

  const handleInsertLeadForm = (existingNode = null) => {
    setOpenMenu('');
    if (existingNode && existingNode.nodeType === 1) {
      editingLeadFormNodeRef.current = existingNode;
      setEditingLeadFormActive(true);
      setLeadFormInputs({
        headline: existingNode.getAttribute('data-headline') || '',
        subtext: existingNode.getAttribute('data-subtext') || '',
        button: existingNode.getAttribute('data-button') || '',
      });
    } else {
      editingLeadFormNodeRef.current = null;
      setEditingLeadFormActive(false);
      savedRangeRef.current = null;
      if (!sourceMode && typeof window !== 'undefined' && visualEditorRef.current) {
        const sel = window.getSelection();
        if (sel && sel.rangeCount > 0) {
          const r = sel.getRangeAt(0);
          if (visualEditorRef.current.contains(r.commonAncestorContainer)) {
            savedRangeRef.current = r.cloneRange();
          }
        }
      }
      setLeadFormInputs({
        headline: '',
        subtext: '',
        button: '',
      });
    }
    setShowLeadFormModal(true);
  };

  const handleConfirmLeadFormInsert = (e) => {
    e.preventDefault();
    const headline = sanitizeLeadFormAttr(leadFormInputs.headline) || 'Get Free Counseling';
    const subtext = sanitizeLeadFormAttr(leadFormInputs.subtext) || 'Fill the form and our team will call you back';
    const button = sanitizeLeadFormAttr(leadFormInputs.button) || 'Apply Now';

    setDraft((prev) => ({
      ...prev,
      ctaEnabled: true,
      ctaTitle: headline,
      ctaButtonText: button,
    }));

    const shortcode = `[LEAD_FORM headline="${headline}" subtext="${subtext}" button="${button}"]`;

    if (editingLeadFormNodeRef.current && visualEditorRef.current?.contains(editingLeadFormNodeRef.current)) {
      const wrapper = document.createElement('div');
      wrapper.innerHTML = buildLeadFormEditorHtml({ headline, subtext, button });
      const replacementNode = wrapper.firstElementChild;
      if (replacementNode) {
        editingLeadFormNodeRef.current.replaceWith(replacementNode);
      }
      editingLeadFormNodeRef.current = null;
      syncFromVisualEditor();
    } else if (sourceMode) {
      insertTokenIntoEditor(`\n\n${shortcode}\n\n`);
    } else if (visualEditorRef.current) {
      const editorEl = visualEditorRef.current;
      const wrapper = document.createElement('div');
      wrapper.innerHTML = `${buildLeadFormEditorHtml({ headline, subtext, button })}<p><br></p>`;
      const nodes = Array.from(wrapper.childNodes);
      const leadCardEl = nodes.find((n) => n.nodeType === 1 && n.getAttribute('data-lead-form') === 'true');

      const range = savedRangeRef.current;
      if (range && editorEl.contains(range.commonAncestorContainer)) {
        range.deleteContents();
        const frag = document.createDocumentFragment();
        nodes.forEach((n) => frag.appendChild(n));
        range.insertNode(frag);
      } else {
        nodes.forEach((n) => editorEl.appendChild(n));
      }
      savedRangeRef.current = null;
      syncFromVisualEditor();
      if (leadCardEl && typeof leadCardEl.scrollIntoView === 'function') {
        leadCardEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    }

    setShowLeadFormModal(false);
    setSuccessMsg('Lead Capture Form added to Blog Content. All form submissions save directly to Supabase.');
  };

  const applyFeaturedImage = (nextUrl, altFallback = '', titleFallback = '') => {
    setDraft((prev) => {
      const shouldSyncOg =
        !prev.ogImage ||
        prev.ogImage === prev.image ||
        prev.ogImage === '/gla_banner_1.webp' ||
        /^\/api\/media\//i.test(prev.ogImage) ||
        prev.ogImage.includes('images.unsplash.com/');
      return {
        ...prev,
        image: nextUrl,
        ogImage: shouldSyncOg ? nextUrl : prev.ogImage,
        imageAlt: prev.imageAlt || altFallback || prev.title,
        imageTitle: prev.imageTitle || titleFallback || prev.title,
      };
    });
  };

  const insertImageIntoContent = (imgUrl, altText = 'Blog illustration') => {
    const cleanAlt = String(altText || 'Blog illustration').replace(/[[\]]/g, '').trim() || 'Blog illustration';
    if (sourceMode) {
      insertTokenIntoEditor(`\n\n![${cleanAlt}](${imgUrl})\n\n`);
      return;
    }
    const editorEl = visualEditorRef.current;
    if (editorEl) {
      const savedRange =
        latestEditorSelectionRef.current && editorEl.contains(latestEditorSelectionRef.current.commonAncestorContainer)
          ? latestEditorSelectionRef.current.cloneRange()
          : null;
      editorEl.focus({ preventScroll: true });
      const sel = window.getSelection();
      if (sel && savedRange) {
        sel.removeAllRanges();
        sel.addRange(savedRange);
      }
      const p = document.createElement('p');
      const img = document.createElement('img');
      img.setAttribute('src', imgUrl);
      img.setAttribute('alt', cleanAlt);
      p.appendChild(img);
      if (sel && sel.rangeCount > 0 && editorEl.contains(sel.getRangeAt(0).commonAncestorContainer)) {
        const range = sel.getRangeAt(0);
        range.deleteContents();
        range.insertNode(p);
      } else {
        editorEl.appendChild(p);
      }
      syncFromVisualEditor();
      refreshBlockFormatIndicator();
    }
  };

  const openMediaPicker = (mode = 'featured') => {
    setOpenMenu('');
    setMediaPickerMode(mode);
    setShowMediaPicker(true);
    onRefreshMedia?.();
  };

  const handleUploadImageFile = async (file, targetMode = 'featured') => {
    if (!file || !token) return;
    setErrorMsg('');
    setUploadingImage(true);
    try {
      const { filename, dataUrl } = await prepareImageForUpload(file);
      const res = await fetch('/api/media', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          filename,
          dataUrl,
          altText: draft.imageAlt || draft.title || filename.replace(/\.[^.]+$/, ''),
          titleText: draft.imageTitle || draft.title || filename.replace(/\.[^.]+$/, ''),
        }),
      });
      if (res.status === 401) {
        onUnauthorized?.();
        return;
      }
      const json = await res.json();
      if (!res.ok || !json.success || !json.media?.url) {
        throw new Error(json.error || 'Upload failed.');
      }

      const fallbackAlt = draft.title || filename.replace(/\.[^.]+$/, '');
      if (targetMode === 'content') {
        insertImageIntoContent(json.media.url, json.media.altText || fallbackAlt);
        setShowMediaPicker(false);
        setSuccessMsg('Image uploaded to cloud storage & inserted into blog content! Click Publish/Update to save.');
      } else {
        applyFeaturedImage(json.media.url, fallbackAlt, fallbackAlt);
        setShowMediaPicker(false);
        setSuccessMsg(
          draft.id
            ? 'New feature image uploaded permanently to cloud storage! Click "Publish" / "Update" button on the right to save it on this post.'
            : 'Feature image uploaded & saved permanently to cloud Media Library.'
        );
      }
      onRefreshMedia?.();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to upload image.');
    } finally {
      setUploadingImage(false);
    }
  };

  const toggleCategory = (catName) => {
    setSelectedCategories((prev) => {
      const exists = prev.includes(catName);
      const next = exists ? prev.filter((c) => c !== catName) : [...prev, catName];
      updateField('category', next[0] || catName);
      return next;
    });
  };

  const handleCreateCategoryInline = async (e) => {
    e.preventDefault();
    const clean = newCatName.trim();
    if (!clean || !token) return;
    try {
      const res = await fetch('/api/categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ name: clean }),
      });
      if (res.ok) {
        setNewCatName('');
        setAddingCat(false);
        setSelectedCategories((prev) => (prev.includes(clean) ? prev : [...prev, clean]));
        updateField('category', clean);
        await onRefreshTaxonomy?.();
      }
    } catch {
      // Ignore error
    }
  };

  const handleCreateAuthorInline = async (e) => {
    e.preventDefault();
    const clean = newAuthorName.trim();
    if (!clean || !token) return;
    try {
      const res = await fetch('/api/authors', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ name: clean, role: 'Editorial Contributor' }),
      });
      if (res.ok) {
        setNewAuthorName('');
        setAddingAuthor(false);
        updateField('author', clean);
        await onRefreshTaxonomy?.();
      }
    } catch {
      // Ignore error
    }
  };

  const commitTag = (rawVal) => {
    const clean = String(rawVal || '').replace(/,/g, '').trim();
    if (!clean) return;
    setTagList((prev) => {
      if (prev.some((t) => t.toLowerCase() === clean.toLowerCase())) return prev;
      const next = [...prev, clean];
      updateField('keywords', next.join(', '));
      return next;
    });
    setTagInput('');
  };

  const removeTag = (tag) => {
    setTagList((prev) => {
      const next = prev.filter((t) => t !== tag);
      updateField('keywords', next.join(', '));
      return next;
    });
  };

  const showFeedbackError = (msg) => {
    setErrorMsg(msg);
    setSuccessMsg('');
    setTimeout(() => {
      feedbackBannerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 50);
  };

  const handleSave = async (statusOverride) => {
    if (!token) {
      showFeedbackError('Admin session expired. Please sign in again.');
      onUnauthorized?.();
      return;
    }
    setErrorMsg('');
    setSuccessMsg('');

    // Always capture the latest visual DOM content directly before validating & saving
    const liveContent =
      !sourceMode && visualEditorRef.current
        ? editorHtmlToStructuredText(visualEditorRef.current.innerHTML)
        : String(draft.content || '');

    if (!sourceMode && liveContent !== draft.content) {
      updateField('content', liveContent);
    }

    const targetStatus = statusOverride || draft.status || 'draft';
    if (draft.title.trim().length < 4) {
      showFeedbackError('Blog Title (H1) must be at least 4 characters.');
      return;
    }
    if (liveContent.trim().length < 20) {
      showFeedbackError('Blog Content must be at least 20 characters.');
      return;
    }
    if (!slugAvailable) {
      showFeedbackError('URL slug is already in use by another post. Please modify the slug.');
      return;
    }
    if (targetStatus === 'scheduled' && !draft.scheduledAt) {
      showFeedbackError('Please select a Schedule Date & Time in Publish Settings before scheduling.');
      return;
    }

    const activeCategory = selectedCategories[0] || draft.category || 'Online MBA';
    const combinedKeywords = tagList.length > 0 ? tagList.join(', ') : draft.keywords;
    const resolvedFocus = draft.focusKeyword || draft.primaryKeyword || '';
    const resolvedSlug = slugifyText(draft.slug || draft.title);

    setSaving(true);
    try {
      const isEdit = Boolean(draft.id);
      const url = isEdit ? `/api/blogs/${draft.id}` : '/api/blogs';
      const method = isEdit ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...draft,
          content: liveContent,
          readTime: estimateReadTime(liveContent),
          category: activeCategory,
          keywords: combinedKeywords,
          focusKeyword: resolvedFocus,
          author: draft.author || 'GLA Online Academic Editorial',
          status: targetStatus,
          slug: resolvedSlug,
        }),
      });
      if (res.status === 401) {
        showFeedbackError('Admin session expired. Please sign in again.');
        onUnauthorized?.();
        return;
      }

      const rawText = await res.text();
      let data = null;
      try {
        data = rawText ? JSON.parse(rawText) : null;
      } catch {
        data = null;
      }

      if (!res.ok || !data?.success || !data?.post) {
        throw new Error(
          data?.error || `Failed to save blog post (HTTP ${res.status}).`
        );
      }

      justSavedIdRef.current = data.post.id;
      setDraft((prev) => ({ ...prev, ...data.post }));
      setSuccessMsg(
        targetStatus === 'published'
          ? `Blog published live on website! Live URL: /blogs/${data.post.slug}`
          : targetStatus === 'scheduled'
            ? `Scheduled for publishing at ${draft.scheduledAt}.`
            : `Saved as ${targetStatus}.`
      );
      onSaved?.(data.post);
      setTimeout(() => {
        feedbackBannerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }, 50);
    } catch (err) {
      showFeedbackError(err instanceof Error ? err.message : 'Could not save blog post.');
    } finally {
      setSaving(false);
    }
  };

  const addFaqRow = () => {
    setShowFaqBuilder(true);
    updateField('faqs', [...(draft.faqs || []), { question: '', answer: '' }]);
  };

  const updateFaqRow = (idx, key, val) => {
    const next = (draft.faqs || []).map((item, i) => (i === idx ? { ...item, [key]: val } : item));
    updateField('faqs', next);
  };

  const removeFaqRow = (idx) => {
    updateField('faqs', (draft.faqs || []).filter((_, i) => i !== idx));
  };

  const seoReport = useMemo(() => analyzeOnPageSeo(draft), [draft]);
  const tocPreview = useMemo(() => extractContentHeadings(draft.content), [draft.content]);
  const wordCount = useMemo(() => {
    const stripped = String(draft.content || '').replace(/[#*_`>|[\]-]/g, ' ').trim();
    return stripped ? stripped.split(/\s+/).length : 0;
  }, [draft.content]);

  const categoryChoices = useMemo(() => {
    const names = categories.length > 0
      ? categories.map((c) => c.name)
      : ['Career Guidance', 'Education News', 'Online BBA', 'Online BCA', 'Online MBA', 'Online MCA', 'University News'];
    return Array.from(new Set(names));
  }, [categories]);

  const metaTitleLen = (draft.seoTitle || '').length;
  const metaDescLen = (draft.seoDescription || '').length;
  const hasInlineLeadForm = /\[LEAD_FORM(?:\s|\])/.test(String(draft.content || ''));

  return (
    <div className="space-y-5">
      {/* Sub-Header Action Bar (Matches Screenshot 1-5: <- All Blogs  Not saved yet | Save Draft  Submit for Review  Publish) */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-1">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onBackToList}
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-gray-600 hover:text-gray-900 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>All Blogs</span>
          </button>
          <span className="text-xs text-gray-400">
            {draft.id ? `Saved (${draft.status})` : 'Not saved yet'}
          </span>
          <button
            type="button"
            onClick={() => setShowPreviewModal(true)}
            className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold bg-white border border-gray-200 hover:bg-gray-50 text-gray-700 rounded-md cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Preview</span>
          </button>
          {draft.status === 'published' && draft.slug && (
            <button
              type="button"
              onClick={() => onNavigatePublic?.(`/blogs/${draft.slug}`)}
              className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-bold bg-emerald-50 border border-emerald-200 hover:bg-emerald-100 text-[#024b30] rounded-md cursor-pointer"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>View Live</span>
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={saving}
            onClick={() => handleSave('draft')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-semibold bg-white border border-gray-300 hover:bg-gray-50 text-gray-800 rounded-lg shadow-2xs cursor-pointer disabled:opacity-60"
          >
            <FileText className="w-3.5 h-3.5 text-gray-700" />
            <span>Save Draft</span>
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => handleSave('pending')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-bold bg-white border-2 border-amber-400 hover:bg-amber-50 text-amber-700 rounded-lg cursor-pointer disabled:opacity-60"
          >
            <Hourglass className="w-3.5 h-3.5 text-amber-600" />
            <span>Submit for Review</span>
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => handleSave('published')}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-bold bg-[#dc2626] hover:bg-[#b91c1c] text-white rounded-lg shadow-xs cursor-pointer disabled:opacity-60"
          >
            <Save className="w-3.5 h-3.5" />
            <span>{saving ? 'Saving...' : draft.id && draft.status === 'published' ? 'Update' : 'Publish'}</span>
          </button>
        </div>
      </div>

      <div ref={feedbackBannerRef}>
        {errorMsg && (
          <div className="p-3.5 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl flex items-center gap-2 font-medium">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {successMsg && (
          <div className="p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs rounded-xl flex flex-wrap items-center justify-between gap-2 font-semibold">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-700" />
              <span>{successMsg}</span>
            </div>
            {draft.status === 'published' && draft.slug && onNavigatePublic && (
              <button
                type="button"
                onClick={() => onNavigatePublic(`/blogs/${draft.slug}`)}
                className="inline-flex items-center gap-1 px-3 py-1 bg-[#024b30] hover:bg-[#013824] text-white rounded-lg text-[11px] font-bold cursor-pointer"
              >
                <span>Open Live Blog</span>
                <ExternalLink className="w-3 h-3" />
              </button>
            )}
          </div>
        )}
      </div>

      {/* Main Two-Column CMS Workspace Matching Screenshots 1-5 */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN (8/12): Title & Excerpt, Feature Image, Blog Content (WYSIWYG), FAQ Block */}
        <div className="xl:col-span-8 space-y-5">
          {/* Card 1: Blog Title & Excerpt */}
          <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-2xs space-y-4">
            <div className="flex items-center gap-2 pb-1">
              <HeadingIcon className="w-4 h-4 text-[#dc2626]" />
              <h2 className="text-sm font-extrabold text-gray-900">Blog Title &amp; Excerpt</h2>
            </div>

            <div>
              <div className="flex justify-between items-center text-xs mb-1.5">
                <label className="font-bold text-gray-800">
                  Blog Title (H1) <span className="text-[#dc2626]">*</span>
                </label>
                <span className="text-xs font-semibold text-amber-600">{draft.title.length}/70</span>
              </div>
              <input
                type="text"
                value={draft.title}
                onChange={(e) => updateField('title', e.target.value)}
                placeholder="Enter blog title (displays as H1 on page)"
                className="w-full px-3.5 py-2.5 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#dc2626]/20 focus:border-[#dc2626] outline-none"
              />
              <p className="text-[11px] text-gray-500 mt-1.5">
                This will be rendered as the main <strong>H1</strong> heading on the blog page.
              </p>
            </div>

            <div>
              <div className="flex justify-between items-center text-xs mb-1.5">
                <label className="font-bold text-gray-800">
                  Short Description / Excerpt <span className="text-[#dc2626]">*</span>
                </label>
                <span className="text-xs font-semibold text-amber-600">{draft.excerpt.length}/250</span>
              </div>
              <textarea
                rows={3}
                value={draft.excerpt}
                onChange={(e) => updateField('excerpt', e.target.value)}
                placeholder="A brief summary shown in blog listing and meta description..."
                className="w-full px-3.5 py-2.5 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#dc2626]/20 focus:border-[#dc2626] outline-none"
              />
            </div>
          </div>

          {/* Card 2: Feature Image */}
          <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-2xs space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <ImageIcon className="w-4 h-4 text-[#dc2626]" />
                <h2 className="text-sm font-extrabold text-gray-900">Feature Image</h2>
              </div>
              <button
                type="button"
                onClick={() => openMediaPicker('featured')}
                className="text-xs font-semibold text-[#dc2626] hover:underline cursor-pointer"
              >
                Choose from Media Library
              </button>
            </div>

            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragOver(true);
              }}
              onDragLeave={() => setDragOver(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragOver(false);
                const f = e.dataTransfer?.files?.[0];
                if (f) handleUploadImageFile(f, 'featured');
              }}
              onClick={() => fileInputRef.current?.click()}
              className={`rounded-xl border-2 border-dashed px-5 py-7 text-center cursor-pointer transition-colors ${
                dragOver ? 'border-[#dc2626] bg-red-50/40' : 'border-gray-200 hover:border-gray-300 bg-white'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  e.target.value = '';
                  if (f) handleUploadImageFile(f, 'featured');
                }}
                className="hidden"
              />

              {draft.image && draft.image !== '/gla_banner_1.webp' ? (
                <div className="space-y-2.5" onClick={(e) => e.stopPropagation()}>
                  <img
                    key={draft.image}
                    src={draft.image}
                    alt={draft.imageAlt || 'Feature preview'}
                    onError={(e) => {
                      const imgEl = e.currentTarget;
                      if (imgEl.dataset.fbApplied) return;
                      imgEl.dataset.fbApplied = '1';
                      imgEl.src = '/gla_banner_1.webp';
                    }}
                    className="max-h-44 mx-auto rounded-lg object-cover border border-gray-200"
                  />
                  <div className="flex items-center justify-center gap-3 text-xs">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="font-semibold text-[#dc2626] hover:underline cursor-pointer"
                    >
                      {uploadingImage ? 'Uploading...' : 'Replace image'}
                    </button>
                    <button
                      type="button"
                      onClick={() => applyFeaturedImage('/gla_banner_1.webp')}
                      className="font-semibold text-gray-500 hover:text-gray-800 cursor-pointer"
                    >
                      Reset default
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-2">
                  <CloudUpload className="w-10 h-10 text-slate-300 mx-auto" />
                  <div className="text-xs sm:text-sm text-gray-600 font-medium">
                    Drag &amp; drop image or{' '}
                    <span className="text-[#dc2626] font-bold">
                      {uploadingImage ? 'uploading...' : 'browse'}
                    </span>
                  </div>
                  <div className="text-[11px] text-gray-400">
                    PNG, JPG, WebP, GIF · Up to 10MB (Auto-optimized) · Recommended 1200×628px
                  </div>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-bold text-gray-800 mb-1.5">
                  Image Alt Text <span className="text-[#dc2626]">*</span>
                </label>
                <input
                  type="text"
                  value={draft.imageAlt}
                  onChange={(e) => updateField('imageAlt', e.target.value)}
                  placeholder="Describe the image for SEO & accessibility"
                  className="w-full px-3.5 py-2 text-xs sm:text-sm border border-gray-200 rounded-lg focus:border-[#dc2626] outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-800 mb-1.5">
                  Image Title <span className="text-gray-400 font-normal">(Optional)</span>
                </label>
                <input
                  type="text"
                  value={draft.imageTitle}
                  onChange={(e) => updateField('imageTitle', e.target.value)}
                  placeholder="Image title attribute"
                  className="w-full px-3.5 py-2 text-xs sm:text-sm border border-gray-200 rounded-lg focus:border-[#dc2626] outline-none"
                />
              </div>
            </div>
          </div>

          {/* Card 3: Blog Content (TinyMCE-style WYSIWYG Rich Editor matching Screenshots 2, 3, 4) */}
          <div
            className={`bg-white rounded-xl border border-gray-200 p-5 shadow-2xs space-y-3 ${
              fullscreenEditor ? 'fixed inset-4 z-50 overflow-y-auto shadow-2xl' : ''
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Edit3 className="w-4 h-4 text-[#dc2626]" />
                <h2 className="text-sm font-extrabold text-gray-900">Blog Content</h2>
              </div>
              <span className="text-xs text-gray-500 font-medium">{tocPreview.length} headings</span>
            </div>

            <div className="border border-gray-200 rounded-xl bg-white">
              {/* Top Menu Bar (File, Edit, View, Insert, Format, Tools, Table) */}
              <div ref={menuBarRef} className="px-3 py-1.5 border-b border-gray-100 flex flex-wrap items-center justify-between gap-2 text-xs text-gray-700 bg-white rounded-t-xl relative">
                <div className="flex flex-wrap items-center gap-1">
                  {[
                    {
                      key: 'File',
                      items: [
                        { label: 'Preview Article', action: () => setShowPreviewModal(true) },
                        { label: 'Save as Draft', action: () => handleSave('draft') },
                      ],
                    },
                    {
                      key: 'Edit',
                      items: [
                        { label: 'Undo', action: () => execEditorCmd('undo') },
                        { label: 'Redo', action: () => execEditorCmd('redo') },
                      ],
                    },
                    {
                      key: 'View',
                      items: [
                        { label: sourceMode ? 'Visual Editor' : 'Source Code (<>)', action: () => setSourceMode((v) => !v) },
                        { label: fullscreenEditor ? 'Exit Fullscreen' : 'Fullscreen', action: () => setFullscreenEditor((v) => !v) },
                      ],
                    },
                    {
                      key: 'Insert',
                      items: [
                        { label: 'Insert Link', action: handleInsertLink },
                        { label: 'Insert Image', action: () => openMediaPicker('content') },
                        { label: 'Insert Table', action: handleInsertTable },
                        { label: 'Insert FAQ Block', action: () => addFaqRow() },
                        { label: 'Insert Lead Form', action: () => handleInsertLeadForm() },
                      ],
                    },
                    {
                      key: 'Format',
                      items: [
                        { label: 'Paragraph', action: () => applyBlockFormat('p') },
                        { label: 'Heading 1 (H1)', action: () => applyBlockFormat('h1') },
                        { label: 'Heading 2 (H2)', action: () => applyBlockFormat('h2') },
                        { label: 'Heading 3 (H3)', action: () => applyBlockFormat('h3') },
                        { label: 'Heading 4 (H4)', action: () => applyBlockFormat('h4') },
                        { label: 'Blockquote', action: () => applyBlockFormat('blockquote') },
                        { label: 'Bold', action: () => execEditorCmd('bold') },
                        { label: 'Clear Formatting', action: () => execEditorCmd('removeFormat') },
                      ],
                    },
                    {
                      key: 'Tools',
                      items: [
                        { label: `Word Count: ${wordCount}`, action: () => setOpenMenu('') },
                        { label: 'Keyboard Help', action: () => { setShowShortcutHelp((v) => !v); setOpenMenu(''); } },
                      ],
                    },
                    {
                      key: 'Table',
                      items: [{ label: 'Insert 2-Column Comparison Table', action: handleInsertTable }],
                    },
                  ].map((menu) => (
                    <div key={menu.key} className="relative">
                      <button
                        type="button"
                        onMouseDown={(e) => {
                          e.preventDefault();
                          captureVisualSelection();
                        }}
                        onClick={() => setOpenMenu((m) => (m === menu.key ? '' : menu.key))}
                        className="px-2 py-1 rounded hover:bg-gray-100 text-gray-700 font-medium cursor-pointer"
                      >
                        {menu.key}
                      </button>
                      {openMenu === menu.key && (
                        <div className="absolute left-0 top-full mt-1 w-52 bg-white border border-gray-200 rounded-lg shadow-lg py-1 z-30">
                          {menu.items.map((it) => (
                            <button
                              key={it.label}
                              type="button"
                              onMouseDown={(e) => e.preventDefault()}
                              onClick={it.action}
                              className="w-full text-left px-3 py-1.5 text-xs hover:bg-slate-100 text-gray-800 cursor-pointer"
                            >
                              {it.label}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Toolbar Row 1: Undo, Redo, Paragraph Dropdown, B, I, U, S, Color */}
              <div className="px-2.5 py-1.5 border-b border-gray-100 flex flex-wrap items-center gap-1 bg-white">
                <button
                  type="button"
                  title="Undo"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => execEditorCmd('undo')}
                  className="p-1.5 rounded hover:bg-gray-100 text-gray-700 cursor-pointer"
                >
                  <Undo2 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  title="Redo"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => execEditorCmd('redo')}
                  className="p-1.5 rounded hover:bg-gray-100 text-gray-700 cursor-pointer"
                >
                  <Redo2 className="w-4 h-4" />
                </button>
                <div className="h-4 w-px bg-gray-200 mx-1" />
                <div ref={blockMenuRef} className="relative">
                  <button
                    type="button"
                    aria-label="Text block format"
                    aria-expanded={blockMenuOpen}
                    onMouseDown={(e) => {
                      e.preventDefault();
                      captureVisualSelection();
                    }}
                    onClick={() => {
                      setOpenMenu('');
                      setBlockMenuOpen((v) => !v);
                    }}
                    className="inline-flex items-center justify-between gap-2 min-w-[126px] px-2.5 py-1 text-xs font-semibold text-gray-800 bg-slate-50 hover:bg-slate-100 border border-gray-200 rounded-md outline-none cursor-pointer"
                  >
                    <span>
                      {{
                        p: 'Paragraph',
                        h1: 'Heading 1',
                        h2: 'Heading 2',
                        h3: 'Heading 3',
                        h4: 'Heading 4',
                        blockquote: 'Blockquote',
                      }[blockFormat] || 'Paragraph'}
                    </span>
                    <ChevronDown className={`w-3.5 h-3.5 text-gray-500 transition-transform ${blockMenuOpen ? 'rotate-180' : ''}`} />
                  </button>

                  {blockMenuOpen && (
                    <div className="absolute left-0 top-full mt-1 w-44 bg-white border border-gray-200 rounded-lg shadow-xl py-1 z-40">
                      {[
                        { value: 'p', label: 'Paragraph', cls: 'text-xs font-normal text-gray-800' },
                        { value: 'h1', label: 'Heading 1', cls: 'text-base font-extrabold text-gray-900' },
                        { value: 'h2', label: 'Heading 2', cls: 'text-sm font-extrabold text-gray-900' },
                        { value: 'h3', label: 'Heading 3', cls: 'text-[13px] font-bold text-[#024b30]' },
                        { value: 'h4', label: 'Heading 4', cls: 'text-xs font-bold text-gray-800' },
                        { value: 'blockquote', label: 'Blockquote', cls: 'text-xs italic text-gray-700 border-l-2 border-[#dc2626] pl-2' },
                      ].map((opt) => {
                        const active = blockFormat === opt.value;
                        return (
                          <button
                            key={opt.value}
                            type="button"
                            onMouseDown={(e) => e.preventDefault()}
                            onClick={() => applyBlockFormat(opt.value)}
                            className={`w-full text-left px-3 py-1.5 cursor-pointer flex items-center justify-between ${
                              active ? 'bg-[#0066e6] text-white' : 'hover:bg-slate-100'
                            }`}
                          >
                            <span className={active ? 'font-bold text-white' : opt.cls}>{opt.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
                <div className="h-4 w-px bg-gray-200 mx-1" />
                <button
                  type="button"
                  title="Bold"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => execEditorCmd('bold')}
                  className="p-1.5 rounded hover:bg-gray-100 text-gray-800 cursor-pointer"
                >
                  <Bold className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  title="Italic"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => execEditorCmd('italic')}
                  className="p-1.5 rounded hover:bg-gray-100 text-gray-800 cursor-pointer"
                >
                  <Italic className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  title="Underline"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => execEditorCmd('underline')}
                  className="p-1.5 rounded hover:bg-gray-100 text-gray-800 cursor-pointer"
                >
                  <Underline className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  title="Strikethrough"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => execEditorCmd('strikeThrough')}
                  className="p-1.5 rounded hover:bg-gray-100 text-gray-800 cursor-pointer"
                >
                  <Strikethrough className="w-4 h-4" />
                </button>
                <div className="h-4 w-px bg-gray-200 mx-1" />
                <label title="Text Color" className="px-1.5 py-1 rounded hover:bg-gray-100 text-xs font-extrabold text-gray-800 cursor-pointer inline-flex items-center gap-0.5">
                  <span className="border-b-2 border-gray-900 leading-none">A</span>
                  <input
                    type="color"
                    defaultValue="#111827"
                    onChange={(e) => execEditorCmd('foreColor', e.target.value)}
                    className="w-0 h-0 opacity-0 absolute"
                  />
                </label>
              </div>

              {/* Toolbar Row 2: Align, Lists, Indent, Link, Image, Table, ? FAQ Block, Lead Form */}
              <div className="px-2.5 py-1.5 border-b border-gray-100 flex flex-wrap items-center gap-1 bg-white">
                <button type="button" title="Align Left" onMouseDown={(e) => e.preventDefault()} onClick={() => execEditorCmd('justifyLeft')} className="p-1.5 rounded hover:bg-gray-100 text-gray-700 cursor-pointer">
                  <AlignLeft className="w-4 h-4" />
                </button>
                <button type="button" title="Align Center" onMouseDown={(e) => e.preventDefault()} onClick={() => execEditorCmd('justifyCenter')} className="p-1.5 rounded hover:bg-gray-100 text-gray-700 cursor-pointer">
                  <AlignCenter className="w-4 h-4" />
                </button>
                <button type="button" title="Align Right" onMouseDown={(e) => e.preventDefault()} onClick={() => execEditorCmd('justifyRight')} className="p-1.5 rounded hover:bg-gray-100 text-gray-700 cursor-pointer">
                  <AlignRight className="w-4 h-4" />
                </button>
                <button type="button" title="Justify" onMouseDown={(e) => e.preventDefault()} onClick={() => execEditorCmd('justifyFull')} className="p-1.5 rounded hover:bg-gray-100 text-gray-700 cursor-pointer">
                  <AlignJustify className="w-4 h-4" />
                </button>
                <div className="h-4 w-px bg-gray-200 mx-1" />
                <button type="button" title="Bullet List" onMouseDown={(e) => e.preventDefault()} onClick={() => execEditorCmd('insertUnorderedList')} className="p-1.5 rounded hover:bg-gray-100 text-gray-700 cursor-pointer">
                  <List className="w-4 h-4" />
                </button>
                <button type="button" title="Numbered List" onMouseDown={(e) => e.preventDefault()} onClick={() => execEditorCmd('insertOrderedList')} className="p-1.5 rounded hover:bg-gray-100 text-gray-700 cursor-pointer">
                  <ListOrdered className="w-4 h-4" />
                </button>
                <button type="button" title="Decrease Indent" onMouseDown={(e) => e.preventDefault()} onClick={() => execEditorCmd('outdent')} className="p-1.5 rounded hover:bg-gray-100 text-gray-700 cursor-pointer">
                  <Outdent className="w-4 h-4" />
                </button>
                <button type="button" title="Increase Indent" onMouseDown={(e) => e.preventDefault()} onClick={() => execEditorCmd('indent')} className="p-1.5 rounded hover:bg-gray-100 text-gray-700 cursor-pointer">
                  <Indent className="w-4 h-4" />
                </button>
                <div className="h-4 w-px bg-gray-200 mx-1" />
                <button
                  type="button"
                  title="Insert or Edit Link (Ctrl+K)"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    captureVisualSelection();
                  }}
                  onClick={handleInsertLink}
                  className="p-1.5 rounded hover:bg-gray-100 text-gray-700 cursor-pointer"
                >
                  <Link2 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  title="Remove Link"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    captureVisualSelection();
                  }}
                  onClick={handleRemoveLink}
                  className="p-1.5 rounded hover:bg-gray-100 text-gray-700 cursor-pointer"
                >
                  <Unlink className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  title="Insert Image into Content"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    captureVisualSelection();
                  }}
                  onClick={() => openMediaPicker('content')}
                  className="p-1.5 rounded hover:bg-gray-100 text-gray-700 cursor-pointer"
                >
                  <ImageIcon className="w-4 h-4" />
                </button>
                <button type="button" title="Insert Table" onClick={handleInsertTable} className="p-1.5 rounded hover:bg-gray-100 text-gray-700 cursor-pointer">
                  <TableIcon className="w-4 h-4" />
                </button>
                <div className="h-4 w-px bg-gray-200 mx-1" />
                <button
                  type="button"
                  onClick={addFaqRow}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded hover:bg-gray-100 text-xs font-semibold text-gray-800 cursor-pointer"
                >
                  <HelpCircle className="w-3.5 h-3.5 text-gray-700" />
                  <span>FAQ Block</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleInsertLeadForm()}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded hover:bg-gray-100 text-xs font-semibold text-gray-800 cursor-pointer"
                >
                  <FileText className="w-3.5 h-3.5 text-gray-700" />
                  <span>Lead Form</span>
                </button>
              </div>

              {/* Toolbar Row 3: Source Code (<>), Fullscreen, Preview, Clear Formatting */}
              <div className="px-2.5 py-1.5 border-b border-gray-200 flex items-center gap-1.5 bg-white">
                <button
                  type="button"
                  title="Toggle Markdown/Source Mode"
                  onClick={() => setSourceMode((v) => !v)}
                  className={`p-1.5 rounded cursor-pointer ${sourceMode ? 'bg-red-50 text-[#dc2626]' : 'hover:bg-gray-100 text-gray-700'}`}
                >
                  <Code2 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  title="Toggle Fullscreen"
                  onClick={() => setFullscreenEditor((v) => !v)}
                  className="p-1.5 rounded hover:bg-gray-100 text-gray-700 cursor-pointer"
                >
                  {fullscreenEditor ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
                </button>
                <button
                  type="button"
                  title="Preview Blog"
                  onClick={() => setShowPreviewModal(true)}
                  className="p-1.5 rounded hover:bg-gray-100 text-gray-700 cursor-pointer"
                >
                  <Eye className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  title="Clear Formatting"
                  onClick={() => execEditorCmd('removeFormat')}
                  className="p-1.5 rounded hover:bg-gray-100 text-gray-700 cursor-pointer"
                >
                  <RemoveFormatting className="w-4 h-4" />
                </button>
              </div>

              {/* Visual WYSIWYG Canvas OR Markdown/HTML Source Mode */}
              {sourceMode ? (
                <textarea
                  ref={sourceTextareaRef}
                  rows={16}
                  value={draft.content}
                  onChange={(e) => {
                    updateField('content', e.target.value);
                    setTimeout(() => setBlockFormat(detectBlockFormat()), 0);
                  }}
                  onClick={() => setBlockFormat(detectBlockFormat())}
                  onKeyUp={() => setBlockFormat(detectBlockFormat())}
                  onMouseUp={() => setBlockFormat(detectBlockFormat())}
                  onFocus={() => setBlockFormat(detectBlockFormat())}
                  placeholder={'## Introduction\nWrite structured guide content...\n\n[LEAD_FORM]'}
                  className="w-full p-4 min-h-[340px] text-xs sm:text-sm font-mono text-gray-900 outline-none resize-y bg-slate-50/40"
                />
              ) : (
                <div
                  ref={visualEditorRef}
                  contentEditable
                  suppressContentEditableWarning
                  onInput={() => {
                    syncFromVisualEditor();
                    refreshBlockFormatIndicator();
                  }}
                  onMouseUp={captureVisualSelection}
                  onKeyUp={captureVisualSelection}
                  onFocus={captureVisualSelection}
                  onBlur={captureVisualSelection}
                  onClick={(e) => {
                    captureVisualSelection();
                    const target = e.target;
                    if (!target || typeof target.closest !== 'function') return;
                    const removeBtn = target.closest('[data-remove-lead-form="true"]');
                    if (removeBtn) {
                      e.preventDefault();
                      e.stopPropagation();
                      const card = removeBtn.closest('[data-lead-form="true"]');
                      if (card) {
                        card.remove();
                        syncFromVisualEditor();
                      }
                      return;
                    }
                    const editBtn = target.closest('[data-edit-lead-form="true"]');
                    if (editBtn) {
                      e.preventDefault();
                      e.stopPropagation();
                      const card = editBtn.closest('[data-lead-form="true"]');
                      if (card) {
                        handleInsertLeadForm(card);
                      }
                    }
                  }}
                  onKeyDown={(e) => {
                    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
                      e.preventDefault();
                      handleInsertLink();
                      return;
                    }
                    if (e.altKey && e.key === '0') {
                      e.preventDefault();
                      setShowShortcutHelp((v) => !v);
                    }
                  }}
                  aria-label="Blog content rich editor"
                  className="min-h-[340px] p-5 text-sm sm:text-base text-gray-800 leading-relaxed outline-none max-w-none [&_p]:my-2 [&_a]:text-[#024b30] [&_a]:font-semibold [&_a]:underline [&_a]:decoration-[#f5b318] [&_a]:decoration-2 [&_a]:underline-offset-2 [&_a]:cursor-pointer [&_h1]:text-2xl [&_h1]:sm:text-3xl [&_h1]:font-extrabold [&_h1]:text-gray-900 [&_h1]:mt-5 [&_h1]:mb-2 [&_h1]:leading-tight [&_h2]:text-xl [&_h2]:sm:text-2xl [&_h2]:font-extrabold [&_h2]:text-gray-900 [&_h2]:mt-4 [&_h2]:mb-2 [&_h2]:leading-snug [&_h3]:text-lg [&_h3]:sm:text-xl [&_h3]:font-bold [&_h3]:text-[#024b30] [&_h3]:mt-3.5 [&_h3]:mb-1.5 [&_h3]:leading-snug [&_h4]:text-base [&_h4]:font-bold [&_h4]:text-gray-800 [&_h4]:mt-3 [&_h4]:mb-1 [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:list-decimal [&_ol]:pl-6 [&_blockquote]:border-l-4 [&_blockquote]:border-[#dc2626] [&_blockquote]:bg-red-50/40 [&_blockquote]:pl-3.5 [&_blockquote]:py-2 [&_blockquote]:my-3 [&_blockquote]:italic [&_blockquote]:text-gray-700 [&_table]:w-full [&_table]:border-collapse [&_th]:border [&_th]:border-gray-300 [&_th]:p-2 [&_th]:bg-slate-100 [&_td]:border [&_td]:border-gray-300 [&_td]:p-2"
                />
              )}

              {/* Editor Footer Bar */}
              <div className="px-3.5 py-1.5 border-t border-gray-200 flex items-center justify-between text-[11px] text-gray-500 bg-white rounded-b-xl">
                <button
                  type="button"
                  onClick={() => setShowShortcutHelp((v) => !v)}
                  className="hover:text-gray-800 cursor-pointer"
                >
                  Press Alt+0 for help
                </button>
                <span>{wordCount} words</span>
              </div>
            </div>

            {showShortcutHelp && (
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-[11px] text-gray-700">
                Use <strong>Heading 2 / 3 / 4</strong> for automatic Table of Contents generation. Click{' '}
                <strong>? FAQ Block</strong> to add rich-snippet FAQs, or <strong>Lead Form</strong> to embed the Apply Now student enquiry form inside your article.
              </div>
            )}
          </div>

          {/* Lead Form Live Preview only in Source Mode (in Visual Mode it renders directly inside Blog Content) */}
          {hasInlineLeadForm && sourceMode && (
            <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-2xs space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold uppercase tracking-wider text-gray-800">
                  Embedded Blog Apply Now Form Preview (Syncs to Supabase)
                </span>
                <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full">
                  Lead Form Active
                </span>
              </div>
              <GlobalEnquiryForm
                defaultCourse={draft.ctaCourse || inferCourseFromBlog(draft)}
                title={draft.ctaTitle || 'Get Free Counseling'}
                subtitle={draft.excerpt || 'Fill the form and our team will call you back'}
                buttonText={draft.ctaButtonText || 'Apply Now'}
                sourceType="blog"
                sourceBlogTitle={draft.title || 'CMS Preview Post'}
                sourceBlogSlug={draft.slug || 'preview'}
              />
            </div>
          )}

          {/* FAQ Block Builder (Shown when user adds FAQ or clicks ? FAQ Block) */}
          {showFaqBuilder && (
            <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-2xs space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-gray-800">
                  FAQ Block Builder (Auto-generates FAQPage JSON-LD Schema)
                </h3>
                <button
                  type="button"
                  onClick={addFaqRow}
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-bold bg-red-50 hover:bg-red-100 text-[#dc2626] rounded-lg cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Question
                </button>
              </div>
              {(draft.faqs || []).length === 0 ? (
                <p className="text-xs text-gray-500">Click Add Question to add FAQs.</p>
              ) : (
                <div className="space-y-3">
                  {draft.faqs.map((faq, idx) => (
                    <div key={idx} className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2 relative">
                      <button
                        type="button"
                        onClick={() => removeFaqRow(idx)}
                        className="absolute top-2.5 right-2.5 p-1 text-red-600 hover:bg-red-50 rounded cursor-pointer"
                        aria-label="Remove FAQ"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                      <input
                        type="text"
                        value={faq.question}
                        onChange={(e) => updateFaqRow(idx, 'question', e.target.value)}
                        placeholder={`Question #${idx + 1}`}
                        className="w-full pr-8 px-3 py-1.5 text-xs font-bold bg-white border border-gray-300 rounded-lg outline-none"
                      />
                      <textarea
                        rows={2}
                        value={faq.answer}
                        onChange={(e) => updateFaqRow(idx, 'answer', e.target.value)}
                        placeholder="Clear answer..."
                        className="w-full px-3 py-1.5 text-xs bg-white border border-gray-300 rounded-lg outline-none"
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* RIGHT COLUMN (4/12): SEO & Meta, URL Slug, Publish Settings, Categories, Tags, Author, TOC, Action Stack */}
        <div className="xl:col-span-4 space-y-5">
          {/* Card 1: SEO & Meta */}
          <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-2xs space-y-3.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Search className="w-4 h-4 text-[#dc2626]" />
                <h2 className="text-sm font-extrabold text-gray-900">SEO &amp; Meta</h2>
              </div>
              <span
                className={`text-[11px] font-bold px-2 py-0.5 rounded ${
                  seoReport.score >= 80
                    ? 'bg-emerald-50 text-emerald-700'
                    : seoReport.score >= 50
                      ? 'bg-amber-50 text-amber-700'
                      : 'bg-slate-100 text-gray-600'
                }`}
              >
                SEO {seoReport.score}%
              </span>
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1.5">
                <label className="font-bold text-gray-800">
                  Meta Title <span className="text-[#dc2626]">*</span>
                </label>
                <span className="text-xs font-semibold text-amber-600">{metaTitleLen}/60</span>
              </div>
              <input
                type="text"
                value={draft.seoTitle}
                onChange={(e) => updateField('seoTitle', e.target.value)}
                placeholder="SEO title (60 chars ideal)"
                className="w-full px-3.5 py-2 text-xs sm:text-sm border border-gray-200 rounded-lg focus:border-[#dc2626] outline-none"
              />
              <div className="h-1 w-full bg-gray-100 rounded-full mt-2 overflow-hidden">
                <div
                  className={`h-full transition-all ${metaTitleLen > 65 ? 'bg-red-500' : metaTitleLen >= 35 ? 'bg-emerald-500' : 'bg-amber-500'}`}
                  style={{ width: `${Math.min(100, Math.round((metaTitleLen / 60) * 100))}%` }}
                />
              </div>
              <p className="text-[11px] text-gray-500 mt-1">60 characters ideal for Google display.</p>
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1.5">
                <label className="font-bold text-gray-800">
                  Meta Description <span className="text-[#dc2626]">*</span>
                </label>
                <span className="text-xs font-semibold text-amber-600">{metaDescLen}/250</span>
              </div>
              <textarea
                rows={3}
                value={draft.seoDescription}
                onChange={(e) => updateField('seoDescription', e.target.value)}
                placeholder="200–250 chars. Used in search results & blog listing."
                className="w-full px-3.5 py-2 text-xs sm:text-sm border border-gray-200 rounded-lg focus:border-[#dc2626] outline-none"
              />
              <div className="h-1 w-full bg-gray-100 rounded-full mt-1.5 overflow-hidden">
                <div
                  className={`h-full transition-all ${metaDescLen > 250 ? 'bg-red-500' : metaDescLen >= 120 ? 'bg-emerald-500' : 'bg-amber-500'}`}
                  style={{ width: `${Math.min(100, Math.round((metaDescLen / 250) * 100))}%` }}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-800 mb-1.5">
                Focus Keyword <span className="text-[#dc2626]">*</span>
              </label>
              <input
                type="text"
                value={draft.focusKeyword}
                onChange={(e) => updateField('focusKeyword', e.target.value)}
                placeholder="e.g. online MBA course 2025"
                className="w-full px-3.5 py-2 text-xs sm:text-sm border border-gray-200 rounded-lg focus:border-[#dc2626] outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-800 mb-1.5">
                Primary Keyword <span className="text-gray-400 font-normal">(SEO Analytics)</span>
              </label>
              <input
                type="text"
                value={draft.primaryKeyword}
                onChange={(e) => updateField('primaryKeyword', e.target.value)}
                placeholder="Primary target keyword"
                className="w-full px-3.5 py-2 text-xs sm:text-sm border border-gray-200 rounded-lg focus:border-[#dc2626] outline-none"
              />
            </div>

            <button
              type="button"
              onClick={() => setShowTechSeo((v) => !v)}
              className="w-full pt-2 border-t border-gray-100 flex items-center justify-between text-xs font-semibold text-gray-700 hover:text-[#dc2626] cursor-pointer"
            >
              <span className="inline-flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                Technical SEO, SERP Preview &amp; OG
              </span>
              <ChevronDown className={`w-4 h-4 transition-transform ${showTechSeo ? 'rotate-180' : ''}`} />
            </button>

            {showTechSeo && (
              <div className="space-y-3 pt-2 border-t border-gray-100 text-xs">
                <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg space-y-1">
                  <div className="text-[10px] text-emerald-800 truncate">
                    {siteOrigin}/blogs/{draft.slug || 'article-slug'}
                  </div>
                  <div className="text-xs font-semibold text-blue-700 line-clamp-1">
                    {draft.seoTitle || draft.title || 'SEO Meta Title Preview'}
                  </div>
                  <div className="text-[11px] text-gray-600 line-clamp-2">
                    {draft.seoDescription || draft.excerpt || 'Meta description snippet...'}
                  </div>
                </div>
                <div className="space-y-1">
                  {seoReport.checks.map((chk) => (
                    <div key={chk.id} className="flex items-center justify-between text-[11px]">
                      <span className={chk.passed ? 'text-gray-800' : 'text-gray-500'}>
                        {chk.passed ? '✓ ' : '○ '}
                        {chk.label}
                      </span>
                      <span className={chk.passed ? 'text-emerald-700 font-semibold' : 'text-amber-600'}>
                        {chk.detail}
                      </span>
                    </div>
                  ))}
                </div>
                <input
                  type="text"
                  value={draft.canonicalUrl}
                  onChange={(e) => updateField('canonicalUrl', e.target.value)}
                  placeholder="Canonical URL override (optional)"
                  className="w-full px-3 py-1.5 text-xs border border-gray-200 rounded-lg outline-none"
                />
                <input
                  type="text"
                  value={draft.ogTitle}
                  onChange={(e) => updateField('ogTitle', e.target.value)}
                  placeholder="OG Title override (optional)"
                  className="w-full px-3 py-1.5 text-xs border border-gray-200 rounded-lg outline-none"
                />
                <label className="flex items-center gap-2 text-xs text-gray-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={draft.noIndex}
                    onChange={(e) => updateField('noIndex', e.target.checked)}
                  />
                  Robots: noindex, nofollow
                </label>
              </div>
            )}
          </div>

          {/* Card 2: URL Slug */}
          <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-2xs space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Link2 className="w-4 h-4 text-[#dc2626]" />
                <h2 className="text-sm font-extrabold text-gray-900">URL Slug</h2>
              </div>
              {!slugAvailable && (
                <span className="text-[11px] font-bold text-red-600">Already exists!</span>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-800 mb-1.5">Slug</label>
              <div className="flex items-stretch rounded-lg border border-gray-200 overflow-hidden">
                <span className="px-3 py-2 bg-slate-50 border-r border-gray-200 text-xs text-gray-500 font-medium flex items-center shrink-0">
                  /blogs/
                </span>
                <input
                  type="text"
                  value={draft.slug}
                  onChange={(e) => {
                    setSlugLocked(true);
                    updateField('slug', slugifyText(e.target.value));
                  }}
                  placeholder="auto-generated-from-title"
                  className="flex-1 min-w-0 px-3 py-2 text-xs sm:text-sm text-gray-800 outline-none"
                />
              </div>
              <p className="text-[11px] text-gray-500 mt-1.5">
                Lowercase, hyphens only. Auto-generated from title.
              </p>
            </div>
          </div>

          {/* Card 3: Publish Settings */}
          <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-2xs space-y-3.5">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-[#dc2626]" />
              <h2 className="text-sm font-extrabold text-gray-900">Publish Settings</h2>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-800 mb-2">Publish Status</label>
              <div className="flex flex-wrap gap-2">
                {[
                  { key: 'draft', label: 'Draft' },
                  { key: 'pending', label: 'Pending' },
                  { key: 'published', label: 'Published' },
                  { key: 'scheduled', label: 'Scheduled' },
                ].map((opt) => {
                  const active = draft.status === opt.key;
                  return (
                    <button
                      key={opt.key}
                      type="button"
                      onClick={() => updateField('status', opt.key)}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                        active
                          ? 'bg-slate-100 border-gray-400 text-gray-900 font-bold'
                          : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {draft.status === 'scheduled' && (
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Schedule Date &amp; Time *</label>
                <input
                  type="datetime-local"
                  value={draft.scheduledAt}
                  onChange={(e) => updateField('scheduledAt', e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg outline-none"
                />
              </div>
            )}

            <div className="pt-2 border-t border-gray-100 space-y-2.5">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-bold text-gray-700 mb-1">Lead Form Heading</label>
                  <input
                    type="text"
                    value={draft.ctaTitle}
                    onChange={(e) => updateField('ctaTitle', e.target.value)}
                    placeholder="e.g. MBA"
                    className="w-full px-2.5 py-1.5 text-xs border border-gray-200 rounded-lg outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-gray-700 mb-1">Lead Course Focus</label>
                  <select
                    value={draft.ctaCourse}
                    onChange={(e) => updateField('ctaCourse', e.target.value)}
                    className="w-full px-2 py-1.5 text-xs border border-gray-200 rounded-lg bg-white outline-none"
                  >
                    <option value="">Auto-detect</option>
                    {UNIVERSITY_CONFIG.courses.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <label className="flex items-center gap-2 text-xs font-medium text-gray-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={draft.featured}
                  onChange={(e) => updateField('featured', e.target.checked)}
                />
                Feature this blog on top
              </label>
            </div>
          </div>

          {/* Card 4: Categories * */}
          <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-2xs space-y-3">
            <div className="flex items-center gap-2">
              <Folder className="w-4 h-4 text-[#dc2626]" />
              <h2 className="text-sm font-extrabold text-gray-900">
                Categories <span className="text-[#dc2626]">*</span>
              </h2>
            </div>

            <div className="space-y-2 max-h-64 overflow-y-auto pr-0.5">
              {categoryChoices.map((catName) => {
                const checked = selectedCategories.includes(catName);
                return (
                  <label
                    key={catName}
                    className={`flex items-center gap-2.5 px-3 py-2 rounded-lg border text-xs sm:text-sm cursor-pointer transition-colors ${
                      checked ? 'border-[#dc2626]/40 bg-red-50/30 font-semibold text-gray-900' : 'border-gray-200 hover:bg-gray-50 text-gray-800'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleCategory(catName)}
                      className="w-4 h-4 rounded border-gray-300 accent-[#dc2626]"
                    />
                    <span>{catName}</span>
                  </label>
                );
              })}
            </div>

            {addingCat ? (
              <form onSubmit={handleCreateCategoryInline} className="flex gap-2 pt-1">
                <input
                  type="text"
                  required
                  value={newCatName}
                  onChange={(e) => setNewCatName(e.target.value)}
                  placeholder="New category name..."
                  className="flex-1 px-2.5 py-1.5 text-xs border border-gray-300 rounded-lg outline-none"
                />
                <button
                  type="submit"
                  className="px-3 py-1.5 bg-[#dc2626] text-white text-xs font-bold rounded-lg cursor-pointer"
                >
                  Add
                </button>
              </form>
            ) : (
              <button
                type="button"
                onClick={() => setAddingCat(true)}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#dc2626] hover:underline cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add new category</span>
              </button>
            )}
          </div>

          {/* Card 5: Tags (Optional) */}
          <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-2xs space-y-2.5">
            <div className="flex items-center gap-2">
              <Tag className="w-4 h-4 text-[#dc2626]" />
              <h2 className="text-sm font-extrabold text-gray-900">
                Tags <span className="text-gray-400 font-normal">(Optional)</span>
              </h2>
            </div>

            {tagList.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {tagList.map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center gap-1 px-2.5 py-1 bg-slate-100 text-gray-800 rounded-md text-xs font-medium"
                  >
                    {tag}
                    <button
                      type="button"
                      onClick={() => removeTag(tag)}
                      className="text-gray-500 hover:text-red-600 cursor-pointer"
                      aria-label={`Remove ${tag}`}
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}

            <input
              type="text"
              value={tagInput}
              onChange={(e) => {
                const v = e.target.value;
                if (v.includes(',')) {
                  commitTag(v);
                } else {
                  setTagInput(v);
                }
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  commitTag(tagInput);
                }
              }}
              placeholder="Type tag and press Enter"
              className="w-full px-3.5 py-2 text-xs sm:text-sm border border-gray-200 rounded-lg focus:border-[#dc2626] outline-none"
            />
            <p className="text-[11px] text-gray-500">Press Enter or comma after each tag.</p>
          </div>

          {/* Card 6: Author */}
          <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-2xs space-y-2.5">
            <div className="flex items-center gap-2">
              <UserCheck className="w-4 h-4 text-[#dc2626]" />
              <h2 className="text-sm font-extrabold text-gray-900">Author</h2>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-800 mb-1.5">Select Author</label>
              <select
                value={draft.author}
                onChange={(e) => updateField('author', e.target.value)}
                className="w-full px-3.5 py-2 text-xs sm:text-sm border border-gray-200 rounded-lg bg-white outline-none"
              >
                <option value="">— Select Author —</option>
                {(authors.length > 0
                  ? authors.map((a) => a.name)
                  : ['GLA Online Academic Editorial']
                ).map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>
            </div>

            {addingAuthor ? (
              <form onSubmit={handleCreateAuthorInline} className="flex gap-2 pt-1">
                <input
                  type="text"
                  required
                  value={newAuthorName}
                  onChange={(e) => setNewAuthorName(e.target.value)}
                  placeholder="Author full name..."
                  className="flex-1 px-2.5 py-1.5 text-xs border border-gray-300 rounded-lg outline-none"
                />
                <button
                  type="submit"
                  className="px-3 py-1.5 bg-[#dc2626] text-white text-xs font-bold rounded-lg cursor-pointer"
                >
                  Add
                </button>
              </form>
            ) : (
              <button
                type="button"
                onClick={() => setAddingAuthor(true)}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#dc2626] hover:underline cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add new author</span>
              </button>
            )}
          </div>

          {/* Card 7: Table of Contents */}
          <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-2xs space-y-3">
            <div className="flex items-center gap-2 border-b border-gray-100 pb-2.5">
              <ListOrdered className="w-4 h-4 text-[#dc2626]" />
              <h2 className="text-sm font-extrabold text-gray-900">Table of Contents</h2>
            </div>

            {tocPreview.length === 0 ? (
              <p className="text-xs text-gray-400 leading-relaxed">
                TOC will auto-generate from H2/H3/H4 headings in content.
              </p>
            ) : (
              <ul className="space-y-1.5 text-xs text-gray-700">
                {tocPreview.map((h, i) => (
                  <li key={i} className={h.level === 4 ? 'pl-5' : h.level === 3 ? 'pl-2.5' : 'font-semibold'}>
                    H{h.level}: {h.text}
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Bottom Stacked Full-Width Action Buttons (Matches Screenshot 5) */}
          <div className="space-y-2.5">
            {errorMsg && (
              <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl flex items-start gap-2 font-medium">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            {successMsg && (
              <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs rounded-xl space-y-2 font-semibold">
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-700" />
                  <span>{successMsg}</span>
                </div>
                {draft.status === 'published' && draft.slug && onNavigatePublic && (
                  <button
                    type="button"
                    onClick={() => onNavigatePublic(`/blogs/${draft.slug}`)}
                    className="w-full py-2 bg-[#024b30] hover:bg-[#013824] text-white text-xs font-bold rounded-lg flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <span>View Live Article on Website</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            )}

            <button
              type="button"
              disabled={saving}
              onClick={() => handleSave('published')}
              className="w-full py-3 bg-[#dc2626] hover:bg-[#b91c1c] text-white font-bold text-sm rounded-xl shadow-sm cursor-pointer flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
            >
              <Zap className="w-4 h-4" />
              <span>{saving ? 'Publishing...' : draft.id && draft.status === 'published' ? 'Update Live Post' : 'Publish Now'}</span>
            </button>

            <button
              type="button"
              disabled={saving}
              onClick={() => {
                if (draft.status !== 'scheduled' || !draft.scheduledAt) {
                  updateField('status', 'scheduled');
                  showFeedbackError('Please select a Schedule Date & Time under Publish Settings, then click Schedule Post.');
                } else {
                  handleSave('scheduled');
                }
              }}
              className="w-full py-2.5 bg-white border border-gray-200 hover:bg-gray-50 text-gray-800 font-bold text-sm rounded-xl cursor-pointer flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
            >
              <Clock className="w-4 h-4 text-gray-700" />
              <span>Schedule Post</span>
            </button>

            <button
              type="button"
              disabled={saving}
              onClick={() => handleSave('draft')}
              className="w-full py-2.5 bg-white border border-gray-200 hover:bg-gray-50 text-gray-800 font-bold text-sm rounded-xl cursor-pointer flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
            >
              <FileText className="w-4 h-4 text-gray-700" />
              <span>Save as Draft</span>
            </button>
          </div>
        </div>
      </div>

      {/* Media Library Picker Modal */}
      {showMediaPicker && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-3xl w-full max-h-[85vh] flex flex-col overflow-hidden shadow-2xl">
            <div className="px-5 py-4 border-b border-gray-200 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-extrabold text-gray-900">
                  {mediaPickerMode === 'content' ? 'Insert Image into Blog Content' : 'Select Feature Image from Media Library'}
                </h3>
                <p className="text-[11px] text-gray-500">
                  All uploaded images are stored permanently in cloud storage.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <input
                  ref={modalFileInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/gif"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    e.target.value = '';
                    if (f) handleUploadImageFile(f, mediaPickerMode);
                  }}
                  className="hidden"
                />
                <button
                  type="button"
                  disabled={uploadingImage}
                  onClick={() => modalFileInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#024b30] hover:bg-[#013824] text-white text-xs font-bold rounded-lg cursor-pointer disabled:opacity-60"
                >
                  <Upload className="w-3.5 h-3.5 text-[#f5b318]" />
                  <span>{uploadingImage ? 'Uploading...' : 'Upload New Image'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowMediaPicker(false)}
                  className="p-1.5 rounded-full hover:bg-gray-100 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div className="p-5 overflow-y-auto grid grid-cols-2 sm:grid-cols-3 gap-4">
              {[
                { id: 'b1', url: '/gla_banner_1.webp', filename: 'GLA Campus Banner 1', altText: 'GLA Online University Campus' },
                { id: 'b2', url: '/gla_banner_2.webp', filename: 'GLA Management Banner 2', altText: 'GLA Online Management Program' },
                { id: 'b3', url: '/gla_banner_3.webp', filename: 'GLA Learning Banner 3', altText: 'GLA Online Learning Portal' },
                ...mediaList,
              ].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    if (mediaPickerMode === 'content') {
                      insertImageIntoContent(m.url, m.altText || m.filename || draft.title);
                    } else {
                      applyFeaturedImage(m.url, m.altText || '', m.titleText || '');
                    }
                    setShowMediaPicker(false);
                  }}
                  className="text-left border border-gray-200 hover:border-[#dc2626] rounded-xl overflow-hidden group cursor-pointer bg-white"
                >
                  <img
                    src={m.url}
                    alt={m.altText || m.filename}
                    onError={(e) => {
                      const imgEl = e.currentTarget;
                      if (imgEl.dataset.fbApplied) return;
                      imgEl.dataset.fbApplied = '1';
                      imgEl.src = '/gla_banner_1.webp';
                    }}
                    className="w-full h-28 object-cover bg-slate-100"
                  />
                  <div className="p-2 text-[11px] font-semibold text-gray-800 truncate group-hover:text-[#dc2626]">
                    {m.filename}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Live Preview Modal */}
      {showPreviewModal && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-3 sm:p-6">
          <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] flex flex-col overflow-hidden shadow-2xl">
            <div className="px-5 py-3.5 bg-[#0d233f] text-white flex items-center justify-between">
              <div className="text-xs font-extrabold uppercase tracking-wider text-amber-300">
                Live Blog Preview ({draft.status})
              </div>
              <button
                type="button"
                onClick={() => setShowPreviewModal(false)}
                className="p-1 hover:bg-white/10 rounded cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 sm:p-8 overflow-y-auto space-y-6">
              <span className="inline-block bg-red-50 text-[#dc2626] text-xs font-bold px-3 py-1 rounded uppercase">
                {selectedCategories[0] || draft.category}
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold font-heading text-gray-900">
                {draft.title || 'Untitled Article'}
              </h1>
              {draft.image && (
                <img
                  src={draft.image}
                  alt={draft.imageAlt || draft.title}
                  className="w-full max-h-80 object-cover rounded-2xl border border-gray-200"
                />
              )}
              {draft.excerpt && (
                <p className="text-sm sm:text-base text-gray-700 bg-slate-50 border-l-4 border-[#dc2626] p-4 rounded-r-xl">
                  {draft.excerpt}
                </p>
              )}
              <BlogRichContent
                content={draft.content}
                defaultCourse={draft.ctaCourse || inferCourseFromBlog(draft)}
                ctaTitle={draft.ctaTitle}
                ctaButtonText={draft.ctaButtonText}
                sourceBlogTitle={draft.title}
                sourceBlogSlug={draft.slug}
              />
              <FaqAccordion faqs={draft.faqs} />
            </div>
          </div>
        </div>
      )}

      {/* Insert Lead Capture Form Modal (Matches Screenshot 1 Design) */}
      {showLeadFormModal && (
        <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl border border-gray-100 p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h3 className="text-lg sm:text-xl font-bold text-[#111827]">
                {editingLeadFormActive ? 'Edit Lead Capture Form' : 'Insert Lead Capture Form'}
              </h3>
              <button
                type="button"
                onClick={() => {
                  editingLeadFormNodeRef.current = null;
                  setShowLeadFormModal(false);
                }}
                aria-label="Close Insert Lead Capture Form modal"
                className="p-1.5 rounded-lg text-slate-600 hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleConfirmLeadFormInsert} className="space-y-4">
              <div>
                <label className="block text-xs sm:text-sm font-medium text-slate-500 mb-1.5">
                  Form Headline
                </label>
                <input
                  type="text"
                  autoFocus
                  value={leadFormInputs.headline}
                  onChange={(e) =>
                    setLeadFormInputs((prev) => ({ ...prev, headline: e.target.value }))
                  }
                  placeholder="Get Free Counseling"
                  className="w-full px-3.5 py-2.5 text-sm text-gray-900 placeholder:text-gray-500 bg-white border border-gray-200 rounded-lg focus:border-[#0066e6] focus:ring-2 focus:ring-[#0066e6]/25 outline-none transition-all"
                />
              </div>

              <div>
                <label className="block text-xs sm:text-sm font-medium text-slate-500 mb-1.5">
                  Subtext (Optional)
                </label>
                <input
                  type="text"
                  value={leadFormInputs.subtext}
                  onChange={(e) =>
                    setLeadFormInputs((prev) => ({ ...prev, subtext: e.target.value }))
                  }
                  placeholder="Fill the form and our team will call you back"
                  className="w-full px-3.5 py-2.5 text-sm text-gray-900 placeholder:text-gray-500 bg-white border border-gray-200 rounded-lg focus:border-[#0066e6] focus:ring-2 focus:ring-[#0066e6]/25 outline-none transition-all"
                />
              </div>

              <div>
                <label className="block text-xs sm:text-sm font-medium text-slate-500 mb-1.5">
                  Button Text
                </label>
                <input
                  type="text"
                  value={leadFormInputs.button}
                  onChange={(e) =>
                    setLeadFormInputs((prev) => ({ ...prev, button: e.target.value }))
                  }
                  placeholder="Apply Now"
                  className="w-full px-3.5 py-2.5 text-sm text-gray-900 placeholder:text-gray-500 bg-white border border-gray-200 rounded-lg focus:border-[#0066e6] focus:ring-2 focus:ring-[#0066e6]/25 outline-none transition-all"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    editingLeadFormNodeRef.current = null;
                    setShowLeadFormModal(false);
                  }}
                  className="px-5 py-2.5 bg-[#f1f3f5] hover:bg-[#e5e7eb] text-[#1e293b] text-sm font-bold rounded-lg cursor-pointer transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-[#0066e6] hover:bg-[#0052cc] text-white text-sm font-bold rounded-lg shadow-xs cursor-pointer transition-colors"
                >
                  {editingLeadFormActive ? 'Update Form' : 'Insert Form'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Insert / Edit Hyperlink Modal (Preserves selected text reliably across browsers & iframes) */}
      {showLinkModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4"
          onClick={() => {
            editingLinkNodeRef.current = null;
            setShowLinkModal(false);
          }}
        >
          <div
            className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-gray-100 p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Link2 className="w-4 h-4 text-[#024b30]" />
                <h3 className="text-base sm:text-lg font-bold text-gray-900">
                  {editingLinkActive ? 'Edit Hyperlink' : 'Insert Hyperlink'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => {
                  editingLinkNodeRef.current = null;
                  setShowLinkModal(false);
                }}
                aria-label="Close Insert Hyperlink modal"
                className="p-1.5 rounded-lg text-slate-600 hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {linkModalError && (
              <div className="p-2.5 bg-red-50 border border-red-200 text-red-700 text-xs rounded-lg font-medium">
                {linkModalError}
              </div>
            )}

            <form onSubmit={handleConfirmLinkInsert} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Selected / Anchor Text
                </label>
                <input
                  type="text"
                  value={linkModalInputs.text}
                  onChange={(e) =>
                    setLinkModalInputs((prev) => ({ ...prev, text: e.target.value }))
                  }
                  placeholder="e.g. Apply for Online MBA"
                  className="w-full px-3.5 py-2 text-sm text-gray-900 bg-white border border-gray-200 rounded-lg focus:border-[#024b30] focus:ring-2 focus:ring-[#024b30]/20 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Link URL *
                </label>
                <input
                  type="text"
                  autoFocus
                  required
                  value={linkModalInputs.url}
                  onChange={(e) => {
                    setLinkModalError('');
                    setLinkModalInputs((prev) => ({ ...prev, url: e.target.value }));
                  }}
                  placeholder="https://glauniversity.online/program/online-mba or /apply"
                  className="w-full px-3.5 py-2 text-sm text-gray-900 bg-white border border-gray-200 rounded-lg focus:border-[#024b30] focus:ring-2 focus:ring-[#024b30]/20 outline-none"
                />
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {[
                    { label: 'Online MBA', url: '/program/online-mba' },
                    { label: 'Online MCA', url: '/program/online-mca' },
                    { label: 'Apply Now', url: '/apply' },
                    { label: 'Fee Structure', url: '/admission/fee-structure' },
                  ].map((preset) => (
                    <button
                      key={preset.url}
                      type="button"
                      onClick={() => {
                        setLinkModalError('');
                        setLinkModalInputs((prev) => ({
                          text: prev.text || preset.label,
                          url: preset.url,
                        }));
                      }}
                      className="px-2 py-0.5 text-[11px] font-semibold bg-emerald-50 hover:bg-emerald-100 text-[#024b30] rounded border border-emerald-200 cursor-pointer"
                    >
                      {preset.url}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    editingLinkNodeRef.current = null;
                    setShowLinkModal(false);
                  }}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-gray-800 text-xs sm:text-sm font-bold rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#024b30] hover:bg-[#013824] text-white text-xs sm:text-sm font-bold rounded-lg shadow-xs cursor-pointer"
                >
                  {editingLinkActive ? 'Update Link' : 'Add Link'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
