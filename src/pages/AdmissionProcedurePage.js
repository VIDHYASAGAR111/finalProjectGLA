import React from 'react';
import { CheckCircle2, UserCheck, FileText, CreditCard, Laptop, Award, ArrowRight } from 'lucide-react';

export default function AdmissionProcedurePage({ onOpenApply, onNavigate }) {
  const steps = [
    {
      step: '01',
      title: 'Online Registration',
      desc: 'Fill out the quick online enquiry/registration form with your basic personal and contact details.',
      icon: UserCheck
    },
    {
      step: '02',
      title: 'Academic Counselling',
      desc: 'Connect with a dedicated GLA Online academic mentor who will evaluate your career aspirations and eligibility.',
      icon: CheckCircle2
    },
    {
      step: '03',
      title: 'Document Submission',
      desc: 'Upload scanned copies of 10th, 12th marksheets, graduation degree (for PG), photo ID proof, and passport photo.',
      icon: FileText
    },
    {
      step: '04',
      title: 'Document Verification',
      desc: 'The admission committee verifies your submitted academic credentials against statutory eligibility benchmarks.',
      icon: Award
    },
    {
      step: '05',
      title: 'Fee Payment / EMI Activation',
      desc: 'Pay your semester fee securely online via Net Banking, UPI, Cards, or opt for 0% interest No-Cost EMI.',
      icon: CreditCard
    },
    {
      step: '06',
      title: 'LMS Access & Welcome Kit',
      desc: 'Receive your unique student enrollment number, LMS portal login credentials, and session timetable to begin learning.',
      icon: Laptop
    }
  ];

  return (
    <div className="py-12 sm:py-16 bg-white min-h-screen">
      {/* Banner */}
      <div className="bg-gradient-to-r from-[#013320] via-[#024b30] to-[#046c45] text-white py-14 sm:py-20 mb-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <span className="text-xs sm:text-sm font-black text-[#f5b318] uppercase tracking-wider block mb-2">
            Admissions 2026-27
          </span>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold font-heading text-white tracking-tight">
            Step-by-Step Admission Procedure
          </h1>
          <p className="mt-3 text-sm sm:text-base text-emerald-100 max-w-2xl mx-auto">
            A seamless, 100% online admission flow designed to onboard you into your chosen degree program quickly.
          </p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* 6 Steps Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-16">
          {steps.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={idx}
                className="bg-gray-50 rounded-3xl p-6 border border-gray-200 hover:border-emerald-600/40 shadow-sm hover:shadow-lg transition-all duration-300 relative group flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-3xl font-black text-[#024b30]/30 group-hover:text-[#024b30] transition-colors font-heading">
                      {item.step}
                    </span>
                    <div className="w-12 h-12 rounded-2xl bg-[#024b30] text-[#f5b318] flex items-center justify-center shadow">
                      <Icon className="w-6 h-6" />
                    </div>
                  </div>

                  <h3 className="text-lg font-bold font-heading text-gray-900 mb-2">
                    {item.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
                    {item.desc}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-gray-200/80 text-[11px] font-semibold text-emerald-800">
                  Step {idx + 1} of 6
                </div>
              </div>
            );
          })}
        </div>

        {/* Required Documents List */}
        <div className="bg-emerald-50/70 rounded-3xl p-8 border border-emerald-200/80 shadow-sm mb-14">
          <h2 className="text-xl font-bold font-heading text-gray-900 mb-4">
            Documents Required for Admission:
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm text-gray-700">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#024b30] shrink-0" />
              <span>10th Marksheet and Certificate</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#024b30] shrink-0" />
              <span>12th Marksheet and Certificate</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#024b30] shrink-0" />
              <span>Graduation Degree/Marksheet (for PG admissions)</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#024b30] shrink-0" />
              <span>Government Photo ID Proof (Aadhaar / Passport / Voter ID)</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#024b30] shrink-0" />
              <span>Recent Passport-Size Photograph</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#024b30] shrink-0" />
              <span>Work Experience Certificate (if applicable for MBA)</span>
            </div>
          </div>
        </div>

        {/* Action Button */}
        <div className="text-center py-8">
          <button
            id="procedure-start-application-btn"
            onClick={onOpenApply}
            className="px-8 py-4 bg-[#024b30] hover:bg-[#013824] text-white font-extrabold rounded-xl text-sm shadow-xl hover:scale-105 transition-all inline-flex items-center gap-2 cursor-pointer"
          >
            <span>Start Online Application</span>
            <ArrowRight className="w-4 h-4 text-[#f5b318]" />
          </button>
        </div>

      </div>
    </div>
  );
}
