import React, { useState } from 'react';
import { faqsData } from '../../data/faqs.js';
import Accordion from '../common/Accordion.js';
import { HelpCircle, ArrowRight } from 'lucide-react';

export default function FAQSection({ onNavigate }) {
  const categories = Object.keys(faqsData);
  const [activeCategory, setActiveCategory] = useState(categories[0] || 'General');

  const currentFaqs = faqsData[activeCategory] || [];

  return (
    <section className="gla-sec-faq bg-[#365C62] text-white border-b border-teal-900/40" id="faq-section">
      <div className="gla-container-narrow">
        
        {/* Section Header */}
        <div className="text-center gla-sec-heading">
          <span className="text-xs sm:text-sm font-bold text-[#f5b318] uppercase tracking-wider block mb-1.5">
            FAQs
          </span>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold font-heading text-white tracking-tight">
            <span>Got Questions? </span>We've Got Answers!
          </h2>
          <p className="text-sm sm:text-base text-teal-100/80 mt-2 max-w-2xl mx-auto">
            Find answers to commonly asked questions about UGC-entitled degrees, online exams, fee payments, and admissions.
          </p>
        </div>

        {/* Category Tabs */}
        <div className="flex flex-wrap items-center justify-center gap-2 mb-8">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setActiveCategory(cat)}
              className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold border transition-all cursor-pointer ${
                activeCategory === cat
                  ? 'bg-[#f5b318] text-gray-950 border-[#f5b318] shadow-sm font-bold'
                  : 'bg-white/10 text-white border-white/20 hover:bg-white/20'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Accordion Component */}
        <div className="mb-9">
          <Accordion
            items={currentFaqs}
            allowMultiple={false}
            defaultOpenIndex={0}
            id="homepage-faqs"
          />
        </div>

        {/* Bottom Help CTA */}
        <div className="bg-black/20 rounded-xl p-5 sm:p-6 border border-white/15 flex flex-col sm:flex-row items-center justify-between gap-4 backdrop-blur-sm">
          <div className="flex items-center gap-3 text-left">
            <div className="w-10 h-10 rounded-lg bg-[#f5b318]/20 text-[#f5b318] border border-[#f5b318]/30 flex items-center justify-center shrink-0">
              <HelpCircle className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-white font-heading">Still have questions or need personalized guidance?</h4>
              <p className="text-xs text-teal-100/80 mt-0.5">Our academic counsellors are available 7 days a week to help you choose the right path.</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('/contact-us')}
            className="px-5 py-2.5 bg-[#f5b318] hover:bg-[#e0a210] text-gray-950 text-xs sm:text-sm font-bold rounded-lg shrink-0 flex items-center gap-2 transition-colors cursor-pointer shadow-sm"
          >
            <span>Ask Counsellor</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

      </div>
    </section>
  );
}
