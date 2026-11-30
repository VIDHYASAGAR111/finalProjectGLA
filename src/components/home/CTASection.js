import React from 'react';
import { GraduationCap, Phone, ShieldCheck } from 'lucide-react';
import { CONTACT_INFO } from '../../lib/constants.js';

export default function CTASection({ onApply, onNavigate }) {
  return (
    <section className="gla-sec-py-8 bg-[#024b30] text-white border-t-4 border-[#f5b318]" id="bottom-cta-section">
      <div className="gla-container-narrow text-center space-y-5">
        <div className="inline-flex items-center gap-2 bg-[#f5b318] text-gray-950 px-3 py-1 rounded text-xs font-bold uppercase tracking-wider">
          <ShieldCheck className="w-4 h-4" />
          <span>Admissions Open 2026-27</span>
        </div>

        <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold font-heading text-white tracking-tight max-w-3xl mx-auto leading-tight">
          Ready to Transform Your Career with an Accredited Online Degree?
        </h2>

        <p className="text-xs sm:text-sm text-emerald-100/90 max-w-2xl mx-auto leading-relaxed">
          Join thousands of learners benefiting from industry-aligned curriculum, world-class faculty, and 100% placement support at India’s most trusted online university.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3.5 pt-2">
          <button
            type="button"
            onClick={onApply}
            className="px-6 py-2.5 bg-[#f5b318] hover:bg-[#df9e0f] text-gray-950 font-bold rounded-md shadow-sm transition-colors flex items-center gap-2 text-xs sm:text-sm cursor-pointer"
          >
            <GraduationCap className="w-4 h-4" />
            <span>Apply Now for 2026 Batch</span>
          </button>

          <a
            href={CONTACT_INFO.telLink || 'tel:+916388603391'}
            className="px-5 py-2.5 bg-transparent hover:bg-white/10 text-white font-semibold rounded-md border border-white/40 transition-colors flex items-center gap-2 text-xs sm:text-sm"
          >
            <Phone className="w-4 h-4 text-[#f5b318]" />
            <span>Call {CONTACT_INFO.phone}</span>
          </a>
        </div>
      </div>
    </section>
  );
}
