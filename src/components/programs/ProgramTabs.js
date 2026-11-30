import React from 'react';

export default function ProgramTabs({ activeTab, onChange, categories = ['All Programs', 'Postgraduate Programs', 'Undergraduate Programs'] }) {
  return (
    <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-2.5 mb-8 sm:mb-10" id="program-category-tabs">
      {categories.map((cat) => {
        const isActive = activeTab === cat;
        return (
          <button
            key={cat}
            type="button"
            onClick={() => onChange(cat)}
            className={`px-4 py-2 sm:px-5 sm:py-2.5 rounded-md text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
              isActive
                ? 'bg-[#024b30] text-white shadow-2xs'
                : 'bg-white text-gray-700 hover:bg-gray-50 hover:text-[#024b30] border border-gray-300'
            }`}
          >
            {cat}
          </button>
        );
      })}
    </div>
  );
}
