import React from 'react';
import { Plus } from 'lucide-react';

export default function ProgramSection({ onNavigate, onApply }) {
  const handleNav = (path) => {
    if (onNavigate) {
      onNavigate(path);
    }
  };

  return (
    <section
      className="w-full bg-[#186534] py-14 sm:py-18 lg:py-20 text-white"
      id="homepage-programs-section"
    >
      <div className="w-full max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Responsive 4-Column Grid Structure */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 items-stretch">
          
          {/* ================= TOP ROW: Title Block (spans 2 cols on lg) ================= */}
          <div className="sm:col-span-2 lg:col-span-2 flex flex-col justify-between p-2 sm:p-4 pr-2 sm:pr-8 mb-2 sm:mb-0">
            <div>
              <span className="text-[12px] sm:text-[14px] font-bold text-[#F9CE3A] uppercase tracking-wider block mb-1.5 sm:mb-2 font-sans">
                PROGRAMS
              </span>
              <h2 className="text-[28px] xs:text-[34px] sm:text-[42px] lg:text-[46px] font-extrabold text-white leading-[1.08] tracking-[-1.2px] font-sans">
                There&rsquo;s a Path for Everyone,{' '}
                <span className="text-[#F9CE3A]">Explore Yours</span>
              </h2>
            </div>

            {/* Square plus icon and subtle horizontal line */}
            <div className="flex items-center mt-6 sm:mt-8 pt-2">
              <button
                type="button"
                id="homepage-programs-explore-plus-btn"
                onClick={() => handleNav('/programs')}
                aria-label="Explore all degree programs"
                title="Explore all degree programs"
                className="w-7 h-7 rounded-[3px] border border-white/60 bg-white/10 flex items-center justify-center text-white hover:bg-[#F9CE3A] hover:border-[#F9CE3A] hover:text-black active:scale-90 transition-all duration-200 cursor-pointer shrink-0 shadow-xs"
              >
                <Plus className="w-4 h-4 stroke-[2.2] transition-transform duration-200" />
              </button>
              <div className="h-[1px] bg-white/20 flex-1 ml-4" />
            </div>
          </div>

          {/* ================= TOP ROW: Master of Business Administration (MBA) ================= */}
          <div
            id="homepage-program-card-mba"
            role="button"
            tabIndex={0}
            aria-label="Explore Online MBA - Master of Business Administration"
            onClick={() => handleNav('/programs/online-mba')}
            onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && handleNav('/programs/online-mba')}
            className="group relative cursor-pointer overflow-hidden rounded-[12px] bg-black/20 aspect-square shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg focus:outline-hidden focus:ring-2 focus:ring-[#F9CE3A]"
          >
            <img
              src="/courses/mba.webp"
              alt="Online MBA - Master of Business Administration"
              className="w-full h-full object-cover rounded-[12px] transition-transform duration-500 group-hover:scale-105"
              width={400}
              height={400}
              decoding="async"
              loading="lazy"
            />
            {/* Bottom Gradient Overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/40 to-transparent pointer-events-none rounded-[12px]" />

            {/* Caption */}
            <div className="absolute bottom-3.5 left-3.5 right-3.5 flex items-end justify-between z-10">
              <div className="flex items-center gap-2.5">
                <div className="w-[3px] h-[34px] bg-[#F9CE3A] rounded-full shrink-0" />
                <div>
                  <span className="text-[12px] sm:text-[13px] font-medium text-[#F9CE3A] leading-none block mb-0.5 font-sans">
                    Master of
                  </span>
                  <span className="text-[15px] sm:text-[16px] lg:text-[17px] font-bold text-white leading-tight block font-sans group-hover:text-[#F9CE3A] transition-colors">
                    Business Administration
                  </span>
                </div>
              </div>

              <button
                type="button"
                id="homepage-program-mba-plus-btn"
                aria-label="View Master of Business Administration details"
                title="View Master of Business Administration details"
                onClick={(e) => {
                  e.stopPropagation();
                  handleNav('/programs/online-mba');
                }}
                className="w-6 h-6 rounded-[2px] border border-white/70 bg-black/30 flex items-center justify-center text-white shrink-0 group-hover:bg-[#F9CE3A] group-hover:border-[#F9CE3A] group-hover:text-black group-hover:scale-110 active:scale-95 transition-all duration-200 cursor-pointer"
              >
                <Plus className="w-4 h-4 stroke-[2.2]" />
              </button>
            </div>
          </div>

          {/* ================= TOP ROW: Master of Computer Applications (MCA) ================= */}
          <div
            id="homepage-program-card-mca"
            role="button"
            tabIndex={0}
            aria-label="Explore Online MCA - Master of Computer Applications"
            onClick={() => handleNav('/programs/online-mca')}
            onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && handleNav('/programs/online-mca')}
            className="group relative cursor-pointer overflow-hidden rounded-[12px] bg-black/20 aspect-square shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg focus:outline-hidden focus:ring-2 focus:ring-[#F9CE3A]"
          >
            <img
              src="/courses/mca.webp"
              alt="Online MCA - Master of Computer Applications"
              className="w-full h-full object-cover rounded-[12px] transition-transform duration-500 group-hover:scale-105"
              width={400}
              height={400}
              decoding="async"
              loading="lazy"
            />
            {/* Bottom Gradient Overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/40 to-transparent pointer-events-none rounded-[12px]" />

            {/* Caption */}
            <div className="absolute bottom-3.5 left-3.5 right-3.5 flex items-end justify-between z-10">
              <div className="flex items-center gap-2.5">
                <div className="w-[3px] h-[34px] bg-[#F9CE3A] rounded-full shrink-0" />
                <div>
                  <span className="text-[12px] sm:text-[13px] font-medium text-[#F9CE3A] leading-none block mb-0.5 font-sans">
                    Master of
                  </span>
                  <span className="text-[15px] sm:text-[16px] lg:text-[17px] font-bold text-white leading-tight block font-sans group-hover:text-[#F9CE3A] transition-colors">
                    Computer Applications
                  </span>
                </div>
              </div>

              <button
                type="button"
                id="homepage-program-mca-plus-btn"
                aria-label="View Master of Computer Applications details"
                title="View Master of Computer Applications details"
                onClick={(e) => {
                  e.stopPropagation();
                  handleNav('/programs/online-mca');
                }}
                className="w-6 h-6 rounded-[2px] border border-white/70 bg-black/30 flex items-center justify-center text-white shrink-0 group-hover:bg-[#F9CE3A] group-hover:border-[#F9CE3A] group-hover:text-black group-hover:scale-110 active:scale-95 transition-all duration-200 cursor-pointer"
              >
                <Plus className="w-4 h-4 stroke-[2.2]" />
              </button>
            </div>
          </div>

          {/* ================= BOTTOM ROW: PG / UG Selector Block (Col 1 on lg) ================= */}
          <div className="flex flex-col justify-between p-2 sm:p-4 pr-4 sm:pr-6">
            <div className="space-y-4">
              {/* Postgraduate Programs */}
              <div
                id="homepage-programs-postgraduate-row"
                role="button"
                tabIndex={0}
                aria-label="Explore all Postgraduate Programs"
                onClick={() => handleNav('/programs?category=pg')}
                onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && handleNav('/programs?category=pg')}
                className="group flex items-center justify-between cursor-pointer border-b border-white/20 pb-4 select-none hover:border-[#F9CE3A]/40 transition-colors focus:outline-hidden focus:ring-1 focus:ring-[#F9CE3A] rounded-xs"
              >
                <div>
                  <h4 className="text-[20px] sm:text-[22px] font-bold text-[#F9CE3A] leading-snug group-hover:translate-x-0.5 transition-transform font-sans">
                    Postgraduate
                  </h4>
                  <span className="text-[15px] sm:text-[16px] text-white/90 italic font-light font-sans group-hover:text-[#F9CE3A]/90 transition-colors">
                    Programs
                  </span>
                </div>
                <button
                  type="button"
                  id="homepage-programs-postgraduate-plus-btn"
                  aria-label="View Postgraduate Programs"
                  title="View Postgraduate Programs"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleNav('/programs?category=pg');
                  }}
                  className="w-6 h-6 rounded-[2px] border border-white/70 bg-white/5 flex items-center justify-center text-white shrink-0 group-hover:bg-[#F9CE3A] group-hover:border-[#F9CE3A] group-hover:text-black group-hover:scale-110 active:scale-95 transition-all duration-200 cursor-pointer"
                >
                  <Plus className="w-4 h-4 stroke-[2.2]" />
                </button>
              </div>

              {/* Undergraduate Programs */}
              <div
                id="homepage-programs-undergraduate-row"
                role="button"
                tabIndex={0}
                aria-label="Explore all Undergraduate Programs"
                onClick={() => handleNav('/programs?category=ug')}
                onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && handleNav('/programs?category=ug')}
                className="group flex items-center justify-between cursor-pointer pt-1 select-none hover:border-[#F9CE3A]/40 transition-colors focus:outline-hidden focus:ring-1 focus:ring-[#F9CE3A] rounded-xs"
              >
                <div>
                  <h4 className="text-[20px] sm:text-[22px] font-bold text-[#F9CE3A] leading-snug group-hover:translate-x-0.5 transition-transform font-sans">
                    Undergraduate
                  </h4>
                  <span className="text-[15px] sm:text-[16px] text-white/90 italic font-light font-sans group-hover:text-[#F9CE3A]/90 transition-colors">
                    Programs
                  </span>
                </div>
                <button
                  type="button"
                  id="homepage-programs-undergraduate-plus-btn"
                  aria-label="View Undergraduate Programs"
                  title="View Undergraduate Programs"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleNav('/programs?category=ug');
                  }}
                  className="w-6 h-6 rounded-[2px] border border-white/70 bg-white/5 flex items-center justify-center text-white shrink-0 group-hover:bg-[#F9CE3A] group-hover:border-[#F9CE3A] group-hover:text-black group-hover:scale-110 active:scale-95 transition-all duration-200 cursor-pointer"
                >
                  <Plus className="w-4 h-4 stroke-[2.2]" />
                </button>
              </div>
            </div>

            {/* Solid Golden-Yellow Accent Bar at the bottom */}
            <div className="w-full h-1 bg-[#F9CE3A] rounded-full mt-6" />
          </div>

          {/* ================= BOTTOM ROW: Bachelor of Business Administration (BBA) ================= */}
          <div
            id="homepage-program-card-bba"
            role="button"
            tabIndex={0}
            aria-label="Explore Online BBA - Bachelor of Business Administration"
            onClick={() => handleNav('/programs/online-bba')}
            onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && handleNav('/programs/online-bba')}
            className="group relative cursor-pointer overflow-hidden rounded-[12px] bg-black/20 aspect-square shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg focus:outline-hidden focus:ring-2 focus:ring-[#F9CE3A]"
          >
            <img
              src="/courses/bba.webp"
              alt="Online BBA - Bachelor of Business Administration"
              className="w-full h-full object-cover rounded-[12px] transition-transform duration-500 group-hover:scale-105"
              width={400}
              height={400}
              decoding="async"
              loading="lazy"
            />
            {/* Bottom Gradient Overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/40 to-transparent pointer-events-none rounded-[12px]" />

            {/* Caption */}
            <div className="absolute bottom-3.5 left-3.5 right-3.5 flex items-end justify-between z-10">
              <div className="flex items-center gap-2.5">
                <div className="w-[3px] h-[34px] bg-[#F9CE3A] rounded-full shrink-0" />
                <div>
                  <span className="text-[12px] sm:text-[13px] font-medium text-[#F9CE3A] leading-none block mb-0.5 font-sans">
                    Bachelor of
                  </span>
                  <span className="text-[15px] sm:text-[16px] lg:text-[17px] font-bold text-white leading-tight block font-sans group-hover:text-[#F9CE3A] transition-colors">
                    Business Administration
                  </span>
                </div>
              </div>

              <button
                type="button"
                id="homepage-program-bba-plus-btn"
                aria-label="View Bachelor of Business Administration details"
                title="View Bachelor of Business Administration details"
                onClick={(e) => {
                  e.stopPropagation();
                  handleNav('/programs/online-bba');
                }}
                className="w-6 h-6 rounded-[2px] border border-white/70 bg-black/30 flex items-center justify-center text-white shrink-0 group-hover:bg-[#F9CE3A] group-hover:border-[#F9CE3A] group-hover:text-black group-hover:scale-110 active:scale-95 transition-all duration-200 cursor-pointer"
              >
                <Plus className="w-4 h-4 stroke-[2.2]" />
              </button>
            </div>
          </div>

          {/* ================= BOTTOM ROW: Bachelor of Computer Applications (BCA) ================= */}
          <div
            id="homepage-program-card-bca"
            role="button"
            tabIndex={0}
            aria-label="Explore Online BCA - Bachelor of Computer Applications"
            onClick={() => handleNav('/programs/online-bca')}
            onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && handleNav('/programs/online-bca')}
            className="group relative cursor-pointer overflow-hidden rounded-[12px] bg-black/20 aspect-square shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg focus:outline-hidden focus:ring-2 focus:ring-[#F9CE3A]"
          >
            <img
              src="/courses/bca.webp"
              alt="Online BCA - Bachelor of Computer Applications"
              className="w-full h-full object-cover rounded-[12px] transition-transform duration-500 group-hover:scale-105"
              width={400}
              height={400}
              decoding="async"
              loading="lazy"
            />
            {/* Bottom Gradient Overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/40 to-transparent pointer-events-none rounded-[12px]" />

            {/* Caption */}
            <div className="absolute bottom-3.5 left-3.5 right-3.5 flex items-end justify-between z-10">
              <div className="flex items-center gap-2.5">
                <div className="w-[3px] h-[34px] bg-[#F9CE3A] rounded-full shrink-0" />
                <div>
                  <span className="text-[12px] sm:text-[13px] font-medium text-[#F9CE3A] leading-none block mb-0.5 font-sans">
                    Bachelor of
                  </span>
                  <span className="text-[15px] sm:text-[16px] lg:text-[17px] font-bold text-white leading-tight block font-sans group-hover:text-[#F9CE3A] transition-colors">
                    Computer Applications
                  </span>
                </div>
              </div>

              <button
                type="button"
                id="homepage-program-bca-plus-btn"
                aria-label="View Bachelor of Computer Applications details"
                title="View Bachelor of Computer Applications details"
                onClick={(e) => {
                  e.stopPropagation();
                  handleNav('/programs/online-bca');
                }}
                className="w-6 h-6 rounded-[2px] border border-white/70 bg-black/30 flex items-center justify-center text-white shrink-0 group-hover:bg-[#F9CE3A] group-hover:border-[#F9CE3A] group-hover:text-black group-hover:scale-110 active:scale-95 transition-all duration-200 cursor-pointer"
              >
                <Plus className="w-4 h-4 stroke-[2.2]" />
              </button>
            </div>
          </div>

          {/* ================= BOTTOM ROW: Bachelor of Commerce (Hons.) ================= */}
          <div
            id="homepage-program-card-bcom"
            role="button"
            tabIndex={0}
            aria-label="Explore Online B.Com - Bachelor of Commerce (Hons.)"
            onClick={() => handleNav('/programs/online-bcom-hons')}
            onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && handleNav('/programs/online-bcom-hons')}
            className="group relative cursor-pointer overflow-hidden rounded-[12px] bg-black/20 aspect-square shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg focus:outline-hidden focus:ring-2 focus:ring-[#F9CE3A]"
          >
            <img
              src="/courses/bcom.webp"
              alt="Online B.Com - Bachelor of Commerce (Hons.)"
              className="w-full h-full object-cover rounded-[12px] transition-transform duration-500 group-hover:scale-105"
              width={400}
              height={400}
              decoding="async"
              loading="lazy"
            />
            {/* Bottom Gradient Overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/40 to-transparent pointer-events-none rounded-[12px]" />

            {/* Caption */}
            <div className="absolute bottom-3.5 left-3.5 right-3.5 flex items-end justify-between z-10">
              <div className="flex items-center gap-2.5">
                <div className="w-[3px] h-[34px] bg-[#F9CE3A] rounded-full shrink-0" />
                <div>
                  <span className="text-[12px] sm:text-[13px] font-medium text-[#F9CE3A] leading-none block mb-0.5 font-sans">
                    Bachelor of
                  </span>
                  <span className="text-[15px] sm:text-[16px] lg:text-[17px] font-bold text-white leading-tight block font-sans group-hover:text-[#F9CE3A] transition-colors">
                    Commerce (Hons.)
                  </span>
                </div>
              </div>

              <button
                type="button"
                id="homepage-program-bcom-plus-btn"
                aria-label="View Bachelor of Commerce (Hons.) details"
                title="View Bachelor of Commerce (Hons.) details"
                onClick={(e) => {
                  e.stopPropagation();
                  handleNav('/programs/online-bcom-hons');
                }}
                className="w-6 h-6 rounded-[2px] border border-white/70 bg-black/30 flex items-center justify-center text-white shrink-0 group-hover:bg-[#F9CE3A] group-hover:border-[#F9CE3A] group-hover:text-black group-hover:scale-110 active:scale-95 transition-all duration-200 cursor-pointer"
              >
                <Plus className="w-4 h-4 stroke-[2.2]" />
              </button>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}

