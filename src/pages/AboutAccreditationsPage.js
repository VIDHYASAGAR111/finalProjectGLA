import React from 'react';
import { Award, ArrowRight } from 'lucide-react';
import { accreditationsList, rankingsList } from '../data/accreditations.js';

export default function AboutAccreditationsPage({ onNavigate, onOpenApply }) {
  return (
    <div className="py-12 sm:py-16 bg-white min-h-screen">
      {/* Banner */}
      <div className="bg-gradient-to-r from-[#013320] via-[#024b30] to-[#046c45] text-white py-14 sm:py-20 mb-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <span className="text-xs sm:text-sm font-black text-[#f5b318] uppercase tracking-wider block mb-2">
            Verifiable Approvals
          </span>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold font-heading text-white tracking-tight">
            Recognitions & Accreditations
          </h1>
          <p className="mt-3 text-sm sm:text-base text-emerald-100 max-w-2xl mx-auto">
            Accredited by NAAC with A+ Grade (3.46 Score), UGC-DEB entitled, AICTE approved, and globally recognized.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* NAAC Banner Card */}
        <div className="bg-emerald-950 text-white rounded-3xl p-6 sm:p-10 mb-12 shadow-xl border border-emerald-800 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-5">
            <div className="w-20 h-20 bg-[#f5b318] rounded-2xl flex items-center justify-center text-gray-900 shrink-0 font-black text-2xl">
              A+
            </div>
            <div>
              <span className="text-xs font-bold text-[#f5b318] uppercase tracking-wider">
                National Assessment and Accreditation Council
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold font-heading text-white">
                NAAC A+ Grade (CGPA: 3.46 / 4.0)
              </h2>
              <p className="text-xs text-emerald-200 mt-1 max-w-xl">
                Highest category institutional accreditation placing GLA University among top 5% higher education institutions in India.
              </p>
            </div>
          </div>
          <div className="bg-white/10 px-4 py-2 rounded-xl text-center border border-white/20 shrink-0">
            <span className="text-xs text-gray-300 block">Cycle II Accreditation</span>
            <span className="text-base font-bold text-[#f5b318]">Score 3.46</span>
          </div>
        </div>

        {/* Statutory Recognitions Grid */}
        <div className="mb-16">
          <div className="mb-8">
            <h2 className="text-2xl sm:text-3xl font-bold font-heading text-gray-900 tracking-tight">
              Statutory Approvals & Accreditations
            </h2>
            <p className="text-sm sm:text-base text-gray-600 mt-2 max-w-3xl">
              GLA Online University adheres to the highest national and international standards of quality, academic rigor, and statutory entitlements.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {accreditationsList.map((acc, idx) => (
              <div
                key={idx}
                className="bg-white rounded-2xl border border-gray-200/80 shadow-[0_4px_20px_rgba(0,0,0,0.03)] hover:shadow-lg transition-all duration-300 p-6 sm:p-7 flex flex-col justify-between group"
              >
                <div>
                  {/* Logo Container */}
                  <div className="h-28 sm:h-32 flex items-center justify-center p-3 bg-white">
                    <img
                      src={acc.logo}
                      alt={acc.alt || acc.title}
                      className="max-h-20 max-w-[200px] object-contain group-hover:scale-105 transition-transform duration-300"
                      loading="lazy"
                    />
                  </div>

                  {/* Two-Tone Accent Line matching reference images */}
                  <div className="flex items-center justify-between w-full my-4">
                    <div className="w-16 h-[3px] bg-[#024b30] rounded-full"></div>
                    <div className="w-16 h-[3px] bg-[#f5b318] rounded-full"></div>
                  </div>

                  {/* Title */}
                  <h3 className="text-xl sm:text-2xl font-bold font-heading text-[#024b30] tracking-tight mb-2.5">
                    {acc.title}
                  </h3>

                  {/* Description matching exact text */}
                  <p className="text-sm text-gray-700 leading-relaxed">
                    {acc.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Global Rankings Grid */}
        <div className="mb-14">
          <h2 className="text-xl sm:text-2xl font-bold font-heading text-gray-900 mb-6">
            Global Rankings (QS & Times Higher Education)
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {rankingsList.map((rank, rIdx) => (
              <div key={rIdx} className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
                <span className="text-xs font-bold text-[#024b30] uppercase">{rank.badge}</span>
                <h3 className="text-lg font-bold text-gray-900 mt-1">{rank.title}</h3>
                <div className="text-2xl font-black text-[#024b30] my-2">{rank.rank}</div>
                <p className="text-xs text-gray-600">{rank.subRank}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Admissions CTA */}
        <div className="bg-gradient-to-r from-[#013320] to-[#024b30] rounded-3xl p-8 sm:p-12 text-white shadow-xl text-center md:text-left flex flex-col md:flex-row items-center justify-between gap-8 mb-12">
          <div className="max-w-xl">
            <span className="text-xs font-bold text-[#f5b318] uppercase tracking-wider block mb-2">
              Admissions Open 2026–27
            </span>
            <h3 className="text-2xl sm:text-3xl font-extrabold font-heading text-white">
              Earn a Degree with National & Global Credibility
            </h3>
            <p className="text-sm text-emerald-100 mt-2">
              Join thousands of professionals accelerating their careers with UGC-entitled and NAAC A+ accredited degree programs from GLA Online University.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-4 shrink-0 w-full md:w-auto">
            {onOpenApply && (
              <button
                onClick={() => onOpenApply()}
                className="bg-[#f5b318] hover:bg-[#e0a214] text-gray-900 font-bold px-7 py-3.5 rounded-xl transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer"
              >
                Apply Online Now
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
            {onNavigate && (
              <button
                onClick={() => onNavigate('/program')}
                className="bg-white/10 hover:bg-white/20 border border-white/20 text-white font-semibold px-6 py-3.5 rounded-xl transition-all flex items-center justify-center cursor-pointer"
              >
                Explore All Programs
              </button>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
