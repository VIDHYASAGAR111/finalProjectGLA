import React, { useState, useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight, X, ExternalLink } from 'lucide-react';

export const authenticMastersData = [
  {
    id: 'yuga_sharma',
    name: 'Ms. Yuga Sharma',
    designation: 'Assistant Professor, GLA Online University, Mathura',
    topic: 'Master the Art of HR Interviews with STAR & Pitch Power',
    image: '/masters/yuga_sharma.webp',
    videoUrl: 'https://vimeo.com/1104079762/86b15bb983',
    embedUrl: 'https://player.vimeo.com/video/1104079762?autoplay=1',
  },
  {
    id: 'vineet_mangal',
    name: 'Dr. Vineet Mangal',
    designation: 'HR Advisor & Leadership Consultant Beewise Consultancy Gurugram',
    topic: 'Skills & Strategy',
    image: '/masters/vineet_mangal.webp',
    videoUrl: 'https://vimeo.com/1141580032/1562c2ff3d',
    embedUrl: 'https://player.vimeo.com/video/1141580032?autoplay=1',
  },
  {
    id: 'ashima_singla',
    name: 'Ms. Ashima Singla',
    designation: 'Personality Development Coach',
    topic: 'Mastering the Language of Influence, Part 1',
    image: '/masters/ashima_singla.webp',
    videoUrl: 'https://vimeo.com/1093611980/0e2179f140',
    embedUrl: 'https://player.vimeo.com/video/1093611980?autoplay=1',
  },
  {
    id: 'alok_sethi',
    name: 'CA Alok Sethi',
    designation: 'Chartered Accountant (CA) & Company Secretarty (CS)',
    topic: 'A Guide for Aspiring Managers',
    image: '/masters/alok_sethi.webp',
    videoUrl: 'https://youtu.be/tYd9eJ9EXVE?si=FFC0vkoy0MdsTUka',
    embedUrl: 'https://www.youtube-nocookie.com/embed/tYd9eJ9EXVE?autoplay=1',
  },
  {
    id: 'brenda_mariza',
    name: 'Ms. Brenda R. Mariza',
    designation: 'Credit Controller-Netone Cellular Pvt Ltd, Zimbabwe',
    topic: 'Crisis Management, Conflict of Interest, and Ethical Decision Making',
    image: '/masters/brenda_mariza.webp',
    videoUrl: 'https://vimeo.com/1073159352/15b18f3e47',
    embedUrl: 'https://player.vimeo.com/video/1073159352?autoplay=1',
  },
  {
    id: 'godwin_adeniyi',
    name: 'Mr. Godwin A. Adeniyi',
    designation: 'Channel Sales Manager, Seed Co Nigeria',
    topic: 'Transformative Leadership a Talent Retention Technique of 2025',
    image: '/masters/godwin_adeniyi.webp',
    videoUrl: 'https://vimeo.com/1073159952/671c5a3a6a',
    embedUrl: 'https://player.vimeo.com/video/1073159952?autoplay=1',
  },
];

export function MeetTheMasters({ onNavigate }) {
  const [startIndex, setStartIndex] = useState(0);
  const [activeVideoMaster, setActiveVideoMaster] = useState(null);
  const [isAllMastersModalOpen, setIsAllMastersModalOpen] = useState(false);

  const totalMasters = authenticMastersData.length;

  const handleNext = () => {
    setStartIndex((prev) => (prev + 1) % totalMasters);
  };

  const handlePrev = () => {
    setStartIndex((prev) => (prev - 1 + totalMasters) % totalMasters);
  };

  // Get 3 items circular starting from startIndex
  const visibleMasters = [
    authenticMastersData[startIndex % totalMasters],
    authenticMastersData[(startIndex + 1) % totalMasters],
    authenticMastersData[(startIndex + 2) % totalMasters],
  ];

  return (
    <section className="meet_master" id="meet-masters-section">
      <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="meetMastersWrapper">
          {/* Left Column */}
          <div className="meetMastersLeft">
            <h2>
              <span>
                Meet The<br />Masters
              </span>
              <button
                type="button"
                onClick={() => setIsAllMastersModalOpen(true)}
                className="alimni_btn"
                title="View All Masters"
                aria-label="View All Masters"
              >
                <img src="/siteassets/images/b-pluse-icon.svg" alt="pluse-icon" loading="lazy" decoding="async" />
              </button>
            </h2>

            <p>
              Learn from distinguished academicians and seasoned professionals at GLA Online. Our Masters combine academic rigor with practical expertise to deliver industry-relevant, future-ready education.
            </p>

            <figure>
              <img
                src="/siteassets/images/profile-frame.webp"
                className="img-fluid image"
                alt="GLA Online Masters profiles"
                loading="lazy"
              />
            </figure>

            <div className="master_arrow">
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Previous Masters"
                className="master-prev"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                aria-label="Next Masters"
                className="master-next"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Right Column: 3 Cards slider matching Screenshot */}
          <div className="meetMastersRight">
            <div className="master_grid_slider">
              {visibleMasters.map((item, idx) => (
                <div
                  key={item.id}
                  className={`master_item group cursor-pointer ${
                    idx === 2 ? 'hidden lg:block' : idx === 1 ? 'hidden sm:block' : 'block'
                  }`}
                  onClick={() => setActiveVideoMaster(item)}
                >
                  <img src={item.image} alt={item.name} className="img-fluid" loading="lazy" />
                  <figcaption>
                    <h5>{item.topic}</h5>
                    <p className="master_name">{item.name}</p>
                    <p className="master_desig">{item.designation}</p>
                  </figcaption>
                  <div className="video_icon">
                    <button
                      type="button"
                      aria-label={`Watch masterclass by ${item.name}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveVideoMaster(item);
                      }}
                      className="focus:outline-none"
                    >
                      <img
                        src="/faculty/faculty-video-icon.svg"
                        alt="faculty-video-icon"
                        className="img-fluid"
                        loading="lazy"
                        decoding="async"
                      />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Video Modal */}
      {activeVideoMaster && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-2.5 sm:p-4 overflow-y-auto"
          onClick={() => setActiveVideoMaster(null)}
        >
          <div
            className="relative bg-white rounded-2xl overflow-hidden max-w-3xl w-full shadow-2xl animate-in fade-in zoom-in-95 duration-200 max-h-[92vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-4 sm:px-5 py-3 sm:py-4 border-b border-gray-100 shrink-0">
              <div className="pr-3 sm:pr-4">
                <h4 className="font-bold text-gray-900 text-sm sm:text-lg leading-snug">
                  {activeVideoMaster.topic}
                </h4>
                <p className="text-[11px] sm:text-xs text-gray-600 mt-0.5 sm:mt-1 font-medium">
                  {activeVideoMaster.name} — <span className="text-gray-500 italic">{activeVideoMaster.designation}</span>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveVideoMaster(null)}
                className="p-1.5 rounded-full hover:bg-gray-100 text-gray-500 hover:text-gray-900 transition-colors cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="bg-black aspect-video flex items-center justify-center relative shrink-0">
              <iframe
                src={activeVideoMaster.embedUrl}
                title={activeVideoMaster.topic}
                className="w-full h-full border-0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
              />
            </div>
            <div className="p-3 bg-gray-50 flex items-center justify-between text-[11px] sm:text-xs text-gray-500 shrink-0">
              <span>GLA Online Executive Masterclass</span>
              <a
                href={activeVideoMaster.videoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[#436F40] font-semibold hover:underline"
              >
                <span>Watch on original source</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      )}

      {/* All Masters Modal */}
      {isAllMastersModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-2.5 sm:p-4 overflow-y-auto"
          onClick={() => setIsAllMastersModalOpen(false)}
        >
          <div
            className="relative bg-white rounded-2xl overflow-hidden max-w-5xl w-full shadow-2xl p-4 sm:p-8 my-4 sm:my-8 max-h-[92vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4 sm:pb-6 border-b border-gray-100 mb-4 sm:mb-6">
              <div>
                <h3 className="text-xl sm:text-3xl font-extrabold text-[#436F40]">
                  Meet The Masters
                </h3>
                <p className="text-xs sm:text-sm text-gray-600 mt-1">
                  Explore all executive masterclasses conducted by distinguished industry leaders and academicians.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsAllMastersModalOpen(false)}
                className="p-2 rounded-full hover:bg-gray-100 text-gray-500 hover:text-gray-900 transition-colors cursor-pointer"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
              {authenticMastersData.map((item) => (
                <div
                  key={item.id}
                  className="master_item group cursor-pointer"
                  onClick={() => {
                    setIsAllMastersModalOpen(false);
                    setActiveVideoMaster(item);
                  }}
                >
                  <img src={item.image} alt={item.name} className="img-fluid" loading="lazy" />
                  <figcaption>
                    <h5>{item.topic}</h5>
                    <p className="master_name">{item.name}</p>
                    <p className="master_desig">{item.designation}</p>
                  </figcaption>
                  <div className="video_icon">
                    <button
                      type="button"
                      aria-label={`Watch masterclass by ${item.name}`}
                      className="focus:outline-none"
                    >
                      <img
                        src="/faculty/faculty-video-icon.svg"
                        alt="faculty-video-icon"
                        className="img-fluid"
                      />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export function OurPresence({ onNavigate }) {
  const [shouldLoadVideo, setShouldLoadVideo] = useState(false);
  const videoWrapRef = React.useRef(null);

  useEffect(() => {
    const el = videoWrapRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setShouldLoadVideo(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setShouldLoadVideo(true);
          observer.disconnect();
        }
      },
      { rootMargin: '300px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <>
      {/* Authentic Our Presence Section */}
      <section className="our_presence" id="our-presence-section">
        <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="our_presence_Bx">
            {/* Col 1: Left Text on Orange */}
            <div className="sec_hed -mx-4 sm:-mx-6 lg:-mx-8 min-[1025px]:mx-0 py-8 sm:py-12 min-[1025px]:py-20">
              <h6>Our Presence</h6>
              <h2>
                GLA Online is on a Mission to Empower <span>GLAdiators Across The Nation!</span>
              </h2>
            </div>

            {/* Col 2: Student in orange pointing towards map */}
            <div className="presence_img -mx-4 sm:-mx-6 lg:-mx-8 min-[1025px]:mx-0">
              <figure>
                <img
                  src="/presence/man.webp"
                  className="img-fluid image"
                  alt="GLA Online Student pointing towards India map"
                  loading="lazy"
                  decoding="async"
                />
              </figure>
            </div>

            {/* Col 3: India Map animated video (lazy-loaded near viewport) */}
            <div className="presence_map" id="presence_map" ref={videoWrapRef}>
              <figure>
                <video
                  width="100%"
                  height="100%"
                  autoPlay={shouldLoadVideo}
                  muted
                  loop
                  playsInline
                  preload="none"
                  aria-label="Map showing GLA Online presence across India"
                >
                  {shouldLoadVideo && <source src="/presence/indian-map03.mp4" type="video/mp4" />}
                </video>
              </figure>
            </div>
          </div>
        </div>
      </section>

      {/* Authentic LET'S GET SOCIAL Section */}
      <section className="gla-social-sec" id="gla-social-section">
        <div className="w-full max-w-[1300px] mx-auto px-4 sm:px-6 lg:px-8">
          <h3>LET’S GET SOCIAL</h3>
          <div className="gla-social_container">
            <div className="gla-social_banner">
              <div className="gla-social_grid">
                <figure>
                  <img
                    src="/social/social_01.webp"
                    alt="GLA Online - Recognized. Respected. Trusted by the World"
                    loading="lazy"
                  />
                </figure>
                <figure>
                  <img
                    src="/social/social_02.webp"
                    alt="GLA Online - A Legacy Trusted by 20,000+"
                    loading="lazy"
                  />
                </figure>
                <figure>
                  <img
                    src="/social/social_03.webp"
                    alt="GLA Online - Founder's Dream in 1998"
                    loading="lazy"
                  />
                </figure>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}


export default MeetTheMasters;
