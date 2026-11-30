import React from 'react';
import { Award, CheckCircle, Laptop, ShieldCheck } from 'lucide-react';

export default function AdmissionEvaluationPage() {
  const gradeScale = [
    { grade: 'O', points: '10', range: '≥ 90%', desc: 'Outstanding' },
    { grade: 'A+', points: '9', range: '80% - 89%', desc: 'Excellent' },
    { grade: 'A', points: '8', range: '70% - 79%', desc: 'Very Good' },
    { grade: 'B+', points: '7', range: '60% - 69%', desc: 'Good' },
    { grade: 'B', points: '6', range: '55% - 59%', desc: 'Above Average' },
    { grade: 'C', points: '5', range: '50% - 54%', desc: 'Average' },
    { grade: 'P', points: '4', range: '40% - 49%', desc: 'Pass' },
    { grade: 'F', points: '0', range: '< 40%', desc: 'Fail' }
  ];

  return (
    <div className="py-12 sm:py-16 bg-white min-h-screen">
      {/* Banner */}
      <div className="bg-gradient-to-r from-[#013320] via-[#024b30] to-[#046c45] text-white py-14 sm:py-20 mb-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <span className="text-xs sm:text-sm font-black text-[#f5b318] uppercase tracking-wider block mb-2">
            Academic Assessment
          </span>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold font-heading text-white tracking-tight">
            Evaluation & Grading System
          </h1>
          <p className="mt-3 text-sm sm:text-base text-emerald-100 max-w-2xl mx-auto">
            A comprehensive, transparent 70:30 evaluation framework with online proctored examinations.
          </p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* 70:30 Weightage Model */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-14">
          <div className="bg-emerald-50 rounded-3xl p-6 sm:p-8 border border-emerald-200">
            <span className="bg-[#024b30] text-white text-xs font-bold px-3 py-1 rounded-full uppercase">
              30% Weightage
            </span>
            <h3 className="text-2xl font-bold font-heading text-gray-900 mt-3 mb-2">
              Continuous Internal Assessment (CIA)
            </h3>
            <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
              Designed to ensure steady learning and continuous concept reinforcement throughout the academic semester.
            </p>
            <ul className="space-y-2 text-xs text-gray-700 mt-4">
              <li className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-[#024b30]" />
                <span>Weekly/Bi-weekly LMS Quizzes & MCQs</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-[#024b30]" />
                <span>Case Study Submissions & Practical Assignments</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-[#024b30]" />
                <span>Discussion Forum Participation & Class Attendance</span>
              </li>
            </ul>
          </div>

          <div className="bg-amber-50 rounded-3xl p-6 sm:p-8 border border-amber-200">
            <span className="bg-[#f5b318] text-gray-900 text-xs font-black px-3 py-1 rounded-full uppercase">
              70% Weightage
            </span>
            <h3 className="text-2xl font-bold font-heading text-gray-900 mt-3 mb-2">
              End-Term Proctored Examination (ETE)
            </h3>
            <p className="text-xs sm:text-sm text-gray-700 leading-relaxed">
              Conducted 100% online through our AI-enabled and live human proctored remote examination system.
            </p>
            <ul className="space-y-2 text-xs text-gray-700 mt-4">
              <li className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#024b30]" />
                <span>Take exams from home or office with webcam and mic</span>
              </li>
              <li className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#024b30]" />
                <span>Combination of Objective & Descriptive Questions</span>
              </li>
              <li className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#024b30]" />
                <span>Rigorous anti-cheating & browser-lock safeguards</span>
              </li>
            </ul>
          </div>
        </div>

        {/* 10-Point Grading Scale Table */}
        <div className="bg-white rounded-3xl border border-gray-200 overflow-hidden shadow-sm mb-14">
          <div className="p-6 bg-gray-50 border-b border-gray-200">
            <h3 className="text-lg font-bold font-heading text-gray-900">
              10-Point CBCS (Choice Based Credit System) Grading Table
            </h3>
            <p className="text-xs text-gray-500">
              Follows UGC standardized grading framework universally accepted across domestic & foreign universities.
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[440px] text-left text-xs sm:text-sm">
              <thead className="bg-[#024b30] text-white">
                <tr>
                  <th className="p-3 sm:p-4">Letter Grade</th>
                  <th className="p-3 sm:p-4">Grade Point</th>
                  <th className="p-3 sm:p-4">Marks Range</th>
                  <th className="p-3 sm:p-4">Performance Descriptor</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {gradeScale.map((row, i) => (
                  <tr key={i} className="hover:bg-gray-50">
                    <td className="p-3 sm:p-4 font-bold text-[#024b30]">{row.grade}</td>
                    <td className="p-3 sm:p-4 font-semibold">{row.points}</td>
                    <td className="p-3 sm:p-4 text-gray-600 whitespace-nowrap">{row.range}</td>
                    <td className="p-3 sm:p-4 font-medium text-gray-900">{row.desc}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  );
}
