import React from 'react';

export default function FeaturesSection({ onNavigate }) {
  const featureCards = [
    {
      title: 'Cost-Effective',
      subtitle: 'Education',
      image: '/features/cost-effective.webp',
      alt: 'Cost-Effective Education at GLA Online',
      link: '/admissions/fee-structure',
    },
    {
      title: 'Diverse Course',
      subtitle: 'Options',
      image: '/features/diverse-courses.webp',
      alt: 'Diverse Course Options at GLA Online',
      link: '/programs',
    },
    {
      title: 'Interactive',
      subtitle: 'Classrooms',
      image: '/features/interactive-classrooms.webp',
      alt: 'Interactive Classrooms at GLA Online',
      link: '/about-us/gla-online-advantage',
    },
    {
      title: 'Industry-Integrated',
      subtitle: 'Curriculum',
      image: '/features/industry-curriculum.webp',
      alt: 'Industry-Integrated Curriculum at GLA Online',
      link: '/programs',
    },
    {
      title: 'Self-Paced',
      subtitle: 'Learning',
      image: '/features/self-paced.webp',
      alt: 'Self-Paced Learning at GLA Online',
      link: '/about-us/gla-online-advantage',
    },
    {
      title: 'Assured Career',
      subtitle: 'Transformation',
      image: '/features/career-transformation.webp',
      alt: 'Assured Career Transformation at GLA Online',
      link: '/about-us/gla-online-advantage',
    },
  ];

  return (
    <section
      className="relative w-full bg-[#f4f5f7] pt-14 sm:pt-18 md:pt-20 pb-16 sm:pb-24 overflow-hidden"
      id="features-section"
    >
      {/* Horizontal Green Band behind the upper portion of the cards (desktop only) */}
      <div
        className="hidden lg:block absolute left-0 right-0 w-full bg-[#436F40] pointer-events-none z-0"
        style={{
          top: '235px',
          height: '190px',
        }}
      />

      <div className="relative z-10 w-full max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <div className="text-center mb-12 sm:mb-16">
          <h6 className="text-[18px] sm:text-[21px] md:text-[23px] font-normal text-black mb-2 sm:mb-3 font-sans tracking-normal">
            GLA Online Features
          </h6>
          <h2 className="text-[34px] sm:text-[42px] md:text-[48px] lg:text-[52px] font-extrabold text-[#436F40] tracking-[-1px] sm:tracking-[-1.5px] leading-[1.12] font-sans">
            Unlock Your Future
            <span className="block">with GLA Online</span>
          </h2>
        </div>

        {/* 6 Feature Cards Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4 lg:gap-4 items-start">
          {featureCards.map((card, idx) => (
            <div
              key={idx}
              onClick={() => onNavigate && onNavigate(card.link)}
              className="group relative cursor-pointer overflow-hidden rounded-[8px] bg-black/10 shadow-sm transition-transform duration-300 hover:-translate-y-1"
            >
              {/* Card Image */}
              <div className="relative w-full overflow-hidden rounded-[8px]">
                <img
                  src={card.image}
                  alt={card.alt}
                  className="w-full h-auto object-cover rounded-[8px] transition-transform duration-500 group-hover:scale-105"
                  loading="lazy"
                />

                {/* Gradient overlay on bottom of card */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent pointer-events-none rounded-[8px]" />

                {/* Caption Text with Yellow Accent Dash */}
                <div className="absolute bottom-3 sm:bottom-4 left-3 sm:left-4 right-2 sm:right-3 z-10">
                  {/* Yellow Dash */}
                  <div className="w-6 sm:w-7 h-[3px] sm:h-[4px] bg-[#F9CE3A] mb-2 sm:mb-2.5 rounded-full" />

                  {/* Title */}
                  <h4 className="text-[15px] sm:text-[17px] lg:text-[19px] font-medium text-white leading-tight tracking-tight">
                    {card.title}
                    {card.subtitle && <span className="block">{card.subtitle}</span>}
                  </h4>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* 4 Green Statistics Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 lg:gap-6 mt-10 sm:mt-16 lg:mt-20">
          {/* Card 1: 6K+ Hours of Learning Materials */}
          <div className="bg-[#436F40] rounded-[14px] p-5 sm:p-8 lg:py-10 lg:px-6 text-center shadow-sm flex flex-col items-center justify-center min-h-[170px] sm:min-h-[220px] transition-transform duration-300 hover:scale-[1.02]">
            <div className="text-[42px] xs:text-[52px] sm:text-[62px] lg:text-[76px] font-extrabold text-[#F9CE3A] tracking-tight leading-none font-sans">
              6<span className="font-extrabold">K+</span>
            </div>
            <p className="text-[15px] sm:text-[19px] lg:text-[21px] font-bold text-white mt-2.5 sm:mt-4 leading-snug font-sans max-w-[240px]">
              Hours of Learning Materials
            </p>
          </div>

          {/* Card 2: 24/7 Study Materials Access */}
          <div className="bg-[#436F40] rounded-[14px] p-5 sm:p-8 lg:py-10 lg:px-6 text-center shadow-sm flex flex-col items-center justify-center min-h-[170px] sm:min-h-[220px] transition-transform duration-300 hover:scale-[1.02]">
            <div className="text-[42px] xs:text-[52px] sm:text-[62px] lg:text-[76px] font-extrabold text-[#F9CE3A] tracking-tight leading-none font-sans">
              24<span className="font-extrabold">/7</span>
            </div>
            <p className="text-[15px] sm:text-[19px] lg:text-[21px] font-bold text-white mt-2.5 sm:mt-4 leading-snug font-sans max-w-[240px]">
              Study Materials Access
            </p>
          </div>

          {/* Card 3: 25K+ Active Learners */}
          <div className="bg-[#436F40] rounded-[14px] p-5 sm:p-8 lg:py-10 lg:px-6 text-center shadow-sm flex flex-col items-center justify-center min-h-[170px] sm:min-h-[220px] transition-transform duration-300 hover:scale-[1.02]">
            <div className="text-[42px] xs:text-[52px] sm:text-[62px] lg:text-[76px] font-extrabold text-[#F9CE3A] tracking-tight leading-none font-sans">
              25<span className="font-extrabold">K+</span>
            </div>
            <p className="text-[15px] sm:text-[19px] lg:text-[21px] font-bold text-white mt-2.5 sm:mt-4 leading-snug font-sans max-w-[240px]">
              Active Learners
            </p>
          </div>

          {/* Card 4: 800+ Real-World Projects */}
          <div className="bg-[#436F40] rounded-[14px] p-5 sm:p-8 lg:py-10 lg:px-6 text-center shadow-sm flex flex-col items-center justify-center min-h-[170px] sm:min-h-[220px] transition-transform duration-300 hover:scale-[1.02]">
            <div className="text-[42px] xs:text-[52px] sm:text-[62px] lg:text-[76px] font-extrabold text-[#F9CE3A] tracking-tight leading-none font-sans">
              800<span className="font-extrabold">+</span>
            </div>
            <p className="text-[15px] sm:text-[19px] lg:text-[21px] font-bold text-white mt-2.5 sm:mt-4 leading-snug font-sans max-w-[240px]">
              Real-World Projects
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

