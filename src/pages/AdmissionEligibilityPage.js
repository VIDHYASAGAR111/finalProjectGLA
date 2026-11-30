import React from 'react';
import { CheckCircle, Award, ArrowRight } from 'lucide-react';
import { programsData } from '../data/programs.js';

export default function AdmissionEligibilityPage({ onNavigate, onOpenApply }) {
  return (
    <div className="py-12 sm:py-16 bg-white min-h-screen">
      {/* Banner */}
      <div className="bg-gradient-to-r from-[#013320] via-[#024b30] to-[#046c45] text-white py-14 sm:py-20 mb-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <span className="text-xs sm:text-sm font-black text-[#f5b318] uppercase tracking-wider block mb-2">
            Academic Guidelines
          </span>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold font-heading text-white tracking-tight">
            Eligibility Criteria
          </h1>
          <p className="mt-3 text-sm sm:text-base text-emerald-100 max-w-2xl mx-auto">
            Comprehensive requirements for all UGC-entitled postgraduate and undergraduate degree programs.
          </p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="space-y-8 mb-16">
          {programsData.map((prog) => (
            <div
              key={prog.id}
              className="bg-gray-50 rounded-3xl p-6 sm:p-8 border border-gray-200 shadow-sm hover:shadow-md transition-all"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 mb-4 border-b border-gray-200 gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className={`text-xs font-black px-2.5 py-0.5 rounded text-white ${
                      prog.level === 'PG' ? 'bg-[#024b30]' : 'bg-[#f5b318] text-gray-900'
                    }`}>
                      {prog.level} Degree
                    </span>
                    <span className="text-xs text-gray-500 font-semibold">{prog.duration}</span>
                  </div>
                  <h2 className="text-xl sm:text-2xl font-bold font-heading text-gray-900 mt-1">
                    {prog.title}
                  </h2>
                </div>

                <button
                  id={`eligibility-view-program-${prog.slug}`}
                  onClick={() => onNavigate(`/program/${prog.slug}`)}
                  className="text-xs font-bold text-[#024b30] hover:text-emerald-700 flex items-center gap-1 shrink-0"
                >
                  <span>Program Details</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="space-y-3">
                <div className="flex items-start gap-2.5 text-xs sm:text-sm text-gray-800">
                  <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-gray-900 font-semibold">Minimum Qualification: </strong>
                    {prog.eligibility}
                  </div>
                </div>

                <div className="bg-white p-4 rounded-xl border border-gray-200/70 text-xs text-gray-600">
                  <span className="font-bold text-gray-800 block mb-1">Key Specializations Offered:</span>
                  <div className="flex flex-wrap gap-1.5">
                    {prog.specializations.map((spec, sIdx) => (
                      <span key={sIdx} className="bg-emerald-50 text-[#024b30] px-2 py-0.5 rounded text-[11px] font-medium border border-emerald-100">
                        {spec.name}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Action Card */}
        <div className="bg-[#024b30] text-white rounded-3xl p-8 text-center shadow-xl mb-12 space-y-4">
          <h3 className="text-2xl font-bold font-heading text-white">
            Not sure if your degree meets the criteria?
          </h3>
          <p className="text-xs sm:text-sm text-emerald-100 max-w-lg mx-auto">
            Our admissions counsellors provide free profile assessment and credit mapping before you apply.
          </p>
          <button
            id="eligibility-request-assessment-btn"
            onClick={onOpenApply}
            className="px-6 py-3 bg-[#f5b318] hover:bg-[#e2a30d] text-gray-900 font-extrabold rounded-xl text-xs sm:text-sm transition-all cursor-pointer shadow-md inline-flex items-center gap-2"
          >
            <span>Request Free Eligibility Assessment</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
