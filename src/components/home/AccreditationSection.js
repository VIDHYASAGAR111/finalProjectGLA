import React, { useState, useEffect } from 'react';

export default function AccreditationSection({ onNavigate }) {
  const rankingCards = [
    {
      title: 'QS World University',
      subtitle: 'Rankings 2026',
      desc: 'Ranked #244 in Southern Asia | Ranked 781–790 in Asia Overall',
      logo: '/accreditations/qs-wur-logo.webp',
      alt: 'QS World University Rankings Asia 2026',
    },
    {
      title: 'The World University',
      subtitle: 'Rankings 2026',
      desc: 'Ranked 351–400 in Asia | Ranked 501–600 in Engineering | Ranked 601–800 in Business and Economics',
      logo: '/accreditations/twu-logo.webp',
      alt: 'THE World University Rankings 2026',
    },
    {
      title: 'NIRF Ranking 2025',
      subtitle: null,
      desc: 'Ranked in the 101–125 Band among Management Institutes in India | Ranked in the 151–200 Band Overall',
      logo: '/accreditations/nirf-25-logo.webp',
      alt: 'NIRF Ranking 2025',
    },
  ];

  const sliderItems = [
    {
      logo: '/accreditations/naac-mark.webp',
      text: 'Accredited by NAAC: A Mark of Excellence',
      alt: 'NAAC A+ Grade',
    },
    {
      logo: '/accreditations/nirf-testament.webp',
      text: 'Ranked by NIRF: A Testament to Excellence',
      alt: 'NIRF Ranking',
    },
    {
      logo: '/accreditations/the-times.webp',
      text: 'Accredited by Times Higher Education',
      alt: 'Times Higher Education',
    },
    {
      logo: '/accreditations/ugc-commission.webp',
      text: 'Accredited by the University Grants Commission',
      alt: 'University Grants Commission',
    },
    {
      logo: '/accreditations/wes-recognizes.webp',
      text: 'WES (World Education Services) recognizes GLA',
      alt: 'World Education Services',
    },
    {
      logo: '/accreditations/iacbe.webp',
      text: 'Accredited by IACBE (USA)',
      alt: 'IACBE USA',
    },
    {
      logo: '/accreditations/iau.webp',
      text: 'A proud member of IAU',
      alt: 'International Association of Universities',
    },
    {
      logo: '/accreditations/aiu.webp',
      text: 'Association of Indian Universities',
      alt: 'Association of Indian Universities',
    },
    {
      logo: '/accreditations/naac-council.webp',
      text: 'National Assessment and Accreditation Council',
      alt: 'NAAC Council',
    },
    {
      logo: '/accreditations/aicte.webp',
      text: 'All India Council for Technical Education',
      alt: 'AICTE Approved',
    },
  ];

  // Active slide index initialized to 2 (matching the 3rd dot active in reference screenshot)
  const [activeSlide, setActiveSlide] = useState(2);

  // Auto-play cycling
  useEffect(() => {
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % sliderItems.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [sliderItems.length]);

  // Compute 3 visible items starting from activeSlide
  const visibleItems = [
    sliderItems[activeSlide % sliderItems.length],
    sliderItems[(activeSlide + 1) % sliderItems.length],
    sliderItems[(activeSlide + 2) % sliderItems.length],
  ];

  return (
    <section className="bg-[#f4f5f7] pt-12 sm:pt-16 pb-14 sm:pb-20 overflow-hidden" id="accreditations-section">
      <div className="w-full max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Heading: Accreditations & Rankings */}
        <div className="text-center mb-8 sm:mb-12">
          <h2 className="text-[26px] sm:text-[30px] md:text-[32px] font-normal text-black tracking-normal font-sans">
            Accreditations & Rankings
          </h2>
        </div>

        {/* 3 Prominent Ranking Cards matching screenshot */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8 mb-12 sm:mb-16">
          {rankingCards.map((card, idx) => (
            <div
              key={idx}
              onClick={() => onNavigate && onNavigate('/about-us/recognitions-accreditations')}
              className="bg-white rounded-[20px] p-5 sm:p-8 text-center flex flex-col justify-between shadow-[0_2px_14px_rgba(0,0,0,0.03)] border border-gray-100 min-h-[260px] sm:min-h-[380px] lg:min-h-[400px] hover:shadow-md transition-shadow cursor-pointer group"
            >
              <div>
                <h3 className="text-[20px] sm:text-[25px] font-bold text-[#C09742] tracking-tight leading-[1.18] mb-2.5 sm:mb-4">
                  {card.title}
                  {card.subtitle && <span className="block">{card.subtitle}</span>}
                </h3>
                <p className="text-[13px] sm:text-[15px] text-[#363636] font-normal leading-relaxed max-w-[95%] sm:max-w-[88%] mx-auto">
                  {card.desc}
                </p>
              </div>

              <div className="mt-6 flex items-center justify-center pt-2">
                <img
                  src={card.logo}
                  alt={card.alt}
                  className="max-w-[140px] max-h-[54px] w-auto h-auto object-contain mx-auto transition-transform group-hover:scale-105"
                  loading="lazy"
                />
              </div>
            </div>
          ))}
        </div>

        {/* Accreditations Strip / Carousel matching screenshot */}
        <div className="w-full max-w-[1100px] mx-auto">
          {/* Desktop 3 items row with vertical dividers */}
          <div className="hidden md:grid md:grid-cols-3 items-center justify-between gap-4 py-2">
            {visibleItems.map((item, i) => (
              <div
                key={i}
                onClick={() => onNavigate && onNavigate('/about-us/recognitions-accreditations')}
                className={`flex items-center gap-3 px-3 cursor-pointer group ${
                  i < visibleItems.length - 1 ? 'border-r border-[#B1B1B1]/60' : ''
                }`}
              >
                <div className="w-[85px] h-[48px] flex items-center justify-center shrink-0">
                  <img
                    src={item.logo}
                    alt={item.alt}
                    className="max-w-[80px] max-h-[46px] object-contain transition-transform group-hover:scale-105"
                    loading="lazy"
                  />
                </div>
                <p className="text-[14px] lg:text-[15px] text-[#363636] font-normal leading-snug text-left">
                  {item.text}
                </p>
              </div>
            ))}
          </div>

          {/* Mobile Single Item display */}
          <div className="md:hidden flex items-center justify-center gap-3 py-2 px-4">
            <div className="w-[80px] h-[48px] flex items-center justify-center shrink-0">
              <img
                src={sliderItems[activeSlide].logo}
                alt={sliderItems[activeSlide].alt}
                className="max-w-[75px] max-h-[46px] object-contain"
                loading="lazy"
              />
            </div>
            <p className="text-[14px] text-[#363636] font-normal leading-snug text-left">
              {sliderItems[activeSlide].text}
            </p>
          </div>

          {/* Pagination Dots matching screenshot (active dot is golden yellow #F9CE3A) */}
          <div className="flex items-center justify-center gap-2 mt-8 sm:mt-10">
            {sliderItems.map((_, dotIdx) => (
              <button
                key={dotIdx}
                type="button"
                aria-label={`Go to slide ${dotIdx + 1}`}
                onClick={() => setActiveSlide(dotIdx)}
                className={`w-2.5 h-2.5 rounded-full transition-all duration-300 cursor-pointer ${
                  activeSlide === dotIdx
                    ? 'bg-[#F9CE3A] scale-125'
                    : 'bg-[#CFCFCF] hover:bg-gray-400'
                }`}
              />
            ))}
          </div>
        </div>

      </div>
    </section>
  );
}

