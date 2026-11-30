import React from 'react';

export default function LegacyStats() {
  return (
    <section className="relative w-full bg-white pt-14 sm:pt-18 md:pt-20 pb-0 overflow-hidden" id="legacy-stats-section">
      <div className="relative z-10 w-full max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header Title: Great Learning Assurance / Learning Beyond Boundaries! */}
        <div className="text-center mb-10 sm:mb-14 lg:mb-16">
          <h6 className="text-[20px] sm:text-[23px] md:text-[26px] font-normal text-black tracking-tight mb-2 sm:mb-3">
            <span className="text-[32px] sm:text-[38px] md:text-[44px] font-bold text-[#436F40] leading-none">G</span>reat{' '}
            <span className="text-[32px] sm:text-[38px] md:text-[44px] font-bold text-[#436F40] leading-none">L</span>earning{' '}
            <span className="text-[32px] sm:text-[38px] md:text-[44px] font-bold text-[#436F40] leading-none">A</span>ssurance
          </h6>
          <h2 className="text-[34px] sm:text-[42px] md:text-[48px] lg:text-[54px] font-extrabold text-[#436F40] tracking-[-1px] sm:tracking-[-1.5px] leading-[1.12]">
            Learning Beyond
            <span className="block">Boundaries!</span>
          </h2>
        </div>

        {/* 4 Large Counter Columns with Thin Vertical Dividers */}
        <div className="grid grid-cols-2 md:grid-cols-4 w-full max-w-[1180px] mx-auto">
          {/* Stat 1: 28+ Years of Legacy */}
          <div className="text-center py-2 pb-5 md:pb-2 px-2 sm:px-4 md:px-6 border-r border-b md:border-b-0 border-[#888888]/40">
            <div className="flex items-center justify-center leading-none">
              <span className="text-[36px] xs:text-[44px] sm:text-[56px] md:text-[68px] lg:text-[80px] font-extrabold text-[#1C3A5B] tracking-[-1.5px] lg:tracking-[-4px] leading-none">
                28
              </span>
              <span className="text-[36px] xs:text-[44px] sm:text-[56px] md:text-[68px] lg:text-[80px] font-extrabold text-[#1C3A5B] leading-none ml-0.5">
                +
              </span>
            </div>
            <p className="text-xs xs:text-sm sm:text-base md:text-[20px] lg:text-[24px] text-black font-normal mt-2 sm:mt-3 leading-snug">
              Years of Legacy
            </p>
          </div>

          {/* Stat 2: 51K+ Alumni */}
          <div className="text-center py-2 pb-5 md:pb-2 px-2 sm:px-4 md:px-6 md:border-r border-b md:border-b-0 border-[#888888]/40">
            <div className="flex items-center justify-center leading-none">
              <span className="text-[36px] xs:text-[44px] sm:text-[56px] md:text-[68px] lg:text-[80px] font-extrabold text-[#1C3A5B] tracking-[-1.5px] lg:tracking-[-4px] leading-none">
                51K
              </span>
              <span className="text-[36px] xs:text-[44px] sm:text-[56px] md:text-[68px] lg:text-[80px] font-extrabold text-[#1C3A5B] leading-none ml-0.5">
                +
              </span>
            </div>
            <p className="text-xs xs:text-sm sm:text-base md:text-[20px] lg:text-[24px] text-black font-normal mt-2 sm:mt-3 leading-snug">
              Alumni
            </p>
          </div>

          {/* Stat 3: 3K+ Recruiters */}
          <div className="text-center py-2 pt-5 md:pt-2 px-2 sm:px-4 md:px-6 border-r border-[#888888]/40">
            <div className="flex items-center justify-center leading-none">
              <span className="text-[36px] xs:text-[44px] sm:text-[56px] md:text-[68px] lg:text-[80px] font-extrabold text-[#1C3A5B] tracking-[-1.5px] lg:tracking-[-4px] leading-none">
                3K
              </span>
              <span className="text-[36px] xs:text-[44px] sm:text-[56px] md:text-[68px] lg:text-[80px] font-extrabold text-[#1C3A5B] leading-none ml-0.5">
                +
              </span>
            </div>
            <p className="text-xs xs:text-sm sm:text-base md:text-[20px] lg:text-[24px] text-black font-normal mt-2 sm:mt-3 leading-snug">
              Recruiters
            </p>
          </div>

          {/* Stat 4: 25K+ Students Enrolled */}
          <div className="text-center py-2 pt-5 md:pt-2 px-2 sm:px-4 md:px-6">
            <div className="flex items-center justify-center leading-none">
              <span className="text-[36px] xs:text-[44px] sm:text-[56px] md:text-[68px] lg:text-[80px] font-extrabold text-[#1C3A5B] tracking-[-1.5px] lg:tracking-[-4px] leading-none">
                25K
              </span>
              <span className="text-[36px] xs:text-[44px] sm:text-[56px] md:text-[68px] lg:text-[80px] font-extrabold text-[#1C3A5B] leading-none ml-0.5">
                +
              </span>
            </div>
            <p className="text-xs xs:text-sm sm:text-base md:text-[20px] lg:text-[24px] text-black font-normal mt-2 sm:mt-3 leading-snug">
              Students Enrolled
            </p>
          </div>
        </div>

        {/* Yellow Divider Line matching image */}
        <div className="w-full max-w-[1140px] mx-auto h-[4px] sm:h-[5px] bg-[#F9CE3A] mt-12 sm:mt-16 md:mt-20" />

      </div>
    </section>
  );
}

