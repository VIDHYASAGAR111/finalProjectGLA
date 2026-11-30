import React, { useState, useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function LeadershipSection() {
  const leadersData = [
    {
      image: '/leaders/visited-12.webp',
      alt: 'Hon’ble Prime Minister Shri Narendra Modi visiting GLA',
      caption: 'Hon’ble Prime Minister Shri Narendra Modi blessing GLA University',
    },
    {
      image: '/leaders/visited-10.webp',
      alt: 'Late Shri Ratan Tata interacting with GLA Leadership',
      caption: 'Visionary industrialist Late Shri Ratan Tata at GLA',
    },
    {
      image: '/leaders/visited-14.webp',
      alt: 'Dignitaries and Visionaries visit GLA',
      caption: 'Distinguished leaders and policy makers visiting GLA',
    },
    {
      image: '/leaders/visited-6.webp',
      alt: 'Hon’ble Defence Minister Shri Rajnath Singh at GLA',
      caption: 'Hon’ble Defence Minister Shri Rajnath Singh addressing GLA',
    },
    {
      image: '/leaders/visited-5.webp',
      alt: 'Former President Dr. A.P.J. Abdul Kalam at GLA',
      caption: 'Former President of India Dr. A.P.J. Abdul Kalam',
    },
    {
      image: '/leaders/visited-7.webp',
      alt: 'National Academic Leaders at GLA',
      caption: 'Eminent academic visionaries gracing the campus',
    },
    {
      image: '/leaders/visited-3.webp',
      alt: 'Distinguished Guests of Honor at GLA',
      caption: 'Honored guests in leadership symposium',
    },
    {
      image: '/leaders/visited-2.webp',
      alt: 'Corporate & Industrial Leaders at GLA',
      caption: 'Industry stalwarts interacting with leadership',
    },
    {
      image: '/leaders/visited-1.webp',
      alt: 'Eminent Visionaries at Convocation',
      caption: 'Nation builders addressing annual convocation',
    },
    {
      image: '/leaders/visited-13.webp',
      alt: 'Academic Delegates at GLA',
      caption: 'National research and academic conclave',
    },
    {
      image: '/leaders/visited-9.webp',
      alt: 'Guests of Honor at GLA Online',
      caption: 'Distinguished scholars and guests of honor',
    },
    {
      image: '/leaders/visited-15.webp',
      alt: 'Government Leaders at GLA',
      caption: 'National policymakers at GLA University',
    },
    {
      image: '/leaders/visited-16.webp',
      alt: 'Global Partners at GLA',
      caption: 'International delegations gracing the institution',
    },
  ];

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const firstCardRef = useRef(null);
  const [slideWidth, setSlideWidth] = useState(604);

  // Measure card width + gap on mount & resize
  useEffect(() => {
    const calculateWidth = () => {
      if (firstCardRef.current) {
        const width = firstCardRef.current.offsetWidth;
        // 24px is gap-6 (matching spaceBetween: 25 in original Swiper)
        setSlideWidth(width + 24);
      }
    };

    calculateWidth();
    window.addEventListener('resize', calculateWidth);
    return () => window.removeEventListener('resize', calculateWidth);
  }, []);

  // Autoplay with pause on hover
  useEffect(() => {
    if (isPaused) return;
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % leadersData.length);
    }, 3800);
    return () => clearInterval(interval);
  }, [isPaused, leadersData.length]);

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev === 0 ? leadersData.length - 1 : prev - 1));
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % leadersData.length);
  };

  return (
    <section
      className="people_visited bg-[#1C3A5B] text-white pt-14 sm:pt-18 lg:pt-20 pb-16 sm:pb-20 overflow-hidden"
      id="leaders-visit-section"
    >
      {/* Header Container */}
      <div className="w-full max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="sec_hed text-left mb-8 sm:mb-12">
          <h6 className="text-[18px] sm:text-[20px] font-normal text-white mb-2 sm:mb-3 font-sans tracking-normal">
            Leaders Visit to GLA Online
          </h6>
          <h3 className="text-[26px] xs:text-[32px] sm:text-[40px] md:text-[46px] font-bold text-white tracking-[-1px] sm:tracking-[-1.5px] leading-[1.12] font-sans">
            Honored to Host{' '}
            <span className="block">Nation’s Visionaries!</span>
          </h3>
        </div>
      </div>

      {/* Carousel Track: Aligned to container on the left, extends to screen edge on the right */}
      <div
        className="relative w-full overflow-hidden"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
      >
        <div
          className="flex gap-6 transition-transform duration-700 ease-[cubic-bezier(0.25,1,0.5,1)]"
          style={{
            transform: `translateX(-${currentIndex * slideWidth}px)`,
            paddingLeft: 'max(1rem, calc((100vw - 1240px) / 2 + 1.5rem))',
            paddingRight: '1.5rem',
          }}
        >
          {leadersData.map((leader, idx) => (
            <div
              key={idx}
              ref={idx === 0 ? firstCardRef : null}
              className="w-[85vw] sm:w-[58vw] md:w-[48vw] lg:w-[540px] xl:w-[580px] shrink-0 group relative cursor-grab active:cursor-grabbing"
            >
              <div className="people_Bx relative overflow-hidden rounded-[8px] bg-black/20 shadow-md">
                <img
                  src={leader.image}
                  alt={leader.alt}
                  className="w-full h-auto aspect-[1000/578] object-cover rounded-[8px] transition-transform duration-500 group-hover:scale-[1.02]"
                  loading={idx < 3 ? 'eager' : 'lazy'}
                />
                
                {/* Subtle caption matching GLA Online .people_Bx_txt */}
                <div className="people_Bx_txt absolute bottom-3 left-3 right-3 bg-[#436F40]/85 backdrop-blur-sm p-2.5 sm:p-3 rounded border-r-4 border-[#F9CE3A] opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
                  <p className="text-white text-xs sm:text-sm font-medium leading-snug">
                    {leader.caption}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom Progress Bar & Navigation Arrows */}
      <div className="w-full max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 mt-8 sm:mt-12">
        <div className="flex items-center justify-between gap-6">
          {/* Progress Bar matching Swiper progressbar */}
          <div className="flex-1 h-[2px] bg-white/10 rounded-full overflow-hidden relative">
            <div
              className="h-full bg-[#F9CE3A] transition-all duration-500 rounded-full"
              style={{
                width: `${((currentIndex + 1) / leadersData.length) * 100}%`,
              }}
            />
          </div>

          {/* Controls */}
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous Slide"
              className="w-9 h-9 rounded-full border border-white/20 hover:border-white/60 flex items-center justify-center text-white/80 hover:text-white transition-colors cursor-pointer bg-white/5 hover:bg-white/10 active:scale-95"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Next Slide"
              className="w-9 h-9 rounded-full border border-white/20 hover:border-white/60 flex items-center justify-center text-white/80 hover:text-white transition-colors cursor-pointer bg-white/5 hover:bg-white/10 active:scale-95"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

