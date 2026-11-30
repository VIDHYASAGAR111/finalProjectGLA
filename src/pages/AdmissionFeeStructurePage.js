import React from 'react';
import { CreditCard, CheckCircle, ShieldCheck, ArrowRight, DollarSign } from 'lucide-react';
import { programsData } from '../data/programs.js';

export default function AdmissionFeeStructurePage({ onOpenApply }) {
  return (
    <div className="py-12 sm:py-16 bg-white min-h-screen">
      {/* Banner */}
      <div className="bg-gradient-to-r from-[#013320] via-[#024b30] to-[#046c45] text-white py-14 sm:py-20 mb-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <span className="text-xs sm:text-sm font-black text-[#f5b318] uppercase tracking-wider block mb-2">
            Transparent Pricing
          </span>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold font-heading text-white tracking-tight">
            Fee Structure & No-Cost EMI
          </h1>
          <p className="mt-3 text-sm sm:text-base text-emerald-100 max-w-2xl mx-auto">
            India’s most affordable university degrees with zero hidden costs and flexible semester or monthly installment options.
          </p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Table of Program Fees */}
        <div className="bg-white rounded-3xl border border-gray-200 overflow-hidden shadow-lg mb-14">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#024b30] text-white text-xs sm:text-sm uppercase font-heading tracking-wider">
                  <th className="p-4 sm:p-5">Program Name</th>
                  <th className="p-4 sm:p-5">Level & Duration</th>
                  <th className="p-4 sm:p-5">Per Semester Fee</th>
                  <th className="p-4 sm:p-5">Total Course Fee</th>
                  <th className="p-4 sm:p-5">No-Cost EMI</th>
                  <th className="p-4 sm:p-5 text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 text-xs sm:text-sm">
                {programsData.map((p) => (
                  <tr key={p.id} className="hover:bg-emerald-50/40 transition-colors">
                    <td className="p-4 sm:p-5 font-bold text-gray-900">
                      {p.title}
                    </td>
                    <td className="p-4 sm:p-5 text-gray-600 font-medium whitespace-nowrap">
                      {p.level} • {p.duration}
                    </td>
                    <td className="p-4 sm:p-5 font-black text-[#024b30] whitespace-nowrap">
                      ₹ {(p.fees?.perSemester || 0).toLocaleString('en-IN')}
                    </td>
                    <td className="p-4 sm:p-5 font-bold text-gray-800 whitespace-nowrap">
                      ₹ {(p.fees?.totalCourseFee || p.fees?.totalFee || 0).toLocaleString('en-IN')}
                    </td>
                    <td className="p-4 sm:p-5 whitespace-nowrap">
                      <span className="bg-amber-100 text-amber-900 font-bold px-2 py-0.5 rounded text-[11px] whitespace-nowrap">
                        {p.fees.emiStartsAt}
                      </span>
                    </td>
                    <td className="p-4 sm:p-5 text-center">
                      <button
                        onClick={onOpenApply}
                        className="px-3.5 py-1.5 bg-[#024b30] hover:bg-[#013824] text-white rounded-lg text-xs font-bold transition-all shadow-xs cursor-pointer"
                      >
                        Apply
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* EMI Details & Benefits */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-14">
          <div className="bg-gray-50 rounded-3xl p-6 sm:p-8 border border-gray-200 space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-[#024b30] text-[#f5b318] flex items-center justify-center">
              <CreditCard className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold font-heading text-gray-900">
              No-Cost EMI Financing Partners
            </h3>
            <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
              We have partnered with leading education financing institutions including GrayQuest, Propelld, and LiquiLoans to offer 0% interest monthly installment schemes with zero processing charge.
            </p>
            <ul className="space-y-2 text-xs text-gray-700 pt-2">
              <li className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-emerald-600" />
                <span>Zero Interest Rates (0% APR)</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-emerald-600" />
                <span>Instant paperless approval in 15 minutes</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-emerald-600" />
                <span>Tenures available: 3, 6, 9, or 12 months</span>
              </li>
            </ul>
          </div>

          <div className="bg-emerald-50 rounded-3xl p-6 sm:p-8 border border-emerald-200/80 space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-[#f5b318] text-gray-900 flex items-center justify-center">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold font-heading text-gray-900">
              Complete Fee Transparency
            </h3>
            <p className="text-xs sm:text-sm text-gray-700 leading-relaxed">
              At GLA Online, there are never surprise fees. The tuition fee covers all online LMS access, high-definition video archives, e-books, case studies, continuous internal assessment, and live webinars.
            </p>
            <div className="bg-white p-4 rounded-xl border border-emerald-200 text-xs text-gray-600">
              <strong>Note:</strong> Standard exam fee of ₹ 1,500 per semester is payable directly before the proctored term-end examinations.
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
