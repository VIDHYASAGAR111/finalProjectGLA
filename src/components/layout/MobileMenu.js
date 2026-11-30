import React, { useState, useEffect } from 'react';
import { X, GraduationCap } from 'lucide-react';

export default function MobileMenu({ isOpen, onClose, currentPath, onNavigate, onOpenApply }) {
  const [openSections, setOpenSections] = useState({});

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Prevent background scrolling when drawer is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const toggleSection = (key) => {
    setOpenSections((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const handleLinkClick = (path, e) => {
    if (e) e.preventDefault();
    onNavigate(path);
    onClose();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="fixed inset-0 z-[100] overflow-hidden" id="mobile-navigation-drawer">
      {/* Dark Blurred Backdrop */}
      <div
        className="fixed inset-0 bg-black/85 backdrop-blur-md transition-opacity duration-300"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Slide-in Drawer matching image.png */}
      <aside
        aria-label="Site Navigation Drawer"
        className="fixed top-0 right-0 h-full w-full max-w-full sm:w-[380px] md:w-[420px] shadow-2xl flex flex-col justify-between overflow-hidden animate-in slide-in-from-right duration-300 z-[110]"
        style={{
          background: 'linear-gradient(331deg, #F9CE3A 0%, #436F40 100%)',
        }}
      >
        {/* Top Header with Close Button */}
        <div className="relative pt-5 sm:pt-6 px-5 sm:px-10 flex items-center justify-end">
          <button
            type="button"
            onClick={onClose}
            id="drawer-close-button"
            className="p-2 text-white hover:text-amber-200 transition-colors cursor-pointer rounded-full hover:bg-black/10 focus:outline-none"
            aria-label="Close menu drawer"
          >
            <X className="w-6 h-6 sm:w-7 sm:h-7 stroke-[2.2]" />
          </button>
        </div>

        {/* Scrollable Navigation Items */}
        <div className="flex-1 overflow-y-auto px-5 sm:px-10 py-3 sm:py-4 custom-drawer-scrollbar">
          <ul className="space-y-0 text-white select-none">
            {/* About Us (Mobile & Tablet Navigation) */}
            <li className="border-b border-dashed border-[#C6C6C6]/60 py-3 sm:py-3.5">
              <button
                type="button"
                onClick={() => toggleSection('aboutUs')}
                className="w-full flex items-center justify-between text-white hover:text-amber-100 text-[17px] sm:text-[19px] font-[500] tracking-tight transition-colors cursor-pointer text-left"
              >
                <span>About Us</span>
                <span className="w-5 h-5 border border-white/80 rounded-[2px] inline-flex items-center justify-center text-white text-[13px] font-normal shrink-0">
                  {openSections['aboutUs'] ? '−' : '+'}
                </span>
              </button>
              {openSections['aboutUs'] && (
                <ul className="pt-2 pb-1 pl-3 space-y-2 animate-in fade-in slide-in-from-top-1 duration-150">
                  <li className="border-b border-dashed border-[#C6C6C6]/30 pb-2">
                    <a
                      href="/about-us/overview"
                      onClick={(e) => handleLinkClick('/about-us/overview', e)}
                      className="text-white/95 hover:text-amber-200 text-[14px] sm:text-[15px] font-normal block transition-colors"
                    >
                      Overview
                    </a>
                  </li>
                  <li className="border-b border-dashed border-[#C6C6C6]/30 pb-2">
                    <a
                      href="/about-us/leadership"
                      onClick={(e) => handleLinkClick('/about-us/leadership', e)}
                      className="text-white/95 hover:text-amber-200 text-[14px] sm:text-[15px] font-normal block transition-colors"
                    >
                      Leadership
                    </a>
                  </li>
                  <li className="pt-0.5">
                    <a
                      href="/about-us/recognitions-accreditations"
                      onClick={(e) => handleLinkClick('/about-us/recognitions-accreditations', e)}
                      className="text-white/95 hover:text-amber-200 text-[14px] sm:text-[15px] font-normal block transition-colors"
                    >
                      Recognitions &amp; Accreditations
                    </a>
                  </li>
                </ul>
              )}
            </li>

            {/* Admissions (Mobile & Tablet Navigation) */}
            <li className="border-b border-dashed border-[#C6C6C6]/60 py-3 sm:py-3.5">
              <button
                type="button"
                onClick={() => toggleSection('admissions')}
                className="w-full flex items-center justify-between text-white hover:text-amber-100 text-[17px] sm:text-[19px] font-[500] tracking-tight transition-colors cursor-pointer text-left"
              >
                <span>Admissions</span>
                <span className="w-5 h-5 border border-white/80 rounded-[2px] inline-flex items-center justify-center text-white text-[13px] font-normal shrink-0">
                  {openSections['admissions'] ? '−' : '+'}
                </span>
              </button>
              {openSections['admissions'] && (
                <ul className="pt-2 pb-1 pl-3 space-y-2 animate-in fade-in slide-in-from-top-1 duration-150">
                  <li className="border-b border-dashed border-[#C6C6C6]/30 pb-2">
                    <a
                      href="/admission/admission-procedure"
                      onClick={(e) => handleLinkClick('/admission/admission-procedure', e)}
                      className="text-white/95 hover:text-amber-200 text-[14px] sm:text-[15px] font-normal block transition-colors"
                    >
                      Admission Procedure
                    </a>
                  </li>
                  <li className="border-b border-dashed border-[#C6C6C6]/30 pb-2">
                    <a
                      href="/admission/eligibility"
                      onClick={(e) => handleLinkClick('/admission/eligibility', e)}
                      className="text-white/95 hover:text-amber-200 text-[14px] sm:text-[15px] font-normal block transition-colors"
                    >
                      Eligibility Criteria
                    </a>
                  </li>
                  <li className="border-b border-dashed border-[#C6C6C6]/30 pb-2">
                    <a
                      href="/admission/fee-structure"
                      onClick={(e) => handleLinkClick('/admission/fee-structure', e)}
                      className="text-white/95 hover:text-amber-200 text-[14px] sm:text-[15px] font-normal block transition-colors"
                    >
                      Fee Structure
                    </a>
                  </li>
                  <li className="border-b border-dashed border-[#C6C6C6]/30 pb-2">
                    <a
                      href="/admission/evaluation-system"
                      onClick={(e) => handleLinkClick('/admission/evaluation-system', e)}
                      className="text-white/95 hover:text-amber-200 text-[14px] sm:text-[15px] font-normal block transition-colors"
                    >
                      Evaluation System
                    </a>
                  </li>
                  <li className="pt-0.5">
                    <a
                      href="/admission/academic-calendar"
                      onClick={(e) => handleLinkClick('/admission/academic-calendar', e)}
                      className="text-white/95 hover:text-amber-200 text-[14px] sm:text-[15px] font-normal block transition-colors"
                    >
                      Academic Calendar
                    </a>
                  </li>
                </ul>
              )}
            </li>

            {/* Meet Our Faculty */}
            <li className="border-b border-dashed border-[#C6C6C6]/60 py-3 sm:py-3.5">
              <a
                href="/faculty"
                onClick={(e) => handleLinkClick('/faculty', e)}
                className="text-white hover:text-amber-100 text-[17px] sm:text-[19px] font-[500] tracking-tight block transition-colors"
              >
                Meet Our Faculty
              </a>
            </li>

            {/* Programs (Essential on mobile viewports) */}
            <li className="border-b border-dashed border-[#C6C6C6]/60 py-3 sm:py-3.5">
              <button
                type="button"
                onClick={() => toggleSection('programs')}
                className="w-full flex items-center justify-between text-white hover:text-amber-100 text-[17px] sm:text-[19px] font-[500] tracking-tight transition-colors cursor-pointer text-left"
              >
                <span>Programs</span>
                <span className="w-5 h-5 border border-white/80 rounded-[2px] inline-flex items-center justify-center text-white text-[13px] font-normal shrink-0">
                  {openSections['programs'] ? '−' : '+'}
                </span>
              </button>
              {openSections['programs'] && (
                <ul className="pt-2 pb-1 pl-3 space-y-2 animate-in fade-in slide-in-from-top-1 duration-150">
                  <li className="border-b border-dashed border-[#C6C6C6]/30 pb-2">
                    <a
                      href="/program/online-mba"
                      onClick={(e) => handleLinkClick('/program/online-mba', e)}
                      className="text-white/95 hover:text-amber-200 text-[14px] sm:text-[15px] font-normal block transition-colors"
                    >
                      Online MBA
                    </a>
                  </li>
                  <li className="border-b border-dashed border-[#C6C6C6]/30 pb-2">
                    <a
                      href="/program/online-mca"
                      onClick={(e) => handleLinkClick('/program/online-mca', e)}
                      className="text-white/95 hover:text-amber-200 text-[14px] sm:text-[15px] font-normal block transition-colors"
                    >
                      Online MCA
                    </a>
                  </li>
                  <li className="border-b border-dashed border-[#C6C6C6]/30 pb-2">
                    <a
                      href="/program/online-bba"
                      onClick={(e) => handleLinkClick('/program/online-bba', e)}
                      className="text-white/95 hover:text-amber-200 text-[14px] sm:text-[15px] font-normal block transition-colors"
                    >
                      Online BBA
                    </a>
                  </li>
                  <li className="border-b border-dashed border-[#C6C6C6]/30 pb-2">
                    <a
                      href="/program/online-bca"
                      onClick={(e) => handleLinkClick('/program/online-bca', e)}
                      className="text-white/95 hover:text-amber-200 text-[14px] sm:text-[15px] font-normal block transition-colors"
                    >
                      Online BCA
                    </a>
                  </li>
                  <li className="pt-0.5">
                    <a
                      href="/program/online-bcom-hons"
                      onClick={(e) => handleLinkClick('/program/online-bcom-hons', e)}
                      className="text-white/95 hover:text-amber-200 text-[14px] sm:text-[15px] font-normal block transition-colors"
                    >
                      Online B.Com (Hons.)
                    </a>
                  </li>
                </ul>
              )}
            </li>

            {/* Events @ GLA matching screenshot */}
            <li className="border-b border-dashed border-[#C6C6C6]/60 py-3 sm:py-3.5">
              <button
                type="button"
                onClick={() => toggleSection('events')}
                className="w-full flex items-center justify-between text-white hover:text-amber-100 text-[17px] sm:text-[19px] font-[500] tracking-tight transition-colors cursor-pointer text-left"
              >
                <span>Events @ GLA</span>
                <span className="w-5 h-5 border border-white/80 rounded-[2px] inline-flex items-center justify-center text-white text-[13px] font-normal shrink-0">
                  {openSections['events'] ? '−' : '+'}
                </span>
              </button>
              {openSections['events'] && (
                <ul className="pt-2 pb-1 pl-3 space-y-2 animate-in fade-in slide-in-from-top-1 duration-150">
                  <li className="border-b border-dashed border-[#C6C6C6]/30 pb-2">
                    <a
                      href="/events"
                      onClick={(e) => handleLinkClick('/events', e)}
                      className="text-white/95 hover:text-amber-200 text-[14px] sm:text-[15px] font-normal block transition-colors"
                    >
                      News and Events
                    </a>
                  </li>
                  <li className="border-b border-dashed border-[#C6C6C6]/30 pb-2">
                    <a
                      href="/events?tab=media"
                      onClick={(e) => handleLinkClick('/events?tab=media', e)}
                      className="text-white/95 hover:text-amber-200 text-[14px] sm:text-[15px] font-normal block transition-colors"
                    >
                      Media Coverage
                    </a>
                  </li>
                  <li className="pt-0.5">
                    <a
                      href="/events?tab=cdoe"
                      onClick={(e) => handleLinkClick('/events?tab=cdoe', e)}
                      className="text-white/95 hover:text-amber-200 text-[14px] sm:text-[15px] font-normal block transition-colors"
                    >
                      CDOE Events
                    </a>
                  </li>
                </ul>
              )}
            </li>

            {/* FAQs */}
            <li className="border-b border-dashed border-[#C6C6C6]/60 py-3 sm:py-3.5">
              <a
                href="/faq"
                onClick={(e) => handleLinkClick('/faq', e)}
                className="text-white hover:text-amber-100 text-[17px] sm:text-[19px] font-[500] tracking-tight block transition-colors"
              >
                FAQs
              </a>
            </li>

            {/* Testimonials */}
            <li className="border-b border-dashed border-[#C6C6C6]/60 py-3 sm:py-3.5">
              <a
                href="/testimonials"
                onClick={(e) => handleLinkClick('/testimonials', e)}
                className="text-white hover:text-amber-100 text-[17px] sm:text-[19px] font-[500] tracking-tight block transition-colors"
              >
                Testimonials
              </a>
            </li>

            {/* Blog */}
            <li className="border-b border-dashed border-[#C6C6C6]/60 py-3 sm:py-3.5">
              <a
                href="/blogs"
                onClick={(e) => handleLinkClick('/blogs', e)}
                className="text-white hover:text-amber-100 text-[17px] sm:text-[19px] font-[500] tracking-tight block transition-colors"
              >
                Blog
              </a>
            </li>

            {/* Quick Links matching screenshot */}
            <li className="border-b border-dashed border-[#C6C6C6]/60 py-3 sm:py-3.5">
              <button
                type="button"
                onClick={() => toggleSection('quickLinks')}
                className="w-full flex items-center justify-between text-white hover:text-amber-100 text-[17px] sm:text-[19px] font-[500] tracking-tight transition-colors cursor-pointer text-left"
              >
                <span>Quick Links</span>
                <span className="w-5 h-5 border border-white/80 rounded-[2px] inline-flex items-center justify-center text-white text-[13px] font-normal shrink-0">
                  {openSections['quickLinks'] ? '−' : '+'}
                </span>
              </button>
              {openSections['quickLinks'] && (
                <ul className="pt-2 pb-1 pl-3 space-y-2 animate-in fade-in slide-in-from-top-1 duration-150">
                  <li className="border-b border-dashed border-[#C6C6C6]/30 pb-2">
                    <a
                      href="/terms-conditions"
                      onClick={(e) => handleLinkClick('/terms-conditions', e)}
                      className="text-white/95 hover:text-amber-200 text-[14px] sm:text-[15px] font-normal block transition-colors"
                    >
                      Terms & Conditions
                    </a>
                  </li>
                  <li className="border-b border-dashed border-[#C6C6C6]/30 pb-2">
                    <a
                      href="/privacy-policy"
                      onClick={(e) => handleLinkClick('/privacy-policy', e)}
                      className="text-white/95 hover:text-amber-200 text-[14px] sm:text-[15px] font-normal block transition-colors"
                    >
                      Privacy Policy
                    </a>
                  </li>
                  <li className="pt-0.5">
                    <a
                      href="/disclaimer"
                      onClick={(e) => handleLinkClick('/disclaimer', e)}
                      className="text-white/95 hover:text-amber-200 text-[14px] sm:text-[15px] font-normal block transition-colors"
                    >
                      Disclaimer
                    </a>
                  </li>
                </ul>
              )}
            </li>

            {/* Mandatory Disclosure */}
            <li className="border-b border-dashed border-[#C6C6C6]/60 py-3 sm:py-3.5">
              <a
                href="/mandatory-disclosure"
                onClick={(e) => handleLinkClick('/mandatory-disclosure', e)}
                className="text-white hover:text-amber-100 text-[17px] sm:text-[19px] font-[500] tracking-tight block transition-colors"
              >
                Mandatory Disclosure
              </a>
            </li>

            {/* Contact Us */}
            <li className="border-b border-dashed border-[#C6C6C6]/60 py-3 sm:py-3.5">
              <a
                href="/contact-us"
                onClick={(e) => handleLinkClick('/contact-us', e)}
                className="text-white hover:text-amber-100 text-[17px] sm:text-[19px] font-[500] tracking-tight block transition-colors"
              >
                Contact Us
              </a>
            </li>
          </ul>
        </div>

        {/* Action Buttons for Mobile/Tablet convenience */}
        <div className="p-6 border-t border-white/20 bg-black/10 flex flex-col gap-2.5">
          <button
            type="button"
            onClick={() => {
              if (onOpenApply) onOpenApply();
              onClose();
            }}
            id="drawer-apply-now-btn"
            className="w-full bg-[#024b30] hover:bg-[#013824] text-white font-bold py-2.5 px-4 rounded-md shadow-md text-sm flex items-center justify-center gap-2 cursor-pointer transition-colors border border-amber-300/40"
          >
            <GraduationCap className="w-4 h-4 text-[#f5b318]" />
            <span>Apply Now 2026</span>
          </button>
        </div>
      </aside>
    </div>
  );
}
