import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';

export default function Accordion({
  items = [],
  allowMultiple = false,
  defaultOpenIndex = null,
  theme = 'light',
  className = '',
  id = 'accordion',
}) {
  const [openIndexes, setOpenIndexes] = useState(
    defaultOpenIndex !== null ? [defaultOpenIndex] : []
  );

  const toggleIndex = (index) => {
    if (allowMultiple) {
      setOpenIndexes((prev) =>
        prev.includes(index) ? prev.filter((i) => i !== index) : [...prev, index]
      );
    } else {
      setOpenIndexes((prev) => (prev.includes(index) ? [] : [index]));
    }
  };

  const isDark = theme === 'dark';

  return (
    <div className={`space-y-2.5 sm:space-y-3 ${className}`} id={id}>
      {items.map((item, index) => {
        const isOpen = openIndexes.includes(index);
        return (
          <div
            key={index}
            className={`border rounded-lg overflow-hidden transition-colors ${
              isDark
                ? 'border-emerald-900/40 bg-[#012618] text-white'
                : 'border-gray-200 bg-white hover:border-gray-300 text-gray-900 shadow-2xs'
            }`}
          >
            <button
              type="button"
              id={`${id}-item-header-${index}`}
              onClick={() => toggleIndex(index)}
              className={`w-full flex items-center justify-between p-3.5 sm:p-4 text-left font-medium focus:outline-none transition-colors cursor-pointer ${
                isDark
                  ? 'text-white hover:text-[#f5b318]'
                  : 'text-gray-900 hover:text-[#024b30]'
              }`}
              aria-expanded={isOpen}
            >
              <span className="text-xs sm:text-sm md:text-base font-bold pr-4 flex items-start gap-2">
                <span className={isDark ? 'text-[#f5b318] mt-0.5' : 'text-[#024b30] mt-0.5'}>•</span>
                <span>{item.q || item.title}</span>
              </span>
              <ChevronDown
                className={`w-4 h-4 sm:w-5 sm:h-5 shrink-0 transition-transform duration-200 ${
                  isDark ? 'text-[#f5b318]' : 'text-gray-500'
                } ${isOpen ? 'transform rotate-180' : ''}`}
              />
            </button>
            {isOpen && (
              <div
                id={`${id}-item-content-${index}`}
                className={`px-4 sm:px-5 pb-4 pt-1 text-xs sm:text-sm leading-relaxed border-t ${
                  isDark
                    ? 'text-emerald-100/90 border-emerald-900/50'
                    : 'text-gray-600 border-gray-100 bg-gray-50/50'
                }`}
              >
                {typeof item.a === 'string' ? <p>{item.a}</p> : item.a || item.content}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
