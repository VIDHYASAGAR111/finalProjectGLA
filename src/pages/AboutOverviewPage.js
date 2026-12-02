import React, { useState, useEffect } from 'react';
import { CheckCircle2, ChevronLeft, ChevronRight, Quote } from 'lucide-react';

const bannerSlides = [
  {
    id: 1,
    image: '/about-us/banner-28-years.webp',
    alt: '28 Years of Legacy - GLA Receives Highest NAAC Grade',
  },
  {
    id: 2,
    image: '/about-us/banner-alternate.webp',
    alt: 'GLA Online Learning Excellence',
  },
];

const timelineRows = [
  {
    id: 1,
    left: {
      type: 'card',
      year: '1998',
      title: 'GLA Online Institute of Technology & Management',
      items: null,
    },
    right: {
      type: 'image',
      src: '/about-us/journeyimg2.webp',
      alt: 'Research Laboratory',
    },
  },
  {
    id: 2,
    left: {
      type: 'image',
      src: '/about-us/journeyimg3.webp',
      alt: 'GLA Mathura Campus',
    },
    right: {
      type: 'card',
      year: '2006',
      title: null,
      items: [
        'Institute Of Business Management',
        'Institute of Professional Studies',
        'Institute of Pharmaceutical Research',
      ],
    },
  },
  {
    id: 3,
    left: {
      type: 'card',
      year: '2010',
      title: 'GLA Online Evolved into GLA Online University',
      boldPart: 'GLA Online University',
      items: null,
    },
    right: {
      type: 'image',
      src: '/about-us/journeyimg5.webp',
      alt: 'GLA Students Discussion',
    },
  },
  {
    id: 4,
    left: {
      type: 'image',
      src: '/about-us/journeyimg6.webp',
      alt: 'Faculty of Education',
    },
    right: {
      type: 'card',
      year: '2014',
      title: 'Faculty of Education',
      items: null,
    },
  },
  {
    id: 5,
    left: {
      type: 'card',
      year: '2018',
      title: 'Institute of Legal Studies & Research',
      items: null,
    },
    right: {
      type: 'image',
      src: '/about-us/journeyimg7.webp',
      alt: 'Faculty of Agricultural Sciences',
    },
  },
  {
    id: 6,
    left: {
      type: 'image',
      src: '/about-us/journeyimg8.webp',
      alt: 'CSED-Industry 4.0 Facility',
    },
    right: {
      type: 'card',
      year: '2019',
      title: 'Faculty of Agricultural Sciences',
      items: null,
    },
  },
  {
    id: 7,
    left: {
      type: 'card',
      year: '2022',
      title: 'CSED-Industry 4.0 Facility',
      items: null,
    },
    right: {
      type: 'card',
      year: '2022',
      title: 'Establishment of GLA Online',
      items: null,
    },
  },
  {
    id: 8,
    left: {
      type: 'card',
      year: '2024',
      title: 'Greater Noida Industry Integrated Fully Flexible Campus',
      items: null,
    },
    right: {
      type: 'image',
      src: '/about-us/journeyimg9.webp',
      alt: 'Greater Noida Campus',
    },
  },
];

export default function AboutOverviewPage({ onNavigate, onOpenApply }) {
  const [currentSlide, setCurrentSlide] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % bannerSlides.length);
    }, 6000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="bg-white min-h-screen text-[#1a1a1a] font-sans pb-16 relative">
      {/* SECTION 1: Top Hero Banner (Image 1: 28 Years of Legacy) */}
      <section className="relative w-full bg-slate-100 overflow-hidden">
        <div className="relative w-full max-w-[2100px] mx-auto">
          <div className="relative w-full aspect-[2400/923] min-[1025px]:aspect-[21/9] hero-banner-container min-h-0 min-[1025px]:min-h-[480px]">
            {bannerSlides.map((slide, idx) => (
              <div
                key={slide.id}
                className={`absolute inset-0 transition-opacity duration-700 ease-in-out ${
                  idx === currentSlide ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
                }`}
              >
                <img
                  src={slide.image}
                  alt={slide.alt}
                  className="w-full h-full hero-banner-img"
                />
              </div>
            ))}

            {/* Slider Navigation arrows */}
            {bannerSlides.length > 1 && (
              <div className="absolute bottom-2 right-2 sm:bottom-4 sm:right-6 z-20 flex items-center gap-1.5 sm:gap-2">
                <button
                  type="button"
                  aria-label="Previous Slide"
                  onClick={() =>
                    setCurrentSlide((prev) => (prev === 0 ? bannerSlides.length - 1 : prev - 1))
                  }
                  className="w-8 h-8 rounded-full bg-white/80 hover:bg-white text-gray-800 flex items-center justify-center shadow-md transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <div className="flex gap-1.5 px-1">
                  {bannerSlides.map((_, i) => (
                    <button
                      key={i}
                      type="button"
                      aria-label={`Slide ${i + 1}`}
                      onClick={() => setCurrentSlide(i)}
                      className={`h-2 rounded-full transition-all cursor-pointer ${
                        i === currentSlide ? 'w-6 bg-[#436f40]' : 'w-2 bg-gray-300'
                      }`}
                    />
                  ))}
                </div>
                <button
                  type="button"
                  aria-label="Next Slide"
                  onClick={() => setCurrentSlide((prev) => (prev + 1) % bannerSlides.length)}
                  className="w-8 h-8 rounded-full bg-white/80 hover:bg-white text-gray-800 flex items-center justify-center shadow-md transition-colors cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* SECTION 2: Founder's Story ("Everything began with a belief -") */}
      <section className="py-14 sm:py-20 border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            {/* Founder Portrait (Shri Ganeshi Lal Agrawal Ji) */}
            <div className="lg:col-span-5 flex justify-center">
              <div className="relative max-w-[380px] w-full">
                <div className="rounded-3xl overflow-hidden shadow-xl border-4 border-white bg-gradient-to-tr from-amber-500/20 to-emerald-500/20 p-1">
                  <img
                    src="/about-us/shree-ganesh-lal-ji.webp"
                    alt="Late Shri Ganeshi Lal Agrawal Ji"
                    className="w-full h-auto object-cover rounded-[22px]"
                  />
                </div>
                <div className="mt-3 text-center">
                  <span className="text-xs uppercase tracking-wider font-semibold text-gray-500">
                    Inspiration & Founder
                  </span>
                  <h4 className="text-sm font-bold text-gray-800">
                    Late Shri Ganeshi Lal Agrawal Ji
                  </h4>
                </div>
              </div>
            </div>

            {/* Story Content */}
            <div className="lg:col-span-7 space-y-5">
              <h2 className="text-2xl sm:text-3xl lg:text-[34px] font-extrabold text-[#1a1a1a] leading-tight tracking-tight">
                Everything began with a belief – education should never be a privilege, but a
                possibility for every child.
              </h2>

              <p className="text-gray-700 text-sm sm:text-base leading-relaxed">
                A belief held by the <strong>Late Shri Ganeshi Lal Agrawal</strong> – that every
                child deserves an education, irrespective of their circumstances. When he passed
                away, his son, <strong>Shri Narayan Das Agrawal</strong>, still in his teens, took
                over the weight of family responsibilities. His own education paused, but his
                father’s dream continued to guide him.
              </p>

              <p className="text-gray-700 text-sm sm:text-base leading-relaxed">
                Holding on to that purpose, he laid the foundation of{' '}
                <strong>GLA Online University</strong> – in Mathura – built not just with resources,
                but with resilience, empathy, and a commitment to make learning accessible to all.
              </p>

              <p className="text-gray-700 text-sm sm:text-base leading-relaxed">
                What began decades ago has now shaped the futures of{' '}
                <strong className="text-[#0d4a2b] font-bold">46,000+ GLAdiators</strong>, proving
                that when education becomes reachable, dreams truly take flight!
              </p>

              <div className="pt-2 flex flex-wrap gap-4 text-xs sm:text-sm">
                <div className="flex items-center gap-2 font-bold text-[#0d4a2b]">
                  <CheckCircle2 className="w-5 h-5 text-[#436f40]" />
                  <span>NAAC A+ Accredited (3.46 Score)</span>
                </div>
                <div className="flex items-center gap-2 font-bold text-[#0d4a2b]">
                  <CheckCircle2 className="w-5 h-5 text-[#436f40]" />
                  <span>UGC-DEB Approved Degree</span>
                </div>
                <div className="flex items-center gap-2 font-bold text-[#0d4a2b]">
                  <CheckCircle2 className="w-5 h-5 text-[#436f40]" />
                  <span>46,000+ Alumni Across the Globe</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3: Middle Yellow Banner #ApneSapneApneShaharSe */}
      <section className="relative w-full bg-[#f6c23e] overflow-hidden my-10 sm:my-14 shadow-md">
        <div className="relative w-full max-w-[2100px] mx-auto min-h-[460px] md:min-h-[520px] lg:min-h-[580px] flex items-center justify-center">
          <picture className="absolute inset-0 w-full h-full">
            <img
              src="/about-us/middle-banner-img.webp"
              alt="#ApneSapneApneShaharSe"
              className="w-full h-full object-cover object-center"
            />
          </picture>

          {/* Center Text Container */}
          <div className="relative z-10 max-w-2xl mx-auto px-4 sm:px-6 text-center py-10 sm:py-16">
            <h3 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-[#0d4a2b] tracking-tight mb-4 drop-shadow-sm">
              <span className="text-[#0d4a2b]">#</span>ApneSapneApneShaharSe
            </h3>

            <blockquote className="text-base sm:text-lg md:text-xl font-bold text-gray-900 leading-snug mb-4">
              “Our goal is to make quality education accessible to learners at every nook and corner
              of the globe.”
            </blockquote>

            <p className="text-xs sm:text-sm md:text-base text-gray-800 leading-relaxed max-w-xl mx-auto mb-6">
              We offer flexible and affordable online programs tailored to the needs of modern
              learners. Focusing on emerging fields, we aim to build skills, foster innovation, and
              nurture future leaders and entrepreneurs. Our commitment to academic excellence and
              learner success remains at the heart of everything we do.
            </p>

            <div className="pt-2">
              <button
                type="button"
                onClick={() => (onOpenApply ? onOpenApply() : onNavigate?.('/program'))}
                className="px-8 py-3.5 bg-[#b89039] hover:bg-[#a37f2f] text-white font-bold text-sm uppercase tracking-wider rounded-lg shadow-lg hover:shadow-xl transition-all transform hover:-translate-y-0.5 cursor-pointer"
              >
                Apply Now
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 4: CEO Leadership Message */}
      <section className="py-12 sm:py-16 bg-white border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12">
          <div className="max-w-5xl mx-auto bg-emerald-50/60 rounded-3xl p-6 sm:p-10 border border-emerald-100 shadow-sm">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
              <div className="md:col-span-4 flex justify-center">
                <div className="relative w-48 sm:w-56 h-48 sm:h-56 rounded-2xl overflow-hidden shadow-lg border-4 border-white bg-gray-200">
                  <img
                    src="/about-us/abt-ceo.webp"
                    alt="Neeraj Agrawal - CEO, GLA Online University"
                    className="w-full h-full object-cover object-top"
                  />
                </div>
              </div>

              <div className="md:col-span-8 space-y-4">
                <div className="flex items-center gap-2 text-emerald-800">
                  <Quote className="w-6 h-6 text-[#436f40]" />
                  <span className="text-xs uppercase font-black tracking-widest text-[#436f40]">
                    Leadership Insight
                  </span>
                </div>

                <h3 className="text-xl sm:text-2xl font-bold text-gray-900 leading-tight">
                  “Building India’s Premier Online Learning Ecosystem!”
                </h3>

                <p className="text-gray-700 text-xs sm:text-sm leading-relaxed">
                  Guided by a commitment to provide affordable and accessible education, GLA Online
                  University extends its legacy of academic excellence beyond the physical campus.
                  Our goal is to build India’s most impactful online education ecosystem by making
                  quality, industry-integrated learning available to all. GLA Online empowers
                  learners with knowledge, practical skills, and the confidence to do wonders in
                  today’s competitive world. Ensuring that their educational journey is as
                  transformative online as it is on campus.
                </p>

                <div className="pt-2 border-t border-emerald-200/60">
                  <h4 className="text-base font-bold text-gray-900">Neeraj Agrawal</h4>
                  <p className="text-xs font-semibold text-[#436f40]">
                    CEO, GLA Online University
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 5: Global Network of Change-Makers */}
      <section className="py-14 sm:py-20 bg-slate-900 text-white overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12">
          <div className="text-center max-w-3xl mx-auto mb-10">
            <span className="text-xs uppercase font-black tracking-widest text-[#f6c23e] block mb-2">
              Worldwide Reach
            </span>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-white tracking-tight">
              A Global Network of Change-Makers
            </h2>
            <p className="mt-3 text-sm sm:text-base text-gray-300">
              Our GLAdiators span across the globe, contributing to leading companies, startups,
              and research institutions.
            </p>
          </div>

          <div className="relative max-w-5xl mx-auto rounded-2xl overflow-hidden shadow-2xl border border-slate-700 bg-slate-950">
            <video
              className="w-full h-auto max-h-[480px] object-cover"
              autoPlay
              muted
              loop
              playsInline
              preload="metadata"
            >
              <source src="/about-us/world-map.mp4" type="video/mp4" />
            </video>

            {/* Stat Callout Overlay */}
            <div className="absolute bottom-2.5 right-2.5 sm:bottom-6 sm:right-6 bg-white/95 backdrop-blur-md text-gray-900 rounded-xl sm:rounded-2xl p-2.5 sm:p-5 shadow-2xl border border-gray-200 max-w-[165px] sm:max-w-xs">
              <div className="text-xl sm:text-4xl font-extrabold text-[#0d4a2b] font-heading">
                86%
              </div>
              <p className="text-[11px] sm:text-sm font-semibold text-gray-700 mt-0.5 sm:mt-1 leading-snug">
                Average placement rate over the last 5 years.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 6: OUR JOURNEY (Exact Match to User Image 1) */}
      <section className="py-16 sm:py-24 bg-[#f8f9fa] border-b border-gray-200 overflow-hidden">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16 sm:mb-20">
            <h3 className="text-2xl sm:text-3xl md:text-[32px] font-bold text-[#1f2937] tracking-[2px] uppercase">
              OUR JOURNEY
            </h3>
            <div className="w-16 h-1 bg-[#f9ce3a] mx-auto mt-3 rounded-full" />
          </div>

          {/* Central Vertical Timeline */}
          <div className="relative">
            {/* Center Vertical Dashed Line with Cyan tone (desktop) */}
            <div className="hidden md:block absolute left-1/2 top-4 bottom-4 w-px -translate-x-1/2 border-l border-dashed border-[#43b5e4] z-0" />

            {/* Mobile Vertical Dashed Line */}
            <div className="md:hidden absolute left-5 top-4 bottom-4 w-px border-l border-dashed border-[#43b5e4] z-0" />

            <div className="space-y-16 sm:space-y-24">
              {timelineRows.map((row) => (
                <div key={row.id} className="relative">
                  {/* Desktop 2-Column Grid */}
                  <div className="hidden md:grid md:grid-cols-2 md:gap-16 items-center">
                    {/* Left Column Item */}
                    <div className="flex justify-end pr-6 relative">
                      {row.left.type === 'card' ? (
                        <div className="relative w-full max-w-[440px]">
                          {/* Speech bubble arrow on right */}
                          <div className="absolute top-1/2 -translate-y-1/2 -right-2.5 w-5 h-5 bg-white rotate-45 border-t border-r border-gray-100 shadow-sm z-10" />

                          {/* Dashed line to center */}
                          <div className="absolute top-1/2 -translate-y-1/2 -right-8 w-6 border-b border-dashed border-[#43b5e4] z-0" />

                          {/* Cyan node dot on the center line */}
                          <div className="absolute top-1/2 -translate-y-1/2 -right-[33px] w-3.5 h-3.5 rounded-full bg-[#49cafd] border-2 border-white shadow-md z-20" />

                          {/* Card Body */}
                          <div className="bg-white rounded-[20px] p-6 sm:p-7 shadow-[0_4px_25px_rgba(0,0,0,0.05)] border border-gray-100 relative z-10 text-left">
                            <div className="flex items-center justify-between gap-4">
                              <p className="text-base font-semibold text-[#1f2937] leading-snug pr-4 border-r border-gray-200">
                                {row.left.boldPart ? (
                                  <>
                                    GLA Online Evolved into{' '}
                                    <strong className="text-black font-bold">
                                      {row.left.boldPart}
                                    </strong>
                                  </>
                                ) : (
                                  row.left.title
                                )}
                              </p>
                              <span className="text-3xl sm:text-4xl font-extrabold text-[#386b45] shrink-0 font-heading">
                                {row.left.year}
                              </span>
                            </div>

                            {/* Solid Yellow underline bar */}
                            <div className="mt-4 w-3/5 h-[3.5px] bg-[#f9ce3a] rounded-full mx-auto" />
                          </div>
                        </div>
                      ) : (
                        <div className="rounded-[20px] overflow-hidden shadow-sm border border-gray-100 max-w-[340px] w-full">
                          <img
                            src={row.left.src}
                            alt={row.left.alt}
                            className="w-full h-44 object-cover rounded-[18px]"
                          />
                        </div>
                      )}
                    </div>

                    {/* Right Column Item */}
                    <div className="flex justify-start pl-6 relative">
                      {row.right.type === 'card' ? (
                        <div className="relative w-full max-w-[440px]">
                          {/* Speech bubble arrow on left */}
                          <div className="absolute top-1/2 -translate-y-1/2 -left-2.5 w-5 h-5 bg-white rotate-45 border-b border-l border-gray-100 shadow-sm z-10" />

                          {/* Dashed line to center */}
                          <div className="absolute top-1/2 -translate-y-1/2 -left-8 w-6 border-b border-dashed border-[#43b5e4] z-0" />

                          {/* Cyan node dot on the center line */}
                          <div className="absolute top-1/2 -translate-y-1/2 -left-[33px] w-3.5 h-3.5 rounded-full bg-[#49cafd] border-2 border-white shadow-md z-20" />

                          {/* Card Body */}
                          <div className="bg-white rounded-[20px] p-6 sm:p-7 shadow-[0_4px_25px_rgba(0,0,0,0.05)] border border-gray-100 relative z-10 text-left">
                            <div className="flex items-start gap-4">
                              <span className="text-3xl sm:text-4xl font-extrabold text-[#386b45] shrink-0 font-heading">
                                {row.right.year}
                              </span>

                              <div className="border-l border-gray-200 pl-4 space-y-2 flex-1">
                                {row.right.title && (
                                  <p className="text-base font-semibold text-[#1f2937] leading-snug">
                                    {row.right.title}
                                  </p>
                                )}

                                {row.right.items && (
                                  <ul className="space-y-1.5 text-xs sm:text-sm text-gray-700">
                                    {row.right.items.map((sub, sIdx) => (
                                      <li key={sIdx} className="flex items-center gap-2">
                                        <span className="w-1.5 h-1.5 rounded-full bg-[#f9ce3a] shrink-0" />
                                        <span>{sub}</span>
                                      </li>
                                    ))}
                                  </ul>
                                )}
                              </div>
                            </div>

                            {/* Solid Yellow underline bar */}
                            <div className="mt-4 w-3/5 h-[3.5px] bg-[#f9ce3a] rounded-full mx-auto" />
                          </div>
                        </div>
                      ) : (
                        <div className="rounded-[20px] overflow-hidden shadow-sm border border-gray-100 max-w-[340px] w-full">
                          <img
                            src={row.right.src}
                            alt={row.right.alt}
                            className="w-full h-44 object-cover rounded-[18px]"
                          />
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Mobile Stacked View */}
                  <div className="md:hidden pl-10 space-y-4">
                    {/* Node on mobile */}
                    <div className="absolute left-5 -translate-x-1/2 top-6 w-3 h-3 rounded-full bg-[#49cafd] border-2 border-white shadow-md z-20" />

                    {/* Show image first if present */}
                    {row.left.type === 'image' && (
                      <div className="rounded-xl overflow-hidden shadow-sm border border-gray-100 max-w-[280px]">
                        <img
                          src={row.left.src}
                          alt={row.left.alt}
                          className="w-full h-36 object-cover"
                        />
                      </div>
                    )}
                    {row.right.type === 'image' && (
                      <div className="rounded-xl overflow-hidden shadow-sm border border-gray-100 max-w-[280px]">
                        <img
                          src={row.right.src}
                          alt={row.right.alt}
                          className="w-full h-36 object-cover"
                        />
                      </div>
                    )}

                    {/* Show card */}
                    {row.left.type === 'card' && (
                      <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 text-left">
                        <div className="flex items-center justify-between gap-3 border-b border-gray-100 pb-2">
                          <p className="text-sm font-semibold text-gray-800">
                            {row.left.title}
                          </p>
                          <span className="text-2xl font-extrabold text-[#386b45]">
                            {row.left.year}
                          </span>
                        </div>
                        <div className="mt-2 w-1/2 h-[3px] bg-[#f9ce3a] rounded-full" />
                      </div>
                    )}
                    {row.right.type === 'card' && (
                      <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 text-left">
                        <div className="flex items-start gap-3">
                          <span className="text-2xl font-extrabold text-[#386b45] shrink-0">
                            {row.right.year}
                          </span>
                          <div className="border-l border-gray-200 pl-3">
                            {row.right.title && (
                              <p className="text-sm font-semibold text-gray-800">
                                {row.right.title}
                              </p>
                            )}
                            {row.right.items && (
                              <ul className="space-y-1 text-xs text-gray-700 mt-1">
                                {row.right.items.map((sub, sIdx) => (
                                  <li key={sIdx} className="flex items-center gap-1.5">
                                    <span className="w-1.5 h-1.5 rounded-full bg-[#f9ce3a] shrink-0" />
                                    <span>{sub}</span>
                                  </li>
                                ))}
                              </ul>
                            )}
                          </div>
                        </div>
                        <div className="mt-2 w-1/2 h-[3px] bg-[#f9ce3a] rounded-full" />
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 7: #GharSeGlobal with GLA Online (Image 2 from User) */}
      <div className="text-center pt-14 pb-8 sm:pt-20 sm:pb-10 bg-white">
        <h2 className="text-3xl sm:text-4xl md:text-[46px] font-extrabold text-[#1a2744] tracking-tight font-heading">
          #GharSeGlobal with GLA Online
        </h2>
      </div>

      {/* SECTION 8: Green Vision & Mission Container (Exact Match to User Image 2) */}
      <section className="pb-16 sm:pb-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-12">
          <div className="relative bg-[#386b45] rounded-tl-[36px] sm:rounded-tl-[48px] rounded-tr-3xl rounded-b-3xl p-8 sm:p-12 md:p-16 shadow-xl overflow-hidden">
            {/* Background graphic overlay on large screens */}
            <div className="hidden lg:block absolute right-0 bottom-0 top-0 w-1/3 opacity-20 pointer-events-none">
              <img
                src="/about-us/about-10.webp"
                alt="GLA Online Student"
                className="w-full h-full object-cover object-left"
              />
            </div>

            <div className="relative z-10 max-w-4xl space-y-10 sm:space-y-12">
              {/* Vision */}
              <div className="border-l-[5px] sm:border-l-[6px] border-[#f9ce3a] pl-5 sm:pl-7">
                <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-wide mb-3 font-heading">
                  Vision
                </h2>
                <p className="text-white/95 text-base sm:text-lg leading-relaxed font-normal">
                  To make higher education globally accessible and affordable for every learner
                  through industry-aligned, job-oriented online learning that enhances
                  employability and prepares future-ready professionals.
                </p>
              </div>

              {/* Mission */}
              <div className="border-l-[5px] sm:border-l-[6px] border-[#f9ce3a] pl-5 sm:pl-7">
                <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-wide mb-4 font-heading">
                  Mission
                </h2>
                <ul className="space-y-3 sm:space-y-3.5">
                  <li className="flex items-start gap-3 text-white/95 text-sm sm:text-base leading-relaxed">
                    <span className="w-2 h-2 rounded-full bg-[#f9ce3a] mt-2 shrink-0" />
                    <span>To provide high-quality online education at an affordable cost.</span>
                  </li>
                  <li className="flex items-start gap-3 text-white/95 text-sm sm:text-base leading-relaxed">
                    <span className="w-2 h-2 rounded-full bg-[#f9ce3a] mt-2 shrink-0" />
                    <span>
                      To make online education accessible beyond geographical, economic, and
                      temporal boundaries.
                    </span>
                  </li>
                  <li className="flex items-start gap-3 text-white/95 text-sm sm:text-base leading-relaxed">
                    <span className="w-2 h-2 rounded-full bg-[#f9ce3a] mt-2 shrink-0" />
                    <span>
                      To offer flexible learning pathways with learner-centric schedules and
                      adaptable academic structures.
                    </span>
                  </li>
                  <li className="flex items-start gap-3 text-white/95 text-sm sm:text-base leading-relaxed">
                    <span className="w-2 h-2 rounded-full bg-[#f9ce3a] mt-2 shrink-0" />
                    <span>
                      To enhance employability through industry-aligned, job-oriented curricula that
                      build future-ready skills.
                    </span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Floating Apply Now Button (Desktop only; mobile/tablet use sticky bar & global buttons) */}
      <button
        type="button"
        onClick={() => (onOpenApply ? onOpenApply() : onNavigate?.('/program'))}
        className="hidden min-[1025px]:flex fixed bottom-6 right-6 z-40 px-5 py-2.5 bg-[#386b45] hover:bg-[#2d5637] text-white font-bold text-sm tracking-wide rounded-lg shadow-xl hover:shadow-2xl transition-all transform hover:-translate-y-0.5 cursor-pointer items-center gap-2 border border-emerald-600/40"
      >
        <span>Apply Now</span>
      </button>
    </div>
  );
}
