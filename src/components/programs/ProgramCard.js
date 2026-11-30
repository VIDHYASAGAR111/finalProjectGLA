import React from 'react';
import { Plus } from 'lucide-react';

export default function ProgramCard({ program, onNavigate, onApply, id }) {
  const isPG = program.level === 'PG';
  const prefix = program.prefix || (isPG ? 'Master of' : 'Bachelor of');
  const coreTitle =
    program.coreTitle ||
    program.title.replace(/^(Master of|Bachelor of)\s*/i, '') ||
    program.title;

  const targetUrl = `/program/${program.slug}`;

  const handleClick = (e) => {
    e.preventDefault();
    if (onNavigate) {
      onNavigate(targetUrl);
    }
  };

  return (
    <a
      href={targetUrl}
      id={id || `program-card-${program.id}`}
      data-testid={`program-card-${program.id}`}
      aria-label={`View details for ${prefix} ${coreTitle}`}
      title={`View details for ${prefix} ${coreTitle}`}
      onClick={handleClick}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          if (onNavigate) onNavigate(targetUrl);
        }
      }}
      tabIndex={0}
      className="group relative block cursor-pointer overflow-hidden rounded-[14px] sm:rounded-[16px] bg-black/20 aspect-[4/3.8] sm:aspect-[4/3.7] shadow-md transition-all duration-300 hover:-translate-y-1.5 hover:shadow-xl focus:outline-hidden focus:ring-2 focus:ring-[#F9CE3A]"
    >
      {/* Background Course Photo */}
      <img
        src={program.image}
        alt={`${prefix} ${coreTitle} - GLA Online`}
        className="w-full h-full object-cover rounded-[14px] sm:rounded-[16px] transition-transform duration-500 group-hover:scale-105"
        loading="lazy"
      />

      {/* Deep Subtle Gradient Overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/45 to-transparent pointer-events-none rounded-[14px] sm:rounded-[16px]" />

      {/* Bottom Caption Overlay matching official GLA Online */}
      <div className="absolute bottom-3.5 sm:bottom-4 left-3.5 sm:left-4 right-3.5 sm:right-4 flex items-end justify-between z-10">
        <div className="flex items-center gap-2.5 sm:gap-3 pr-2">
          {/* Yellow Accent Dash */}
          <div className="w-[3px] h-[34px] sm:h-[38px] bg-[#F9CE3A] rounded-full shrink-0" />

          <div>
            <span className="text-[12px] sm:text-[13px] font-medium text-[#F9CE3A] leading-none block mb-1 font-sans">
              {prefix}
            </span>
            <span className="text-[15px] sm:text-[17px] lg:text-[18px] font-bold text-white leading-tight block font-sans group-hover:text-[#F9CE3A] transition-colors line-clamp-2">
              {coreTitle}
            </span>
          </div>
        </div>

        {/* Plus Action Icon */}
        <div
          className="w-6 h-6 sm:w-7 sm:h-7 rounded-[2px] border border-white/80 bg-black/30 flex items-center justify-center text-white shrink-0 group-hover:bg-[#F9CE3A] group-hover:border-[#F9CE3A] group-hover:text-black group-hover:scale-110 active:scale-95 transition-all duration-200"
          aria-hidden="true"
        >
          <Plus className="w-4 h-4 stroke-[2.2]" />
        </div>
      </div>
    </a>
  );
}
