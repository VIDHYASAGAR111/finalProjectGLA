import React, { useState } from 'react';
import { facultyList } from '../data/faculty.js';
import { Search, X } from 'lucide-react';

export default function FacultyPage() {
  const [search, setSearch] = useState('');
  const [selectedDept, setSelectedDept] = useState('All');
  const [activeVideoFaculty, setActiveVideoFaculty] = useState(null);

  const departments = [
    'All',
    'Management & Marketing',
    'Finance & Accounting',
    'Computer Science & IT',
    'Mathematics & Statistics',
  ];

  const filteredFaculty = facultyList.filter((f) => {
    const matchesDept =
      selectedDept === 'All' ||
      (selectedDept === 'Management & Marketing' &&
        (f.department.includes('Management') || f.department.includes('Marketing') || f.department.includes('Business Law'))) ||
      (selectedDept === 'Finance & Accounting' &&
        (f.department.includes('Finance') || f.department.includes('Accounting') || f.department.includes('Tax'))) ||
      (selectedDept === 'Computer Science & IT' &&
        (f.department.includes('Computer Science') || f.department.includes('Information Technology'))) ||
      (selectedDept === 'Mathematics & Statistics' &&
        (f.department.includes('Mathematics') || f.department.includes('Statistics')));

    const matchesSearch =
      f.name.toLowerCase().includes(search.toLowerCase()) ||
      f.department.toLowerCase().includes(search.toLowerCase()) ||
      (f.specialization && f.specialization.toLowerCase().includes(search.toLowerCase()));

    return matchesDept && matchesSearch;
  });

  return (
    <div className="bg-white min-h-screen">
      {/* Top Green Banner */}
      <div className="relative bg-[#024b30] text-white py-16 sm:py-24 overflow-hidden">
        <picture className="absolute inset-0 w-full h-full pointer-events-none">
          <img
            src="/faculty/banner.webp"
            alt="Meet Our Faculty"
            className="w-full h-full object-cover opacity-30 mix-blend-overlay"
          />
        </picture>
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold text-white tracking-tight">
            Meet Our Faculty
          </h1>
        </div>
      </div>

      {/* Subhead blockquote text */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-10 sm:pt-14 pb-8 sm:pb-12 text-center">
        <blockquote className="text-xl sm:text-2xl md:text-[1.65rem] text-[#111827] font-normal leading-relaxed tracking-tight">
          GLA Online Education is an initiative by GLA Online University Mathura, built on a strong foundation of academic excellence since 1991.
        </blockquote>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        {/* Search & Filters */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 mb-12">
          <div className="flex flex-wrap items-center gap-2">
            {departments.map((dept) => (
              <button
                key={dept}
                onClick={() => setSelectedDept(dept)}
                className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  selectedDept === dept
                    ? 'bg-[#436F40] text-white shadow-sm'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {dept}
              </button>
            ))}
          </div>

          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search faculty by name..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 text-xs sm:text-sm border border-gray-300 rounded-full focus:ring-2 focus:ring-[#436F40] outline-none"
            />
          </div>
        </div>

        {/* Faculty 4-Column Grid matching Screenshot 1, 2, and 3 */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-6 gap-y-10 sm:gap-x-7 sm:gap-y-12">
          {filteredFaculty.map((f) => (
            <div key={f.id} className="faculty_item group flex flex-col">
              <div
                onClick={() => f.hasVideo && setActiveVideoFaculty(f)}
                className={`relative rounded-2xl overflow-hidden bg-[#eef2ef] aspect-[3.7/4.6] shadow-2xs transition-all duration-300 ${
                  f.hasVideo ? 'cursor-pointer hover:shadow-lg' : ''
                }`}
              >
                <img
                  src={f.image}
                  alt={f.name}
                  className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                  loading="lazy"
                />
                {f.hasVideo && (
                  <button
                    type="button"
                    aria-label={`Play video for ${f.name}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      setActiveVideoFaculty(f);
                    }}
                    className="absolute bottom-3.5 left-3.5 z-10 w-11 h-11 sm:w-12 sm:h-12 cursor-pointer transition-transform duration-200 hover:scale-110 active:scale-95 drop-shadow-md rounded-full focus:outline-none"
                  >
                    <img
                      src="/faculty/faculty-video-icon.svg"
                      alt="faculty-video-icon"
                      className="w-full h-full block"
                    />
                  </button>
                )}
              </div>
              <div className="mt-3.5 px-0.5">
                <h6 className="font-bold text-[#111827] text-base sm:text-lg tracking-tight leading-snug">
                  {f.name}
                </h6>
                <p className="text-xs sm:text-sm text-[#4b5563] mt-1 font-normal leading-relaxed">
                  {f.department}
                </p>
              </div>
            </div>
          ))}
        </div>

        {filteredFaculty.length === 0 && (
          <div className="text-center py-16">
            <p className="text-base text-gray-500">No faculty members found matching your search.</p>
          </div>
        )}
      </div>

      {/* Video Modal */}
      {activeVideoFaculty && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setActiveVideoFaculty(null)}
        >
          <div
            className="relative bg-white rounded-2xl overflow-hidden max-w-3xl w-full shadow-2xl animate-in fade-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
              <div>
                <h4 className="font-bold text-gray-900 text-base sm:text-lg">
                  {activeVideoFaculty.name}
                </h4>
                <p className="text-xs text-gray-500 mt-0.5">{activeVideoFaculty.department}</p>
              </div>
              <button
                type="button"
                onClick={() => setActiveVideoFaculty(null)}
                className="p-1.5 rounded-full hover:bg-gray-100 text-gray-500 hover:text-gray-900 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="bg-black aspect-video flex items-center justify-center">
              <video
                autoPlay
                controls
                className="w-full h-full object-contain"
                src={activeVideoFaculty.video}
              >
                Your browser does not support HTML video playback.
              </video>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
