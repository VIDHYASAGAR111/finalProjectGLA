import React, { useState, useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight, X, ArrowRight } from 'lucide-react';

const alumniEvents = [
  {
    id: 1,
    title: 'Alumni Engagement at the Workplace | Highspring India',
    image: '/events/highspring_india.webp',
    description:
      'An alumni interaction meeting was conducted with Vishal Singh, an MBA in IT (2025) graduate, who is currently working as an IT Executive at Highspring India, Gurugram.',
    link: '/events',
    alumnus: 'Vishal Singh',
    program: 'MBA in IT (2025)',
    company: 'Highspring India, Gurugram',
    role: 'IT Executive',
  },
  {
    id: 2,
    title: 'Greater Noida Chapter Meet',
    image: '/events/greater_noida_meet.webp',
    description:
      'GLA Online University Alumni Association, proudly hosted its first-ever Alumni Meet at the Greater Noida Campus — a truly historic moment for our online learners’ community. The event turned into a beautiful homecoming, where alumni from diverse industries came together to reconnect with their alma mater, share their journeys, and inspire the next generation of learners.',
    link: '/events',
    alumnus: 'GLA Online Alumni Association',
    program: 'Distance & Online Education (CDOE)',
    company: 'Greater Noida Campus',
    role: 'Alumni Homecoming Meet',
  },
  {
    id: 3,
    title: 'Alumni Engagement at the Workplace | Accenture',
    image: '/events/accenture_engagement.webp',
    description:
      'An alumni interaction session was organized in Gurugram with Shubham Singh, an MBA (July 2024) alumnus, who is currently working as a Software Engineer at Accenture.',
    link: '/events',
    alumnus: 'Shubham Singh',
    program: 'MBA (July 2024)',
    company: 'Accenture',
    role: 'Software Engineer',
  },
  {
    id: 4,
    title: 'Alumni Engagement at the Workplace | Rockwell Automation',
    image: '/events/rockwell_automation.webp',
    description:
      'GLA Online proudly welcomed back its MBA alumnus, Mr. Shubham Agrawal (Rockwell Automation, Noida). During his visit to the university, he engaged in an insightful and meaningful discussion with Dr. Prince Vohra, Vice President – Alumni Affairs, and Dr. S. C. Joshi, Director – GLA Online.',
    link: '/events',
    alumnus: 'Shubham Agrawal',
    program: 'Online MBA Batch',
    company: 'Rockwell Automation, Noida',
    role: 'Senior Executive',
  },
];

export default function GlaEventsSection({ onNavigate }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [showAllGrid, setShowAllGrid] = useState(false);
  const timerRef = useRef(null);

  // Auto-play interval (3.5s per rotation, pauses on hover)
  useEffect(() => {
    if (isPaused || showAllGrid) return;
    timerRef.current = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % alumniEvents.length);
    }, 3800);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isPaused, showAllGrid]);

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % alumniEvents.length);
  };

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev - 1 + alumniEvents.length) % alumniEvents.length);
  };

  // Get active items for 2-column desktop view
  const visibleItems = [
    alumniEvents[currentIndex],
    alumniEvents[(currentIndex + 1) % alumniEvents.length],
  ];

  return (
    <section className="gla_events_section bg-white" id="engage-learn-celebrate-section">
      <div className="w-full max-w-[1260px] mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="gla_events_hed text-center mb-8">
          <h6 className="text-lg sm:text-xl font-normal text-black tracking-normal">
            Engage &bull; Learn &bull; Celebrate
          </h6>
          <h3 className="text-2xl xs:text-3xl sm:text-4xl lg:text-[44px] font-extrabold text-[#436F40] tracking-tight leading-tight mt-1 mb-2">
            Celebrating Success of <br className="hidden sm:inline" />
            GLA Online Alumni
          </h3>
          
          {/* Plus toggle button matching image [+] */}
          <button
            type="button"
            onClick={() => setShowAllGrid((prev) => !prev)}
            className="alimni_btn inline-flex items-center justify-center p-1 border border-gray-400 hover:border-black rounded transition-all duration-300 transform hover:scale-110 cursor-pointer my-3"
            title={showAllGrid ? 'Switch to slider view' : 'View all alumni events'}
            aria-label="Toggle all alumni events"
          >
            <img
              src="/b-pluse-icon.svg"
              alt="pluse-icon"
              className="w-5 h-5"
            />
          </button>
        </div>

        {/* Display Grid or Carousel */}
        {showAllGrid ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-10">
            {alumniEvents.map((event) => (
              <div
                key={event.id}
                className="alumni_Bx cursor-pointer group"
                onClick={() => setSelectedEvent(event)}
              >
                <div className="alumni_events_txt">
                  <figure className="overflow-hidden rounded-2xl sm:rounded-3xl shadow-sm border border-gray-100 bg-gray-50 aspect-[16/11]">
                    <img
                      src={event.image}
                      alt={event.title}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      loading="lazy"
                    />
                  </figure>
                  <h4 className="text-lg font-bold text-gray-900 mt-4 mb-1 group-hover:text-[#024b30] transition-colors">
                    {event.title}
                  </h4>
                  <p className="text-sm text-gray-700 leading-relaxed pr-2">
                    {event.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div
            className="events_section relative"
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
          >
            {/* Desktop 2-Card View (matches screenshot precisely) & Mobile 1-Card View */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-10">
              {/* Card 1 */}
              <div
                className="alumni_Bx cursor-pointer group"
                onClick={() => setSelectedEvent(visibleItems[0])}
              >
                <div className="alumni_events_txt">
                  <figure className="overflow-hidden rounded-2xl sm:rounded-3xl shadow-sm border border-gray-100 bg-gray-50 aspect-[16/11] relative">
                    <img
                      src={visibleItems[0].image}
                      alt={visibleItems[0].title}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors pointer-events-none" />
                  </figure>
                  <p className="text-[15px] text-[#363636] leading-relaxed pt-4 pr-3">
                    {visibleItems[0].description}
                  </p>
                </div>
              </div>

              {/* Card 2 (hidden on mobile, visible on md+) */}
              <div
                className="alumni_Bx cursor-pointer group hidden md:block"
                onClick={() => setSelectedEvent(visibleItems[1])}
              >
                <div className="alumni_events_txt">
                  <figure className="overflow-hidden rounded-2xl sm:rounded-3xl shadow-sm border border-gray-100 bg-gray-50 aspect-[16/11] relative">
                    <img
                      src={visibleItems[1].image}
                      alt={visibleItems[1].title}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors pointer-events-none" />
                  </figure>
                  <p className="text-[15px] text-[#363636] leading-relaxed pt-4 pr-3">
                    {visibleItems[1].description}
                  </p>
                </div>
              </div>
            </div>

            {/* Slider Controls & Pagination */}
            <div className="flex flex-col-reverse sm:flex-row items-center justify-between gap-4 mt-8 pt-2">
              {/* Indicators */}
              <div className="flex items-center gap-2 mx-auto sm:mx-0">
                {alumniEvents.map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setCurrentIndex(idx)}
                    className={`h-2.5 rounded-full transition-all duration-300 cursor-pointer ${
                      currentIndex === idx
                        ? 'w-8 bg-[#436F40]'
                        : 'w-2.5 bg-gray-300 hover:bg-gray-400'
                    }`}
                    aria-label={`Go to slide ${idx + 1}`}
                  />
                ))}
              </div>

              {/* Navigation Arrows */}
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={handlePrev}
                  className="w-10 h-10 rounded-full border border-gray-300 bg-white hover:bg-[#436F40] hover:text-white hover:border-[#436F40] text-gray-700 flex items-center justify-center transition-colors shadow-sm cursor-pointer"
                  aria-label="Previous event"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  className="w-10 h-10 rounded-full border border-gray-300 bg-white hover:bg-[#436F40] hover:text-white hover:border-[#436F40] text-gray-700 flex items-center justify-center transition-colors shadow-sm cursor-pointer"
                  aria-label="Next event"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Interactive Event Detail Modal */}
        {selectedEvent && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-2.5 sm:p-4 animate-in fade-in duration-200">
            <div className="bg-white rounded-2xl max-w-2xl w-full overflow-hidden shadow-2xl relative max-h-[92vh] flex flex-col">
              {/* Modal Header */}
              <div className="relative aspect-video w-full bg-gray-900 shrink-0">
                <img
                  src={selectedEvent.image}
                  alt={selectedEvent.title}
                  className="w-full h-full object-cover"
                />
                <button
                  type="button"
                  onClick={() => setSelectedEvent(null)}
                  className="absolute top-3.5 right-3.5 sm:top-4 sm:right-4 w-9 h-9 bg-black/60 hover:bg-black/80 text-white rounded-full flex items-center justify-center transition-colors cursor-pointer"
                  aria-label="Close modal"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Modal Body */}
              <div className="p-5 sm:p-8 overflow-y-auto">
                <span className="text-xs font-bold uppercase tracking-wider text-[#436F40] bg-[#436F40]/10 px-2.5 py-1 rounded">
                  {selectedEvent.company}
                </span>
                <h3 className="text-lg sm:text-2xl font-bold text-gray-900 mt-2.5 sm:mt-3 mb-2">
                  {selectedEvent.title}
                </h3>
                <div className="grid grid-cols-1 xs:grid-cols-2 gap-3 sm:gap-4 py-3 my-3 border-y border-gray-100 text-sm">
                  <div>
                    <span className="text-gray-500 block text-xs">Featured Alumnus</span>
                    <strong className="text-gray-900">{selectedEvent.alumnus}</strong>
                  </div>
                  <div>
                    <span className="text-gray-500 block text-xs">Program</span>
                    <strong className="text-gray-900">{selectedEvent.program}</strong>
                  </div>
                </div>
                <p className="text-gray-700 leading-relaxed text-xs sm:text-base mt-2 sm:mt-3">
                  {selectedEvent.description}
                </p>

                <div className="mt-5 sm:mt-6 flex justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedEvent(null);
                      if (onNavigate) onNavigate('/events');
                    }}
                    className="w-full sm:w-auto justify-center inline-flex items-center gap-2 px-5 py-2.5 bg-[#436F40] hover:bg-[#345932] text-white font-medium rounded-lg text-sm transition-colors cursor-pointer"
                  >
                    <span>Explore All University Events</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

      </div>
    </section>
  );
}
