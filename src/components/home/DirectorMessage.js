import React, { useState } from 'react';
import { Quote, Star, Award, CheckCircle, ChevronLeft, ChevronRight } from 'lucide-react';
import { testimonialsList } from '../../data/testimonials.js';

export default function DirectorMessage() {
  const [activeTestimonial, setActiveTestimonial] = useState(0);

  const corporateReviews = testimonialsList.filter((t) => t.category === 'Corporate' || t.category === 'Alumni');

  const nextReview = () => {
    setActiveTestimonial((prev) => (prev + 1) % corporateReviews.length);
  };

  const prevReview = () => {
    setActiveTestimonial((prev) => (prev - 1 + corporateReviews.length) % corporateReviews.length);
  };

  const current = corporateReviews[activeTestimonial] || testimonialsList[0];

  return (
    <section className="gla-sec-py-10 bg-white border-b border-gray-200" id="director-success-section">
      <div className="gla-container">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto gla-sec-heading">
          <span className="text-xs sm:text-sm font-bold text-[#024b30] uppercase tracking-wider block mb-1.5">
            Celebrating Success @ GLA Online
          </span>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold font-heading text-gray-900 tracking-tight">
            Leadership Vision & Student Success
          </h2>
          <p className="text-sm sm:text-base text-gray-600 mt-2.5 leading-relaxed">
            Discover how the Centre for Distance and Online Education (CDOE) is shaping careers and creating global achievers.
          </p>
        </div>

        {/* 2 Column Layout: Director Profile Card + Corporate Learner Testimonial Slider */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          
          {/* Col 1: Director Profile Card (6 cols) */}
          <div className="lg:col-span-6">
            <div className="bg-[#024b30] text-white rounded-lg overflow-hidden shadow-sm border border-emerald-900 relative">
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-900">
                <img
                  src="/director-female.jpg"
                  alt="Director CDOE GLA Online"
                  className="w-full h-full object-cover object-top hover:scale-102 transition-transform duration-500"
                  loading="lazy"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/20 pointer-events-none" />
                <div className="absolute top-3 left-3 bg-black/70 backdrop-blur-xs text-[#f5b318] text-[11px] font-bold px-2.5 py-1 rounded flex items-center gap-1.5 border border-amber-400/30 shadow-xs">
                  <Award className="w-3.5 h-3.5" />
                  <span>Director&apos;s Message</span>
                </div>
              </div>

              <div className="p-5 sm:p-6 space-y-2.5">
                <div className="flex items-start sm:items-center justify-between gap-2">
                  <div>
                    <h3 className="text-lg sm:text-xl font-bold font-heading text-white">
                      Prof. (Dr.) Manisha Sharma
                    </h3>
                    <p className="text-xs text-emerald-300">
                      Director, Centre for Distance and Online Education (CDOE)
                    </p>
                  </div>
                  <span className="text-[10px] bg-emerald-900 text-emerald-200 px-2 py-0.5 rounded font-bold uppercase shrink-0">
                    GLA University
                  </span>
                </div>

                <p className="text-xs text-emerald-100/90 leading-relaxed pt-2 border-t border-emerald-800">
                  &ldquo;At GLA Online, we believe that geography should never limit human potential. Through our UGC-entitled programs, we bring the rigorous curriculum and faculty of our NAAC A+ campus directly to your screens.&rdquo;
                </p>
              </div>
            </div>
          </div>

          {/* Col 2: Corporate Learner Carousel (6 cols) */}
          <div className="lg:col-span-6 space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs font-bold text-[#024b30] uppercase tracking-wider block">
                  Corporate Learner Spotlight
                </span>
                <h3 className="text-lg sm:text-xl font-bold font-heading text-gray-900">
                  Voices of Transformation
                </h3>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={prevReview}
                  className="p-1.5 rounded-md border border-gray-300 hover:bg-gray-100 text-gray-700 hover:text-[#024b30] transition-colors cursor-pointer"
                  aria-label="Previous review"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={nextReview}
                  className="p-1.5 rounded-md border border-gray-300 hover:bg-gray-100 text-gray-700 hover:text-[#024b30] transition-colors cursor-pointer"
                  aria-label="Next review"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Testimonial Card */}
            <div className="bg-slate-50 rounded-lg p-5 sm:p-6 border border-gray-200 shadow-2xs relative">
              <Quote className="w-10 h-10 text-gray-200 absolute top-5 right-5 opacity-60 pointer-events-none" />

              <div className="flex items-center gap-1 text-[#f5b318] mb-3">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-3.5 h-3.5 fill-current" />
                ))}
              </div>

              <p className="text-xs sm:text-sm text-gray-700 leading-relaxed italic relative z-10 mb-5">
                &ldquo;{current.quote}&rdquo;
              </p>

              <div className="flex items-center gap-3.5 pt-3.5 border-t border-gray-200">
                <img
                  src={current.image}
                  alt={current.name}
                  className="w-12 h-12 rounded-full object-cover border border-[#024b30]"
                  loading="lazy"
                />
                <div>
                  <h4 className="text-sm font-bold text-gray-900 font-heading">
                    {current.name}
                  </h4>
                  <p className="text-xs text-[#024b30] font-semibold">
                    {current.role} • {current.company}
                  </p>
                  <p className="text-[11px] text-gray-500">
                    Program: {current.program}
                  </p>
                </div>
              </div>
            </div>

            {/* Quick trust metrics */}
            <div className="grid grid-cols-3 gap-2 sm:gap-3 text-center">
              <div className="p-2 sm:p-2.5 bg-white rounded-md border border-gray-200 shadow-2xs">
                <div className="text-base sm:text-lg font-black text-[#024b30]">96%</div>
                <div className="text-[10px] text-gray-600 font-medium">Completion Rate</div>
              </div>
              <div className="p-2.5 bg-white rounded-md border border-gray-200 shadow-2xs">
                <div className="text-base sm:text-lg font-black text-[#024b30]">85%</div>
                <div className="text-[10px] text-gray-600 font-medium">Salary Hike Average</div>
              </div>
              <div className="p-2.5 bg-white rounded-md border border-gray-200 shadow-2xs">
                <div className="text-base sm:text-lg font-black text-[#024b30]">4.8/5</div>
                <div className="text-[10px] text-gray-600 font-medium">Learner Satisfaction</div>
              </div>
            </div>

          </div>

        </div>

      </div>
    </section>
  );
}
