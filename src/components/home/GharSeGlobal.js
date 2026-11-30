import React, { useState, useEffect } from 'react';

export default function GharSeGlobal({ onNavigate, onApply }) {
  const images = [
    '/gharseglobal/ghar-se-globle.webp',
    '/gharseglobal/ghar-se-globle2.webp',
    '/gharseglobal/ghar_global01.webp',
    '/gharseglobal/ghar_global04.webp',
    '/gharseglobal/ghar_global05.webp',
    '/gharseglobal/ghar_global02.webp',
    '/gharseglobal/ghar_global03.webp',
    '/gharseglobal/ghar_global07.webp',
    '/gharseglobal/ghar_global09.webp',
  ];

  const [currentIdx, setCurrentIdx] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentIdx((prev) => (prev + 1) % images.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [images.length]);

  return (
    <section
      className="w-full bg-[#f4f5f7] py-14 sm:py-20 lg:py-24 border-t border-gray-200/60"
      id="gharseglobal-section"
    >
      <div className="w-full max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          
          {/* Left Text Block */}
          <div className="lg:col-span-5 lg:pr-4">
            <h2 className="text-[30px] xs:text-[38px] sm:text-[48px] lg:text-[54px] font-normal text-[#212C4F] font-['Playfair_Display',serif] tracking-tight leading-tight mb-3 sm:mb-5">
              <span className="font-sans font-semibold">#</span>GharSeGlobal
            </h2>

            <p className="text-[15px] sm:text-[20px] lg:text-[21px] text-[#2D2D2D] leading-[1.38] tracking-[-0.3px] mb-6 sm:mb-10 font-sans">
              You don&rsquo;t have to leave home to access world-class education and corporate exposure! Ready to elevate your career with GLA Online?
            </p>

            {/* Action Buttons */}
            <div className="flex flex-col xs:flex-row items-stretch xs:items-center gap-3 sm:gap-4">
              <button
                type="button"
                id="gharseglobal-explore-programs-btn"
                aria-label="Explore GLA Online Programs"
                onClick={() => onNavigate && onNavigate('/programs')}
                className="w-full xs:w-auto px-6 py-2.5 sm:py-3 rounded-[4px] border border-[#436F40] bg-white text-[#2D2D2D] hover:bg-[#436F40] hover:text-white active:scale-95 transition-all duration-200 text-[15px] sm:text-[16px] font-medium cursor-pointer shadow-xs focus:outline-hidden focus:ring-2 focus:ring-[#436F40] text-center"
              >
                Explore Programs
              </button>

              <button
                type="button"
                id="gharseglobal-apply-now-btn"
                aria-label="Apply Now for GLA Online"
                onClick={onApply}
                className="w-full xs:w-auto px-6 py-2.5 sm:py-3 rounded-[4px] border border-[#436F40] bg-[#436F40] text-white hover:bg-[#F9CE3A] hover:text-[#2D2D2D] hover:border-[#F9CE3A] active:scale-95 transition-all duration-200 text-[15px] sm:text-[16px] font-medium cursor-pointer shadow-xs focus:outline-hidden focus:ring-2 focus:ring-[#F9CE3A] text-center"
              >
                Apply Now
              </button>
            </div>
          </div>

          {/* Right Image Slider Block */}
          <div className="lg:col-span-7 flex justify-center lg:justify-end">
            <div className="relative w-full max-w-[640px] aspect-[4/3] sm:aspect-[16/11] rounded-[16px] overflow-hidden shadow-sm bg-gray-200">
              {images.map((imgSrc, idx) => (
                <img
                  key={idx}
                  src={imgSrc}
                  alt={`GharSeGlobal Student ${idx + 1}`}
                  className={`absolute inset-0 w-full h-full object-cover rounded-[16px] transition-opacity duration-1000 ${
                    idx === currentIdx ? 'opacity-100' : 'opacity-0 pointer-events-none'
                  }`}
                  loading={idx === 0 ? 'eager' : 'lazy'}
                />
              ))}

              {/* Slider dots */}
              <div className="absolute bottom-3 left-0 right-0 flex justify-center gap-1.5 z-10">
                {images.map((_, dotIdx) => (
                  <button
                    key={dotIdx}
                    type="button"
                    onClick={() => setCurrentIdx(dotIdx)}
                    aria-label={`Go to slide ${dotIdx + 1}`}
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      dotIdx === currentIdx
                        ? 'w-6 bg-[#F9CE3A]'
                        : 'w-1.5 bg-white/70 hover:bg-white'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}

