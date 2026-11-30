import React, { useState } from 'react';
import { programsData } from '../data/programs.js';
import ProgramTabs from '../components/programs/ProgramTabs.js';
import ProgramGrid from '../components/programs/ProgramGrid.js';
import { Search, BookOpen } from 'lucide-react';

export default function ProgramsListingPage({ onNavigate, onOpenApply, initialCategory = 'All Programs' }) {
  const [activeTab, setActiveTab] = useState(() => {
    if (initialCategory === 'Postgraduate Programs' || initialCategory === 'PG') return 'Postgraduate Programs';
    if (initialCategory === 'Undergraduate Programs' || initialCategory === 'UG') return 'Undergraduate Programs';
    return 'All Programs';
  });
  const [searchQuery, setSearchQuery] = useState('');

  React.useEffect(() => {
    if (initialCategory === 'Postgraduate Programs' || initialCategory === 'PG') {
      setActiveTab('Postgraduate Programs');
    } else if (initialCategory === 'Undergraduate Programs' || initialCategory === 'UG') {
      setActiveTab('Undergraduate Programs');
    } else if (initialCategory === 'All Programs') {
      setActiveTab('All Programs');
    }
  }, [initialCategory]);

  const filteredPrograms = programsData.filter((prog) => {
    // Level filter
    const matchesLevel =
      activeTab === 'All Programs' ||
      (activeTab === 'Postgraduate Programs' && prog.level === 'PG') ||
      (activeTab === 'Undergraduate Programs' && prog.level === 'UG');

    // Search filter
    const matchesSearch =
      prog.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      prog.shortName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      prog.specializations.some((s) => s.name.toLowerCase().includes(searchQuery.toLowerCase()));

    return matchesLevel && matchesSearch;
  });

  return (
    <div className="py-12 sm:py-16 bg-white min-h-screen">
      {/* Banner */}
      <div className="bg-gradient-to-r from-[#013320] via-[#024b30] to-[#046c45] text-white py-14 sm:py-20 mb-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <span className="text-xs sm:text-sm font-black text-[#f5b318] uppercase tracking-wider block mb-2">
            UGC-Entitled Degrees
          </span>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold font-heading text-white tracking-tight">
            Explore All Online Degree Programs
          </h1>
          <p className="mt-3 text-sm sm:text-base text-emerald-100 max-w-2xl mx-auto">
            Choose from career-focused postgraduate & undergraduate degrees designed for working professionals and ambitious freshers.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Search Bar */}
        <div className="max-w-xl mx-auto mb-8">
          <div className="relative">
            <Search className="w-5 h-5 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by degree title or specialization (e.g. AI, Finance, Data Science)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-full focus:ring-2 focus:ring-[#024b30] focus:border-transparent outline-none text-xs sm:text-sm shadow-xs"
            />
          </div>
        </div>

        {/* Filter Tabs */}
        <ProgramTabs
          activeTab={activeTab}
          onChange={setActiveTab}
          categories={['All Programs', 'Postgraduate Programs', 'Undergraduate Programs']}
        />

        {/* Programs Grid */}
        <div className="mb-16">
          <ProgramGrid
            programs={filteredPrograms}
            onNavigate={onNavigate}
            onApply={onOpenApply}
          />
        </div>

      </div>
    </div>
  );
}
