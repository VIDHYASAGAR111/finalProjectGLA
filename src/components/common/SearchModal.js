import React, { useState, useEffect } from 'react';
import { Search, X, ArrowRight, BookOpen, FileText, HelpCircle } from 'lucide-react';
import { programsData } from '../../data/programs.js';
import { faqsData } from '../../data/faqs.js';

export default function SearchModal({ isOpen, onClose, onNavigate }) {
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (!isOpen) {
      setQuery('');
      return;
    }
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  // Search logic across programs, pages, and FAQs
  const searchResults = [];

  if (query.trim().length >= 2) {
    const q = query.toLowerCase();

    // Programs
    programsData.forEach((prog) => {
      if (
        prog.title.toLowerCase().includes(q) ||
        prog.shortName.toLowerCase().includes(q) ||
        prog.description.toLowerCase().includes(q) ||
        prog.specializations.some((s) => s.name.toLowerCase().includes(q))
      ) {
        searchResults.push({
          type: 'Program',
          icon: BookOpen,
          title: prog.title,
          subtitle: `${prog.duration} • ${prog.level} Degree • ${prog.specializations.length} Specializations`,
          path: `/program/${prog.slug}`,
        });
      }
    });

    // FAQs
    Object.entries(faqsData).forEach(([cat, questions]) => {
      questions.forEach((faq) => {
        if (faq.q.toLowerCase().includes(q) || faq.a.toLowerCase().includes(q)) {
          searchResults.push({
            type: `FAQ: ${cat}`,
            icon: HelpCircle,
            title: faq.q,
            subtitle: faq.a.substring(0, 110) + '...',
            path: '/faq',
          });
        }
      });
    });

    // Main Pages
    const pages = [
      { title: 'Overview & 28+ Years Legacy', subtitle: 'About GLA Online history and vision', path: '/about-us/overview' },
      { title: 'Leadership & Chancellor Message', subtitle: 'Meet Chancellor Narayan Das Agrawal and leadership', path: '/about-us/leadership' },
      { title: 'Recognitions & Accreditations (NAAC A+, UGC-DEB)', subtitle: 'Government approvals and global accreditations', path: '/about-us/recognitions-accreditations' },
      { title: 'Admission Procedure (6 Easy Steps)', subtitle: 'Online application and document verification', path: '/admission/admission-procedure' },
      { title: 'Eligibility Criteria', subtitle: 'Academic requirements for UG & PG programs', path: '/admission/eligibility' },
      { title: 'Fee Structure & No-Cost EMI', subtitle: 'Course fees breakdown per semester and year', path: '/admission/fee-structure' },
      { title: 'Evaluation System & Grading', subtitle: '10-point scale and 70:30 term-end exam weightage', path: '/admission/evaluation-system' },
      { title: 'Academic Calendar', subtitle: 'Session schedules and downloadable dates', path: '/admission/academic-calendar' },
      { title: 'Faculty Directory', subtitle: 'Meet our academic mentors and industry experts', path: '/faculty' },
      { title: 'Contact Us (Mathura & Greater Noida)', subtitle: 'Campus address, phone lines, and inquiry form', path: '/contact-us' },
    ];

    pages.forEach((page) => {
      if (page.title.toLowerCase().includes(q) || page.subtitle.toLowerCase().includes(q)) {
        searchResults.push({
          type: 'University Page',
          icon: FileText,
          title: page.title,
          subtitle: page.subtitle,
          path: page.path,
        });
      }
    });
  }

  const handleSelect = (path) => {
    onNavigate(path);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center p-2.5 sm:p-4 pt-12 sm:pt-24 bg-black/75 backdrop-blur-xs animate-fadeIn overflow-y-auto"
      id="search-modal"
      role="dialog"
      aria-modal="true"
      aria-label="Global University Search"
    >
      <div className="fixed inset-0" onClick={onClose} aria-hidden="true" />

      <div className="relative w-full max-w-2xl bg-white rounded-lg shadow-2xl overflow-hidden z-10 border border-gray-200 max-h-[90vh] flex flex-col">
        {/* Search Input Box */}
        <div className="shrink-0 p-3.5 sm:p-5 bg-[#024b30] flex items-center gap-2.5 sm:gap-3 border-b border-emerald-900">
          <Search className="w-5 h-5 text-[#f5b318] shrink-0" />
          <input
            type="text"
            autoFocus
            id="global-search-input"
            aria-label="Search programs, fees, eligibility, exams, campus"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search programs, fees, eligibility, exams, campus..."
            className="w-full bg-transparent text-white placeholder-emerald-200/70 text-sm sm:text-lg outline-none font-medium"
          />
          <button
            type="button"
            onClick={onClose}
            id="global-search-close-btn"
            className="text-white/80 hover:text-white p-1 rounded-md hover:bg-white/10 transition-colors"
            aria-label="Close search"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Quick Suggestion Pills */}
        <div className="shrink-0 px-3.5 sm:px-5 py-2.5 sm:py-3 bg-gray-50 border-b border-gray-200 flex flex-wrap items-center gap-1.5 sm:gap-2 text-xs">
          <span className="text-gray-500 font-semibold">Popular:</span>
          {['MBA Fees', 'MCA Eligibility', 'NAAC A+', 'Admission Process', 'No-Cost EMI', 'Exam Mode'].map((term, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setQuery(term)}
              className="px-2 sm:px-2.5 py-1 bg-white hover:bg-[#024b30] hover:text-white text-gray-700 rounded-md border border-gray-300 text-[11px] sm:text-xs font-medium transition-colors cursor-pointer"
            >
              {term}
            </button>
          ))}
        </div>

        {/* Results Area */}
        <div className="p-3.5 sm:p-6 overflow-y-auto flex-1 overscroll-contain">
          {query.trim().length < 2 ? (
            <div className="text-center py-8 text-gray-500 text-sm">
              <Search className="w-10 h-10 mx-auto text-gray-300 mb-2" />
              <p>Type at least 2 characters to search across GLA Online University</p>
            </div>
          ) : searchResults.length === 0 ? (
            <div className="text-center py-8 text-gray-500 text-sm">
              <p className="font-semibold text-gray-700">No results found for &ldquo;{query}&rdquo;</p>
              <p className="text-xs mt-1">Try searching for &quot;MBA&quot;, &quot;Fee Structure&quot;, &quot;Admission&quot;, or &quot;Faculty&quot;.</p>
            </div>
          ) : (
            <div className="space-y-2">
              <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">
                Found {searchResults.length} Results
              </p>
              {searchResults.slice(0, 8).map((item, index) => {
                const IconComponent = item.icon;
                return (
                  <div
                    key={index}
                    onClick={() => handleSelect(item.path)}
                    className="p-3 rounded-lg hover:bg-emerald-50/80 cursor-pointer border border-transparent hover:border-emerald-200 transition-all flex items-start justify-between gap-3 group"
                  >
                    <div className="flex items-start gap-3">
                      <div className="p-2 rounded-md bg-emerald-100/70 text-[#024b30] group-hover:bg-[#024b30] group-hover:text-[#f5b318] transition-colors mt-0.5">
                        <IconComponent className="w-4 h-4" />
                      </div>
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 block">
                          {item.type}
                        </span>
                        <h5 className="text-sm font-bold text-gray-900 group-hover:text-[#024b30] transition-colors">
                          {item.title}
                        </h5>
                        <p className="text-xs text-gray-500 line-clamp-1 mt-0.5">
                          {item.subtitle}
                        </p>
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-gray-400 group-hover:text-[#024b30] group-hover:translate-x-1 transition-all shrink-0 mt-2" />
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
