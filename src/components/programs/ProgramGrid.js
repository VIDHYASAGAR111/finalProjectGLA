import React from 'react';
import ProgramCard from './ProgramCard.js';

export default function ProgramGrid({ programs = [], onNavigate, onApply }) {
  if (!programs.length) {
    return (
      <div className="text-center py-16 text-gray-500 bg-gray-50 rounded-2xl border border-dashed border-gray-300">
        <p className="text-base font-semibold text-gray-700">No programs match your search criteria.</p>
        <p className="text-xs text-gray-500 mt-1">Try searching for &quot;MBA&quot;, &quot;MCA&quot;, &quot;BBA&quot;, &quot;BCA&quot;, or &quot;B.Com&quot;.</p>
      </div>
    );
  }

  const pgPrograms = programs.filter((p) => p.level === 'PG');
  const ugPrograms = programs.filter((p) => p.level === 'UG');

  // If there are both PG and UG programs, render them in separate rows matching official reference image
  if (pgPrograms.length > 0 && ugPrograms.length > 0) {
    return (
      <div className="space-y-6 sm:space-y-8" id="programs-grid-container">
        {/* Postgraduate Row (Master's Degrees: MBA, MCA) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8" id="pg-programs-row">
          {pgPrograms.map((program) => (
            <ProgramCard
              key={program.id}
              program={program}
              onNavigate={onNavigate}
              onApply={onApply}
            />
          ))}
        </div>

        {/* Undergraduate Row (Bachelor's Degrees: BBA, BCA, B.Com) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8" id="ug-programs-row">
          {ugPrograms.map((program) => (
            <ProgramCard
              key={program.id}
              program={program}
              onNavigate={onNavigate}
              onApply={onApply}
            />
          ))}
        </div>
      </div>
    );
  }

  // If only one category or search filtered
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8" id="programs-grid-container">
      {programs.map((program) => (
        <ProgramCard
          key={program.id}
          program={program}
          onNavigate={onNavigate}
          onApply={onApply}
        />
      ))}
    </div>
  );
}
