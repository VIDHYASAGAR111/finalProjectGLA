import React from 'react';
import { Mail, Phone, User } from 'lucide-react';
import { CONTACT_INFO, getMailtoUrl } from '../../lib/constants.js';

export default function Header({ onOpenApply, onOpenLogin }) {
  return (
    <header className="bg-[#0b1b2d] text-white text-xs border-b border-slate-800 relative z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 flex items-center justify-end">
        {/* Right Aligned Info & Actions */}
        <div className="flex items-center space-x-4 sm:space-x-6 text-xs">
          <a
            href={getMailtoUrl('Admission & Program Enquiry', 'Top Header')}
            className="flex items-center gap-1.5 text-gray-200 hover:text-white transition-colors"
            id="header-email-link"
          >
            <Mail className="w-3.5 h-3.5 text-gray-300" />
            <span className="font-normal">{CONTACT_INFO.email}</span>
          </a>

          <a
            href={`tel:${CONTACT_INFO.phone}`}
            className="flex items-center gap-1.5 text-gray-200 hover:text-white transition-colors"
            id="header-phone-link"
          >
            <Phone className="w-3.5 h-3.5 text-gray-300" />
            <span className="font-normal">{CONTACT_INFO.phone}</span>
          </a>

          <button
            onClick={onOpenApply}
            id="header-apply-btn"
            className="px-4 py-1.5 bg-[#2e7d32] hover:bg-[#256a2a] text-white font-semibold rounded-md transition-all cursor-pointer shadow-xs text-xs"
          >
            Apply Now
          </button>

          <button
            onClick={onOpenLogin}
            id="header-student-login-btn"
            className="px-3 py-1.5 bg-[#172a3e] hover:bg-[#20364d] text-white font-medium rounded-md border border-slate-700 transition-all cursor-pointer text-xs"
          >
            Student Login
          </button>

          <div className="w-7 h-7 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-gray-300">
            <User className="w-3.5 h-3.5" />
          </div>
        </div>
      </div>
    </header>
  );
}
