import React, { useState, useEffect } from 'react';
import {
  officialStudents,
  officialAlumni,
  officialParents
} from '../data/testimonials.js';
import { ChevronDown } from 'lucide-react';

export default function TestimonialsPage({ initialCategory = 'Students' } = {}) {
  const [activeCategory, setActiveCategory] = useState(initialCategory || 'Students');
  const [visibleCount, setVisibleCount] = useState(10);

  useEffect(() => {
    if (initialCategory) {
      setActiveCategory(initialCategory);
      setVisibleCount(10);
    }
  }, [initialCategory]);

  // Switch category resets pagination
  const handleCategoryChange = (cat) => {
    setActiveCategory(cat);
    setVisibleCount(10);
  };

  const getList = () => {
    if (activeCategory === 'Students') return officialStudents;
    if (activeCategory === 'Alumni') return officialAlumni;
    if (activeCategory === 'Parents') return officialParents;
    return officialStudents;
  };

  const currentList = getList();
  const displayedItems = currentList.slice(0, visibleCount);
  const hasMore = visibleCount < currentList.length;

  return (
    <div className="bg-white min-h-screen">
      {/* 1. Green Hero Banner Matching Screenshots */}
      <div
        id="testimonials-hero-banner"
        className="relative overflow-hidden bg-[#073824] text-white pt-12 pb-6 sm:pt-16 sm:pb-8"
      >
        {/* Subtle architectural background texture */}
        <div
          className="absolute inset-0 bg-cover bg-center opacity-20 pointer-events-none"
          style={{ backgroundImage: `url('/advantages.background.webp')` }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#024b30]/90 via-[#073824]/95 to-[#033621] pointer-events-none" />

        <div className="relative z-10 max-w-5xl mx-auto px-4 text-center">
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold font-heading text-white tracking-tight">
            Testimonials
          </h1>

          {/* Sub Navigation Bar: Students | Alumni | Parents */}
          <div className="flex items-center justify-center gap-5 xs:gap-8 sm:gap-14 mt-8 sm:mt-10">
            {['Students', 'Alumni', 'Parents'].map((tab) => {
              const isActive = activeCategory === tab;
              return (
                <button
                  key={tab}
                  id={`tab-category-${tab.toLowerCase()}`}
                  type="button"
                  onClick={() => handleCategoryChange(tab)}
                  className={`relative pb-3 text-base sm:text-lg font-medium transition-colors cursor-pointer ${
                    isActive ? 'text-[#f5b318] font-bold' : 'text-white/90 hover:text-white'
                  }`}
                >
                  {tab}
                  {isActive && (
                    <span className="absolute bottom-0 left-0 right-0 h-[3px] bg-[#f5b318] rounded-full" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* 2. Main Content Container (div:nth-of-type(2)) */}
      <div
        id="testimonials-main-content"
        className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12"
      >
        {/* Testimonial Message Badge */}
        <div className="flex items-center justify-center mb-10 sm:mb-14">
          <div
            id="toggle-testimonial-message"
            className="px-6 sm:px-8 py-2 sm:py-2.5 rounded-full text-sm sm:text-base font-semibold border border-[#024b30] text-[#024b30] bg-white shadow-xs"
          >
            Testimonial Message
          </div>
        </div>

        {/* Testimonial Message List */}
        <div>
          <div className="space-y-0">
            {displayedItems.map((item, index) => (
              <div
                key={item.id}
                id={`testimonial-row-${item.id}`}
                className="flex flex-col md:flex-row items-center md:items-start gap-8 sm:gap-10 lg:gap-14 py-10 sm:py-14 border-b border-gray-200/80 last:border-b-0 transition-opacity duration-300"
              >
                {/* Left Column: Student / Alumni / Parent Photo */}
                <div className="w-full sm:w-[320px] md:w-[280px] lg:w-[320px] aspect-[4/3] sm:aspect-square rounded-[18px] overflow-hidden bg-gray-100 shrink-0 border border-gray-100 shadow-2xs">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-full h-full object-cover object-center transform hover:scale-102 transition-transform duration-500"
                    loading={index < 3 ? 'eager' : 'lazy'}
                    referrerPolicy="no-referrer"
                  />
                </div>

                {/* Right Column: Quote + Name + Degree */}
                <div className="flex-1 min-w-0 flex flex-col justify-between pt-1">
                  <div>
                    {/* Exact Golden Yellow Double Quote SVG */}
                    <div className="mb-3 text-[#f5b318]">
                      <svg
                        className="w-9 h-9 sm:w-11 sm:h-11 fill-current"
                        viewBox="0 0 24 24"
                        aria-hidden="true"
                      >
                        <path d="M14.017 21v-7.391c0-5.704 3.731-9.57 8.983-10.609l.995 2.151c-2.432.917-3.995 3.638-3.995 5.849h4v10h-9.983zm-14.017 0v-7.391c0-5.704 3.748-9.57 9-10.609l.996 2.151c-2.433.917-3.996 3.638-3.996 5.849h3.983v10h-9.983z" />
                      </svg>
                    </div>

                    {/* Quote Text */}
                    <p className="text-gray-800 text-[15px] sm:text-base leading-[1.75] font-normal">
                      {item.quote}
                    </p>
                  </div>

                  {/* Student Name and Degree */}
                  <div className="mt-6 sm:mt-8">
                    <h3 className="text-xl sm:text-2xl font-bold text-[#b88c22] tracking-tight">
                      {item.name}
                    </h3>
                    <h6 className="text-sm font-semibold text-gray-700 mt-1">
                      {item.degree}
                    </h6>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Load More Button */}
          {hasMore && (
            <div className="text-center mt-12 mb-6">
              <button
                type="button"
                onClick={() => setVisibleCount((prev) => prev + 10)}
                className="inline-flex items-center gap-2 px-8 py-3 bg-[#024b30] hover:bg-[#073824] text-white font-semibold text-sm sm:text-base rounded-full shadow-sm hover:shadow-md transition-all cursor-pointer"
              >
                <span>View More Testimonials</span>
                <ChevronDown className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
