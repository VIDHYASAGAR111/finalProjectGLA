import React, { useState } from 'react';

/**
 * RecruiterLogoBadge:
 * Displays the authentic recruiter logo.
 * Tries the official image first with onError fallback to vector SVG representation
 * matching the user's screenshot and https://www.gla.ac.in/placements/our-recruiters
 */
export function RecruiterLogoBadge({ recruiter }) {
  const [imgError, setImgError] = useState(false);

  // If valid official image is available and not errored
  if (recruiter.logoUrl && !imgError) {
    return (
      <img
        src={recruiter.logoUrl}
        alt={recruiter.alt || recruiter.name}
        onError={() => setImgError(true)}
        className="max-h-[64px] sm:max-h-[75px] w-auto max-w-[85%] object-contain transition-transform duration-300 group-hover:scale-105 pointer-events-none select-none"
        loading="lazy"
      />
    );
  }

  // Fallback authentic vector representations
  switch (recruiter.fallbackType) {
    case 'pa-law':
      return (
        <div className="flex flex-col items-center justify-center text-center px-2">
          <span className="text-2xl sm:text-3xl font-serif font-bold text-[#174b88] tracking-tight leading-none">
            P&amp;A
          </span>
          <div className="w-16 h-[1.5px] bg-[#174b88] my-1" />
          <span className="text-[10px] sm:text-[11px] font-serif font-bold text-[#174b88] tracking-[0.2em] uppercase">
            LAW OFFICES
          </span>
        </div>
      );

    case 'arc':
      return (
        <div className="flex items-center justify-center">
          <svg viewBox="0 0 160 70" className="w-28 sm:w-32 h-auto" fill="none">
            {/* Top red dynamic curve */}
            <path
              d="M 15 45 C 35 15, 75 10, 105 18 C 120 22, 135 15, 145 12 C 125 30, 95 34, 75 25 C 45 15, 25 35, 15 45 Z"
              fill="#e31b23"
            />
            {/* Left curved wing */}
            <path
              d="M 12 52 C 25 25, 45 12, 65 12 C 55 24, 40 40, 32 58 C 24 55, 16 54, 12 52 Z"
              fill="#111111"
            />
            {/* Center cross and bottom swoosh */}
            <path
              d="M 38 42 C 58 42, 90 42, 115 48 C 135 52, 148 50, 152 48 C 138 56, 110 58, 85 54 C 55 50, 42 45, 38 42 Z"
              fill="#111111"
            />
          </svg>
        </div>
      );

    case 'ashirwad':
      return (
        <div className="flex flex-col items-center justify-center text-center px-1">
          {/* Gold classical column & scale crest */}
          <div className="w-7 h-5 mb-0.5 text-[#a88438] flex items-center justify-center">
            <svg viewBox="0 0 24 20" className="w-6 h-5 fill-current">
              <path d="M12 1L14 3H10L12 1Z" />
              <rect x="5" y="4" width="14" height="2" rx="0.5" />
              <circle cx="6" cy="10" r="3" fill="none" stroke="currentColor" strokeWidth="1" />
              <circle cx="18" cy="10" r="3" fill="none" stroke="currentColor" strokeWidth="1" />
              <line x1="12" y1="5" x2="12" y2="17" stroke="currentColor" strokeWidth="1.5" />
              <line x1="8" y1="17" x2="16" y2="17" stroke="currentColor" strokeWidth="1.5" />
            </svg>
          </div>
          <span className="text-[11px] sm:text-xs font-serif font-medium text-[#8f6d28] tracking-wider leading-none">
            —ASHIRWAD—
          </span>
          <span className="text-[11px] sm:text-[12px] font-serif font-bold text-[#6d5019] tracking-wider mt-0.5 leading-tight">
            LAW CHAMBERS
          </span>
          <span className="text-[7px] font-serif text-[#8f6d28] tracking-widest uppercase mt-0.5 scale-90">
            ADVOCATES | CONSULTANTS | SOLICITORS
          </span>
        </div>
      );

    case 'cinda':
      return (
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 border-2 border-[#a37f2a] flex items-center justify-center text-[#a37f2a] font-serif font-bold text-sm">
            C
          </div>
          <div className="flex flex-col">
            <span className="text-lg sm:text-xl font-black text-black tracking-[0.25em] leading-none">
              CINDA
            </span>
            <span className="text-[7px] font-sans font-semibold text-gray-700 tracking-tight mt-1">
              CTCI GROUP Engineering &amp; Construction Pvt. Ltd.
            </span>
          </div>
        </div>
      );

    case 'farelabs':
      return (
        <div className="flex items-center gap-2">
          {/* Three colorful drops */}
          <div className="flex -space-x-1 items-center">
            <div className="w-3 h-5 rounded-full bg-[#0082c8] rotate-[-15deg]" />
            <div className="w-3 h-6 rounded-full bg-[#00a3e0] -translate-y-0.5" />
            <div className="w-3 h-4 rounded-full bg-[#f39200] rotate-[15deg] self-end" />
          </div>
          <div className="flex flex-col">
            <span className="text-base sm:text-lg font-black text-gray-900 tracking-wide leading-none font-sans">
              FARELABS
            </span>
            <span className="text-[8px] font-medium text-gray-500 tracking-wider mt-1">
              Science | Technology | Innovation
            </span>
          </div>
        </div>
      );

    case 'indiashelter':
      return (
        <div className="flex flex-col">
          <div className="flex items-center gap-1.5">
            <div className="flex flex-col gap-0.5 w-4">
              <div className="w-full h-1 bg-[#d62828] rounded-[1px]" />
              <div className="w-full h-1 bg-[#d62828] rounded-[1px]" />
            </div>
            <span className="text-base sm:text-lg font-extrabold text-black tracking-tight leading-none">
              IndiaShelter
            </span>
          </div>
          <div className="w-full h-[2px] bg-[#d62828] my-0.5" />
          <span className="text-xs sm:text-sm font-bold text-black tracking-tight self-center">
            Home Loans
          </span>
        </div>
      );

    case 'mp2it':
      return (
        <div className="flex flex-col items-center">
          <div className="flex items-end gap-1 mb-1">
            <div className="w-2.5 h-7 rounded-t-sm bg-gradient-to-b from-[#00b4d8] to-[#0077b6]" />
            <div className="w-2.5 h-9 rounded-t-sm bg-gradient-to-b from-[#48cae4] to-[#023e8a]" />
            <div className="w-2.5 h-7 rounded-t-sm bg-gradient-to-b from-[#00b4d8] to-[#0077b6]" />
          </div>
          <span className="text-xs sm:text-sm font-black text-[#0077b6] tracking-wider leading-none">
            MP2IT
          </span>
        </div>
      );

    case 'accenture':
      return (
        <div className="flex flex-col items-center">
          <div className="relative">
            <span className="text-lg sm:text-xl font-bold text-black tracking-tight">
              accenture
            </span>
            <span className="absolute -top-1.5 right-[24px] text-sm font-black text-[#ff6000]">
              &gt;
            </span>
          </div>
          <span className="text-[9px] text-black font-semibold tracking-tight mt-0.5">
            High performance. Delivered.
          </span>
        </div>
      );

    case 'amazon':
      return (
        <div className="flex flex-col items-center">
          <span className="text-2xl sm:text-3xl font-bold text-black tracking-tight leading-none font-sans">
            amazon
          </span>
          {/* Orange smile curve */}
          <svg viewBox="0 0 100 24" className="w-20 h-5 -mt-1 text-[#ff9900]">
            <path
              d="M 10 6 C 35 20, 65 20, 85 8"
              fill="none"
              stroke="currentColor"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
            <path
              d="M 80 4 L 92 8 L 84 16 Z"
              fill="currentColor"
            />
          </svg>
        </div>
      );

    case 'bkt':
      return (
        <div className="flex flex-col items-center">
          <div className="bg-[#1f8b3b] px-3.5 py-1.5 rounded-md flex items-center justify-center shadow-xs">
            <span className="text-white text-xl sm:text-2xl font-black italic tracking-wider leading-none font-sans">
              BKT
            </span>
          </div>
          <span className="text-[9px] sm:text-[10px] font-black text-black tracking-wider uppercase mt-1">
            GROWING TOGETHER
          </span>
        </div>
      );

    case 'hcl':
      return (
        <div className="flex items-center">
          <span className="text-3xl sm:text-4xl font-black italic text-[#0066cc] tracking-wider font-sans">
            HCL
          </span>
        </div>
      );

    case 'infosys':
      return (
        <div className="flex items-center">
          <span className="text-2xl sm:text-3xl font-semibold text-[#007cc3] tracking-tight font-sans">
            Infosys
          </span>
        </div>
      );

    case 'jindal':
      return (
        <div className="flex flex-col items-center">
          <div className="relative flex items-center">
            <span className="text-xl sm:text-2xl font-black text-gray-800 tracking-tight font-sans">
              JINDAL
            </span>
            {/* Orange & Green Swoosh */}
            <svg viewBox="0 0 50 25" className="absolute -top-3 right-0 w-8 h-5">
              <path
                d="M 2 15 Q 20 2, 45 4"
                fill="none"
                stroke="#f47920"
                strokeWidth="4"
                strokeLinecap="round"
              />
              <path
                d="M 20 18 Q 32 6, 48 2"
                fill="none"
                stroke="#4fa941"
                strokeWidth="4"
                strokeLinecap="round"
              />
            </svg>
          </div>
          <span className="text-[9px] sm:text-[10px] font-extrabold italic text-gray-700 tracking-wider uppercase mt-0.5">
            STEEL &amp; POWER
          </span>
        </div>
      );

    case 'lava':
      return (
        <div className="flex items-center">
          <span className="text-3xl sm:text-4xl font-black text-[#e40046] tracking-widest font-sans">
            LAVA
          </span>
        </div>
      );

    case 'nttdata':
      return (
        <div className="flex items-center">
          <span className="text-2xl sm:text-3xl font-black text-[#0072bc] tracking-normal font-sans">
            NTT DaTa
          </span>
        </div>
      );

    case 'techmahindra':
      return (
        <div className="flex flex-col">
          <span className="text-base sm:text-lg font-bold text-gray-700 leading-none">
            Tech
          </span>
          <span className="text-lg sm:text-xl font-black text-[#cb2027] tracking-tight leading-none mt-0.5">
            Mahindra
          </span>
        </div>
      );

    default:
      return (
        <div className="text-center px-2">
          <span className="text-sm sm:text-base font-bold text-gray-900 tracking-tight block">
            {recruiter.shortName || recruiter.name}
          </span>
          {recruiter.subtext && (
            <span className="text-[10px] text-gray-500 block mt-0.5 line-clamp-1">
              {recruiter.subtext}
            </span>
          )}
        </div>
      );
  }
}
