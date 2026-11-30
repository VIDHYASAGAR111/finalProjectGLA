import React, { useState } from 'react';
import { Facebook, Instagram, Youtube, Linkedin, MapPin, Phone, Mail, Award, AlertCircle, X } from 'lucide-react';
import { footerLinks } from '../../data/navigation.js';
import { CONTACT_INFO, SOCIAL_LINKS, getMailtoUrl } from '../../lib/constants.js';
import GlaLogo from '../common/GlaLogo.js';

export default function Footer({ onNavigate, onOpenApply }) {
  const [socialError, setSocialError] = useState('');

  const handleLinkClick = (path, e) => {
    e.preventDefault();
    onNavigate(path);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSocialClick = (platform, e) => {
    e.preventDefault();
    setSocialError(
      SOCIAL_LINKS.errorMessage ||
        `Official ${platform} channel is undergoing scheduled maintenance. For admissions, please call ${CONTACT_INFO.phone} or email ${CONTACT_INFO.email}.`
    );
    setTimeout(() => {
      setSocialError('');
    }, 5000);
  };

  return (
    <footer className="bg-[#013320] text-gray-300 pt-14 pb-24 md:pb-14 border-t border-emerald-950 relative">
      <div className="gla-container">
        {/* Main University Info & Links Row */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 pb-10 border-b border-emerald-900/60">
          {/* Col 1: University Identity */}
          <div className="space-y-4">
            <GlaLogo variant="footer" />
            <p className="text-xs text-gray-300 leading-relaxed">
              GLA Online extends the 28+ years legacy of academic excellence of GLA University, delivering UGC-entitled, NAAC A+ accredited online degree programs for learners worldwide.
            </p>
            <div className="text-xs text-amber-300 bg-emerald-950/80 p-2.5 rounded border border-amber-400/20">
              <strong>Accreditation:</strong> NAAC A+ (Score 3.46) • UGC-DEB Approved • AICTE Approved • NIRF Ranked
            </div>
          </div>

          {/* Col 2: Online Degree Programs */}
          <div>
            <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-3.5 font-heading">
              Degree Programs
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <a
                  href="/program/online-mba"
                  onClick={(e) => handleLinkClick('/program/online-mba', e)}
                  className="hover:text-[#f5b318] transition-colors flex items-center gap-1.5"
                >
                  <span className="text-emerald-400 font-bold">PG</span> Master of Business Administration (MBA)
                </a>
              </li>
              <li>
                <a
                  href="/program/online-mca"
                  onClick={(e) => handleLinkClick('/program/online-mca', e)}
                  className="hover:text-[#f5b318] transition-colors flex items-center gap-1.5"
                >
                  <span className="text-emerald-400 font-bold">PG</span> Master of Computer Applications (MCA)
                </a>
              </li>
              <li>
                <a
                  href="/program/online-bba"
                  onClick={(e) => handleLinkClick('/program/online-bba', e)}
                  className="hover:text-[#f5b318] transition-colors flex items-center gap-1.5"
                >
                  <span className="text-amber-400 font-bold">UG</span> Bachelor of Business Administration (BBA)
                </a>
              </li>
              <li>
                <a
                  href="/program/online-bca"
                  onClick={(e) => handleLinkClick('/program/online-bca', e)}
                  className="hover:text-[#f5b318] transition-colors flex items-center gap-1.5"
                >
                  <span className="text-amber-400 font-bold">UG</span> Bachelor of Computer Applications (BCA)
                </a>
              </li>
              <li>
                <a
                  href="/program/online-bcom-hons"
                  onClick={(e) => handleLinkClick('/program/online-bcom-hons', e)}
                  className="hover:text-[#f5b318] transition-colors flex items-center gap-1.5"
                >
                  <span className="text-amber-400 font-bold">UG</span> Bachelor of Commerce (Hons.) [B.Com]
                </a>
              </li>
            </ul>
          </div>

          {/* Col 3: Admissions & Academics */}
          <div>
            <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-3.5 font-heading">
              Admissions & Verification
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <a
                  href="/admission/admission-procedure"
                  onClick={(e) => handleLinkClick('/admission/admission-procedure', e)}
                  className="hover:text-[#f5b318] transition-colors"
                >
                  Step-by-Step Admission Procedure
                </a>
              </li>
              <li>
                <a
                  href="/admission/eligibility"
                  onClick={(e) => handleLinkClick('/admission/eligibility', e)}
                  className="hover:text-[#f5b318] transition-colors"
                >
                  Course Eligibility Criteria
                </a>
              </li>
              <li>
                <a
                  href="/admission/fee-structure"
                  onClick={(e) => handleLinkClick('/admission/fee-structure', e)}
                  className="hover:text-[#f5b318] transition-colors"
                >
                  Transparent Fee Structure & EMI
                </a>
              </li>
              <li>
                <a
                  href="/admission/evaluation-system"
                  onClick={(e) => handleLinkClick('/admission/evaluation-system', e)}
                  className="hover:text-[#f5b318] transition-colors"
                >
                  Grading & Evaluation System
                </a>
              </li>
              <li>
                <a
                  href="/admission/academic-calendar"
                  onClick={(e) => handleLinkClick('/admission/academic-calendar', e)}
                  className="hover:text-[#f5b318] transition-colors"
                >
                  Academic Calendars (PDFs)
                </a>
              </li>
              <li>
                <a
                  href="/mandatory-disclosure"
                  onClick={(e) => handleLinkClick('/mandatory-disclosure', e)}
                  className="hover:text-[#f5b318] transition-colors"
                >
                  Mandatory Disclosures (CIQA/UGC)
                </a>
              </li>
            </ul>
          </div>

          {/* Col 4: Official Campuses & Contact */}
          <div className="space-y-3 text-xs">
            <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-3.5 font-heading">
              Official Campuses
            </h4>
            <div className="space-y-1">
              <span className="font-bold text-white flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-[#f5b318]" /> Mathura Campus:
              </span>
              <p className="text-gray-300 pl-4">{CONTACT_INFO.mathuraCampus.address}</p>
            </div>
            <div className="space-y-1 pt-1">
              <span className="font-bold text-white flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-[#f5b318]" /> Greater Noida Campus:
              </span>
              <p className="text-gray-300 pl-4">{CONTACT_INFO.noidaCampus.address}</p>
            </div>
            <div className="pt-2 space-y-1">
              <div className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-[#f5b318]" />
                <a href={CONTACT_INFO.telLink || `tel:${CONTACT_INFO.phone}`} className="hover:text-white font-medium">
                  {CONTACT_INFO.phone}
                </a>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-[#f5b318]" />
                <a href={getMailtoUrl('Admission & Support Enquiry', 'Website Footer')} className="hover:text-white font-medium">
                  {CONTACT_INFO.email}
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Navigation Bar */}
        <div className="py-6 flex flex-wrap items-center justify-center gap-x-4 sm:gap-x-6 gap-y-2 text-xs font-semibold text-gray-300 border-b border-emerald-900/40">
          {footerLinks.primary.map((link, idx) => (
            <a
              key={idx}
              href={link.path}
              onClick={(e) => handleLinkClick(link.path, e)}
              className="hover:text-[#f5b318] transition-colors"
            >
              {link.title}
            </a>
          ))}
          <a
            href="/blogs"
            onClick={(e) => handleLinkClick('/blogs', e)}
            className="hover:text-[#f5b318] transition-colors"
          >
            Blogs
          </a>
          <a
            href="/admin"
            onClick={(e) => handleLinkClick('/admin', e)}
            className="hover:text-[#f5b318] transition-colors"
          >
            Admin CMS &amp; Leads Desk
          </a>
        </div>

        {/* Temporary Notification when clicking social channels */}
        {socialError && (
          <div className="my-3 p-3 bg-amber-500/20 border border-amber-500/40 rounded-lg flex items-center justify-between text-xs text-amber-200 animate-in fade-in">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-amber-400 shrink-0" />
              <span>{socialError}</span>
            </div>
            <button
              onClick={() => setSocialError('')}
              className="p-1 hover:text-white transition-colors cursor-pointer"
              aria-label="Dismiss message"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Bottom Copyright & Socials */}
        <div className="pt-6 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-gray-400">
          <p className="text-center md:text-left">
            © Copyright 2026 - GLA Online. All Rights Reserved.
          </p>

          {/* Social Icons - Clickable with maintenance alert */}
          <div className="flex items-center space-x-2.5">
            <button
              type="button"
              onClick={(e) => handleSocialClick('Facebook', e)}
              className="w-7 h-7 rounded-md bg-emerald-950 flex items-center justify-center text-gray-300 hover:text-white hover:bg-blue-700 transition-colors cursor-pointer"
              aria-label="Facebook"
              title="Official Facebook Page"
            >
              <Facebook className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={(e) => handleSocialClick('YouTube', e)}
              className="w-7 h-7 rounded-md bg-emerald-950 flex items-center justify-center text-gray-300 hover:text-white hover:bg-red-700 transition-colors cursor-pointer"
              aria-label="YouTube"
              title="Official YouTube Channel"
            >
              <Youtube className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={(e) => handleSocialClick('Instagram', e)}
              className="w-7 h-7 rounded-md bg-emerald-950 flex items-center justify-center text-gray-300 hover:text-white hover:bg-pink-700 transition-colors cursor-pointer"
              aria-label="Instagram"
              title="Official Instagram Handle"
            >
              <Instagram className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={(e) => handleSocialClick('LinkedIn', e)}
              className="w-7 h-7 rounded-md bg-emerald-950 flex items-center justify-center text-gray-300 hover:text-white hover:bg-blue-800 transition-colors cursor-pointer"
              aria-label="LinkedIn"
              title="Official LinkedIn Page"
            >
              <Linkedin className="w-3.5 h-3.5" />
            </button>
          </div>

          <p className="text-center md:text-right text-[11px] text-gray-400">
            Website Design and Developed by <span className="text-gray-300 font-medium">VS Technology</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
