import React, { useState } from 'react';
import { faqsData } from '../data/faqs.js';
import Accordion from '../components/common/Accordion.js';
import { Search, HelpCircle, Phone, ArrowRight } from 'lucide-react';
import { CONTACT_INFO } from '../lib/constants.js';

export default function FaqPage({ onNavigate }) {
  const categories = Object.keys(faqsData);
  const [activeCategory, setActiveCategory] = useState(categories[0] || 'General');
  const [searchTerm, setSearchTerm] = useState('');

  // Filtering FAQS
  const currentCategoryFaqs = faqsData[activeCategory] || [];
  const filteredFaqs = currentCategoryFaqs.filter(
    (faq) =>
      faq.q.toLowerCase().includes(searchTerm.toLowerCase()) ||
      faq.a.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="py-12 sm:py-16 bg-white min-h-screen">
      {/* Banner */}
      <div className="bg-gradient-to-r from-[#013320] via-[#024b30] to-[#046c45] text-white py-14 sm:py-20 mb-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <span className="text-xs sm:text-sm font-black text-[#f5b318] uppercase tracking-wider block mb-2">
            Knowledge Base
          </span>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold font-heading text-white tracking-tight">
            Frequently Asked Questions
          </h1>
          <p className="mt-3 text-sm sm:text-base text-emerald-100 max-w-2xl mx-auto">
            Get instant clarity regarding degrees, LMS logins, proctored examinations, fees, and UGC entitlements.
          </p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Search */}
        <div className="relative mb-8">
          <Search className="w-5 h-5 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Type your question (e.g. exams, validity, emi, placement)..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-full focus:ring-2 focus:ring-[#024b30] outline-none text-xs sm:text-sm shadow-xs"
          />
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap items-center justify-center gap-2 mb-10">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-4 py-2 rounded-full text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                activeCategory === cat
                  ? 'bg-[#024b30] text-white shadow-sm'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Accordions */}
        <div className="mb-14">
          {filteredFaqs.length > 0 ? (
            <Accordion
              items={filteredFaqs}
              allowMultiple={false}
              defaultOpenIndex={0}
              id="full-faq-accordion"
            />
          ) : (
            <div className="text-center py-12 text-gray-500 text-sm">
              No matching questions found in this category.
            </div>
          )}
        </div>

        {/* Contact Strip */}
        <div className="bg-emerald-50 rounded-3xl p-8 border border-emerald-200 text-center space-y-4">
          <HelpCircle className="w-10 h-10 text-[#024b30] mx-auto" />
          <h3 className="text-xl font-bold font-heading text-gray-900">
            Couldn&apos;t find what you were looking for?
          </h3>
          <p className="text-xs sm:text-sm text-gray-600 max-w-md mx-auto">
            Our admission desk is ready to answer any queries over telephone or email.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
            <a
              href={CONTACT_INFO.telLink || 'tel:+916388603391'}
              className="px-6 py-2.5 bg-[#024b30] hover:bg-[#013824] text-white text-xs font-bold rounded-xl flex items-center gap-2 transition-colors shadow-xs"
            >
              <Phone className="w-4 h-4 text-[#f5b318]" />
              <span>{CONTACT_INFO.phone}</span>
            </a>
            <button
              onClick={() => onNavigate('/contact-us')}
              className="px-6 py-2.5 bg-white hover:bg-gray-50 text-[#024b30] border border-[#024b30] text-xs font-bold rounded-xl transition-colors cursor-pointer"
            >
              Contact Us Online
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
