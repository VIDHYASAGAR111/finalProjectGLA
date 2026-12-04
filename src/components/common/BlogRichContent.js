import React, { useState } from 'react';
import { ChevronDown, ArrowRight, GraduationCap } from 'lucide-react';
import { isSafeBlogUrl, slugifyText } from '../../lib/blogSeo.js';
import { GlobalEnquiryForm } from './GlobalEnquiryForm.js';

// Safe inline token renderer (bold, italic, underline, code, safe links) without raw HTML injection
export function renderSafeInlineTokens(text, onNavigate) {
  const tokenRegex = /(\*\*[^*]+\*\*|__[^_]+__|\*[^*\n]+\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/g;
  const parts = String(text || '').split(tokenRegex);

  return parts.map((part, idx) => {
    if (!part) return null;

    const boldMatch = part.match(/^\*\*([^*]+)\*\*$/);
    if (boldMatch) {
      return (
        <strong key={idx} className="font-bold text-gray-900">
          {boldMatch[1]}
        </strong>
      );
    }

    const underlineMatch = part.match(/^__([^_]+)__$/);
    if (underlineMatch) {
      return (
        <u key={idx} className="underline decoration-[#f5b318] decoration-2 underline-offset-2">
          {underlineMatch[1]}
        </u>
      );
    }

    const italicMatch = part.match(/^\*([^*\n]+)\*$/);
    if (italicMatch) {
      return (
        <em key={idx} className="italic text-gray-800">
          {italicMatch[1]}
        </em>
      );
    }

    const codeMatch = part.match(/^`([^`]+)`$/);
    if (codeMatch) {
      return (
        <code key={idx} className="px-1.5 py-0.5 bg-slate-100 text-[#024b30] rounded text-[0.9em] font-mono">
          {codeMatch[1]}
        </code>
      );
    }

    const linkMatch = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (linkMatch) {
      const label = linkMatch[1];
      const href = linkMatch[2].trim();
      if (!isSafeBlogUrl(href)) {
        return <span key={idx}>{label}</span>;
      }
      const isInternal = href.startsWith('/');
      return (
        <a
          key={idx}
          href={href}
          onClick={
            isInternal && onNavigate
              ? (e) => {
                  e.preventDefault();
                  onNavigate(href);
                }
              : undefined
          }
          target={isInternal ? undefined : '_blank'}
          rel={isInternal ? undefined : 'noopener noreferrer'}
          className="text-[#024b30] font-semibold underline decoration-[#f5b318] decoration-2 underline-offset-2 hover:text-emerald-900"
        >
          {label}
        </a>
      );
    }

    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

// Convert safe HTML tags written in source view into normalized structured Markdown safely
function normalizeBasicHtmlToStructuredText(input = '') {
  if (!/<[a-z][\s\S]*>/i.test(input)) return input;
  return String(input)
    .replace(/<h1[^>]*>([\s\S]*?)<\/h1>/gi, '\n\n# $1\n\n')
    .replace(/<h2[^>]*>([\s\S]*?)<\/h2>/gi, '\n\n## $1\n\n')
    .replace(/<h3[^>]*>([\s\S]*?)<\/h3>/gi, '\n\n### $1\n\n')
    .replace(/<h4[^>]*>([\s\S]*?)<\/h4>/gi, '\n\n#### $1\n\n')
    .replace(/<(strong|b)[^>]*>([\s\S]*?)<\/\1>/gi, '**$2**')
    .replace(/<(em|i)[^>]*>([\s\S]*?)<\/\1>/gi, '*$2*')
    .replace(/<u[^>]*>([\s\S]*?)<\/u>/gi, '__$1__')
    .replace(/<li[^>]*>([\s\S]*?)<\/li>/gi, '\n- $1')
    .replace(/<blockquote[^>]*>([\s\S]*?)<\/blockquote>/gi, '\n> $1\n')
    .replace(/<a[^>]+href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi, '[$2]($1)')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/p>/gi, '\n\n')
    .replace(/<[^>]+>/g, '');
}

export function FaqAccordion({ faqs = [] }) {
  const [openIdx, setOpenIdx] = useState(0);
  const validFaqs = Array.isArray(faqs) ? faqs.filter((f) => f?.question && f?.answer) : [];
  if (validFaqs.length === 0) return null;

  return (
    <section className="my-8 bg-slate-50 border border-slate-200 rounded-2xl p-5 sm:p-6">
      <h2 className="text-lg sm:text-xl font-extrabold font-heading text-gray-900 mb-4">
        Frequently Asked Questions
      </h2>
      <div className="space-y-2.5">
        {validFaqs.map((faq, idx) => {
          const isOpen = openIdx === idx;
          return (
            <div key={idx} className="bg-white border border-gray-200 rounded-xl overflow-hidden">
              <button
                type="button"
                onClick={() => setOpenIdx(isOpen ? -1 : idx)}
                className="w-full px-4 py-3.5 text-left flex items-center justify-between gap-3 font-bold text-xs sm:text-sm text-gray-900 hover:bg-emerald-50/40 cursor-pointer"
                aria-expanded={isOpen}
              >
                <span>{faq.question}</span>
                <ChevronDown
                  className={`w-4 h-4 shrink-0 text-[#024b30] transition-transform ${
                    isOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>
              {isOpen && (
                <div className="px-4 pb-4 pt-1 text-xs sm:text-sm text-gray-700 leading-relaxed border-t border-gray-100">
                  {faq.answer}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}

export function BlogRichContent({
  content,
  onNavigate,
  onOpenApplyModal,
  defaultCourse,
  ctaTitle = 'Admissions Open for 2026-27 Batch',
  ctaButtonText = 'Apply Now',
  sourceBlogTitle = '',
  sourceBlogSlug = '',
}) {
  const normalized = normalizeBasicHtmlToStructuredText(content || '');
  const lines = normalized.split(/\r?\n/);
  const blocks = [];

  let ulBuffer = [];
  let olBuffer = [];
  let tableBuffer = [];
  let currentAlign = 'left';

  const flushUl = (key) => {
    if (ulBuffer.length > 0) {
      blocks.push(
        <ul key={`${key}-ul`} className="list-disc pl-6 space-y-2 my-4 text-gray-700">
          {ulBuffer.map((item, i) => (
            <li key={i} className="leading-relaxed text-sm sm:text-base">
              {renderSafeInlineTokens(item, onNavigate)}
            </li>
          ))}
        </ul>
      );
      ulBuffer = [];
    }
  };

  const flushOl = (key) => {
    if (olBuffer.length > 0) {
      blocks.push(
        <ol key={`${key}-ol`} className="list-decimal pl-6 space-y-2 my-4 text-gray-700">
          {olBuffer.map((item, i) => (
            <li key={i} className="leading-relaxed text-sm sm:text-base">
              {renderSafeInlineTokens(item, onNavigate)}
            </li>
          ))}
        </ol>
      );
      olBuffer = [];
    }
  };

  const flushTable = (key) => {
    if (tableBuffer.length >= 2) {
      const parseCells = (row) =>
        row
          .replace(/^\|/, '')
          .replace(/\|$/, '')
          .split('|')
          .map((c) => c.trim());

      const headers = parseCells(tableBuffer[0]);
      const dataRows = tableBuffer
        .slice(1)
        .filter((row) => !/^\|?[\s:-]+\|/.test(row))
        .map(parseCells);

      blocks.push(
        <div key={`${key}-tbl`} className="my-6 overflow-x-auto rounded-xl border border-gray-200 shadow-xs">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="bg-[#024b30] text-white">
                {headers.map((h, i) => (
                  <th key={i} className="py-3 px-4 font-bold">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 bg-white">
              {dataRows.map((row, rIdx) => (
                <tr key={rIdx} className={rIdx % 2 === 1 ? 'bg-slate-50' : ''}>
                  {row.map((cell, cIdx) => (
                    <td key={cIdx} className="py-2.5 px-4 text-gray-700">
                      {renderSafeInlineTokens(cell, onNavigate)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    }
    tableBuffer = [];
  };

  const flushAll = (key) => {
    flushUl(key);
    flushOl(key);
    flushTable(key);
  };

  lines.forEach((rawLine, idx) => {
    const trimmed = rawLine.trim();

    if (!trimmed) {
      flushAll(`b-${idx}`);
      return;
    }

    if (trimmed === ':::center') {
      flushAll(`b-${idx}`);
      currentAlign = 'center';
      return;
    }
    if (trimmed === ':::right') {
      flushAll(`b-${idx}`);
      currentAlign = 'right';
      return;
    }
    if (trimmed === ':::') {
      flushAll(`b-${idx}`);
      currentAlign = 'left';
      return;
    }

    // Embedded Apply Now CTA Marker
    if (trimmed === '[APPLY_NOW_CTA]') {
      flushAll(`b-${idx}`);
      blocks.push(
        <div
          key={`cta-${idx}`}
          className="my-7 p-5 sm:p-6 bg-gradient-to-r from-[#024b30] to-[#013320] text-white rounded-2xl shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-emerald-800"
        >
          <div>
            <div className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wider text-[#f5b318]">
              <GraduationCap className="w-3.5 h-3.5" />
              <span>GLA Online Admissions 2026</span>
            </div>
            <h4 className="text-base sm:text-lg font-extrabold font-heading text-white mt-0.5">{ctaTitle}</h4>
            <p className="text-xs text-emerald-100 mt-0.5">UGC-Entitled • NAAC A+ • No-Cost EMI Available</p>
          </div>
          <button
            type="button"
            onClick={() => onOpenApplyModal?.(defaultCourse)}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-[#f5b318] hover:bg-[#e5a40c] text-gray-950 font-extrabold text-xs sm:text-sm rounded-xl shadow cursor-pointer shrink-0 transition-colors"
          >
            <span>{ctaButtonText}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      );
      return;
    }

    // Embedded Inline Lead Form Marker (supports [LEAD_FORM] and [LEAD_FORM headline="..." subtext="..." button="..."])
    const leadFormMatch = trimmed.match(/^\[LEAD_FORM(?:\s+([^\]]+))?\]$/);
    if (leadFormMatch) {
      flushAll(`b-${idx}`);
      const attrsRaw = leadFormMatch[1] || '';
      const readAttr = (key) => {
        const m = attrsRaw.match(new RegExp(`${key}="([^"]*)"`, 'i'));
        return m ? m[1].replace(/&quot;/g, '"').trim() : '';
      };
      const customHeadline = readAttr('headline');
      const customSubtext = readAttr('subtext');
      const customButton = readAttr('button');

      blocks.push(
        <div key={`lf-${idx}`} className="my-8">
          <GlobalEnquiryForm
            defaultCourse={defaultCourse}
            sourceType="blog"
            sourcePage={sourceBlogTitle ? `Blog: ${sourceBlogTitle}` : 'Blog Inline Lead Form'}
            sourceBlogTitle={sourceBlogTitle}
            sourceBlogSlug={sourceBlogSlug}
            formName="Blog Embedded Inline Lead Form"
            title={customHeadline || ctaTitle || ''}
            subtitle={customSubtext || undefined}
            buttonText={customButton || ctaButtonText || 'Apply Now'}
          />
        </div>
      );
      return;
    }

    // Markdown Table Row
    if (trimmed.startsWith('|') && trimmed.endsWith('|')) {
      flushUl(`b-${idx}`);
      flushOl(`b-${idx}`);
      tableBuffer.push(trimmed);
      return;
    }
    flushTable(`b-${idx}`);

    // Headings H1, H2, H3, H4
    const h1 = trimmed.match(/^#\s+(.+)$/);
    if (h1) {
      flushAll(`b-${idx}`);
      const rawText = h1[1].trim();
      const plainHeading = rawText.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1');
      blocks.push(
        <h2
          key={`h1-${idx}`}
          id={slugifyText(plainHeading) || `h1-${idx}`}
          className={`text-2xl sm:text-3xl font-extrabold font-heading text-gray-900 mt-8 mb-3 scroll-mt-24 ${
            currentAlign === 'center' ? 'text-center' : currentAlign === 'right' ? 'text-right' : ''
          }`}
        >
          {renderSafeInlineTokens(rawText, onNavigate)}
        </h2>
      );
      return;
    }

    const h2 = trimmed.match(/^##\s+(.+)$/);
    if (h2) {
      flushAll(`b-${idx}`);
      const rawText = h2[1].trim();
      const plainHeading = rawText.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1');
      blocks.push(
        <h2
          key={`h2-${idx}`}
          id={slugifyText(plainHeading) || `sec-${idx}`}
          className={`text-xl sm:text-2xl font-extrabold font-heading text-gray-900 mt-8 mb-3 scroll-mt-24 ${
            currentAlign === 'center' ? 'text-center' : currentAlign === 'right' ? 'text-right' : ''
          }`}
        >
          {renderSafeInlineTokens(rawText, onNavigate)}
        </h2>
      );
      return;
    }

    const h3 = trimmed.match(/^###\s+(.+)$/);
    if (h3) {
      flushAll(`b-${idx}`);
      const rawText = h3[1].trim();
      const plainHeading = rawText.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1');
      blocks.push(
        <h3
          key={`h3-${idx}`}
          id={slugifyText(plainHeading) || `sub-${idx}`}
          className={`text-lg sm:text-xl font-bold font-heading text-[#024b30] mt-6 mb-2 scroll-mt-24 ${
            currentAlign === 'center' ? 'text-center' : currentAlign === 'right' ? 'text-right' : ''
          }`}
        >
          {renderSafeInlineTokens(rawText, onNavigate)}
        </h3>
      );
      return;
    }

    const h4 = trimmed.match(/^####\s+(.+)$/);
    if (h4) {
      flushAll(`b-${idx}`);
      const rawText = h4[1].trim();
      const plainHeading = rawText.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1');
      blocks.push(
        <h4
          key={`h4-${idx}`}
          id={slugifyText(plainHeading) || `sub4-${idx}`}
          className="text-base sm:text-lg font-bold font-heading text-gray-800 mt-5 mb-2 scroll-mt-24"
        >
          {renderSafeInlineTokens(rawText, onNavigate)}
        </h4>
      );
      return;
    }

    // Inline Image ![alt](url)
    const imgMatch = trimmed.match(/^!\[([^\]]*)\]\(([^)]+)\)$/);
    if (imgMatch && isSafeBlogUrl(imgMatch[2].trim())) {
      flushAll(`b-${idx}`);
      blocks.push(
        <figure key={`img-${idx}`} className="my-6 rounded-xl overflow-hidden border border-gray-200 bg-gray-50">
          <img
            src={imgMatch[2].trim()}
            alt={imgMatch[1] || sourceBlogTitle || 'Article illustration'}
            onError={(e) => {
              const imgEl = e.currentTarget;
              if (imgEl.dataset.fbApplied) return;
              imgEl.dataset.fbApplied = '1';
              imgEl.src = '/gla_banner_1.webp';
            }}
            className="w-full h-auto max-h-[420px] object-cover block"
            loading="lazy"
          />
          {imgMatch[1] && (
            <figcaption className="px-4 py-2 text-xs text-gray-500 text-center bg-slate-50 border-t border-gray-100">
              {imgMatch[1]}
            </figcaption>
          )}
        </figure>
      );
      return;
    }

    // Blockquote
    const quoteMatch = trimmed.match(/^>\s+(.+)$/);
    if (quoteMatch) {
      flushAll(`b-${idx}`);
      blocks.push(
        <blockquote
          key={`bq-${idx}`}
          className="my-5 pl-4 pr-4 py-3 border-l-4 border-[#024b30] bg-emerald-50/50 rounded-r-xl italic text-gray-800 text-sm sm:text-base"
        >
          {renderSafeInlineTokens(quoteMatch[1], onNavigate)}
        </blockquote>
      );
      return;
    }

    // Bullet List
    const bullet = trimmed.match(/^[-*]\s+(.+)$/);
    if (bullet) {
      flushOl(`b-${idx}`);
      ulBuffer.push(bullet[1]);
      return;
    }

    // Numbered List
    const numItem = trimmed.match(/^\d+\.\s+(.+)$/);
    if (numItem) {
      flushUl(`b-${idx}`);
      olBuffer.push(numItem[1]);
      return;
    }

    flushAll(`b-${idx}`);
    blocks.push(
      <p
        key={`p-${idx}`}
        className={`text-gray-700 leading-relaxed my-3.5 text-sm sm:text-base ${
          currentAlign === 'center' ? 'text-center' : currentAlign === 'right' ? 'text-right' : ''
        }`}
      >
        {renderSafeInlineTokens(trimmed, onNavigate)}
      </p>
    );
  });

  flushAll('end');
  return <div>{blocks}</div>;
}
