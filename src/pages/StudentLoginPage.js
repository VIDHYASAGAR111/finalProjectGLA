import React, { useState } from 'react';
import { Lock, User, KeyRound, ArrowRight, ShieldCheck } from 'lucide-react';
import GlaLogo from '../components/common/GlaLogo.js';

export default function StudentLoginPage({ onNavigate }) {
  const [enrollmentNo, setEnrollmentNo] = useState('');
  const [password, setPassword] = useState('');
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [recoveryNotice, setRecoveryNotice] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    setRecoveryNotice('');
    setIsLoggingIn(true);
    setTimeout(() => {
      setIsLoggingIn(false);
      setIsSuccess(true);
    }, 500);
  };

  return (
    <div className="py-16 sm:py-24 bg-gray-50 min-h-screen flex items-center justify-center">
      <div className="max-w-md w-full mx-auto px-4">
        
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-200 shadow-2xl space-y-6">
          {/* Logo & Portal Identity */}
          <div className="text-center space-y-3">
            <div className="flex justify-center pb-1">
              <GlaLogo variant="green" className="scale-110" />
            </div>
            <h1 className="text-2xl font-bold font-heading text-gray-900">
              GLA Online Student LMS
            </h1>
            <p className="text-xs text-gray-500">
              Enter your student credentials to access lectures, courseware & live sessions
            </p>
          </div>

          {isSuccess ? (
            <div className="py-8 text-center space-y-3 bg-emerald-50 rounded-2xl border border-emerald-200 p-4">
              <ShieldCheck className="w-12 h-12 text-[#024b30] mx-auto" />
              <h3 className="text-lg font-bold text-gray-900">Enrollment Verification Needed</h3>
              <p className="text-xs text-gray-600 leading-relaxed">
                LMS portal access for enrollment <span className="font-bold text-gray-900">{enrollmentNo}</span> is activated once document verification is completed. For credential activation, contact academic support at <span className="font-semibold">onlineadmissionguide@gmail.com</span> or <span className="font-semibold">+91 6388603391</span>.
              </p>
              <div className="flex items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsSuccess(false)}
                  className="px-4 py-2 text-xs font-bold border border-[#024b30] text-[#024b30] rounded-lg cursor-pointer hover:bg-emerald-100/60"
                >
                  Try Again
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('/')}
                  className="px-4 py-2 text-xs font-bold bg-[#024b30] text-white rounded-lg cursor-pointer hover:bg-[#013824]"
                >
                  Back to Home
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4 text-xs sm:text-sm">
              {recoveryNotice && (
                <div className="p-2.5 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-xl font-medium text-center">
                  {recoveryNotice}
                </div>
              )}
              <div>
                <label className="block font-semibold text-gray-700 mb-1">
                  Enrollment / Registration Number
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    placeholder="e.g. GLA2025OL0921"
                    value={enrollmentNo}
                    onChange={(e) => setEnrollmentNo(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#024b30] outline-none font-medium text-gray-900"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-gray-700 mb-1">
                  LMS Password
                </label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    required
                    placeholder="Enter your LMS password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#024b30] outline-none"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between text-xs text-gray-500">
                <label className="flex items-center gap-1.5 cursor-pointer">
                  <input type="checkbox" className="rounded text-[#024b30]" defaultChecked />
                  <span>Remember me</span>
                </label>
                <button
                  type="button"
                  onClick={() => setRecoveryNotice('Please contact academic support at onlineadmissionguide@gmail.com or +91 6388603391 for password recovery.')}
                  className="text-[#024b30] font-semibold hover:underline cursor-pointer"
                >
                  Forgot Password?
                </button>
              </div>

              <button
                type="submit"
                disabled={isLoggingIn}
                className="w-full py-3 bg-[#024b30] hover:bg-[#013824] text-white font-bold rounded-xl shadow transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>{isLoggingIn ? 'Verifying...' : 'Sign In to LMS'}</span>
                <ArrowRight className="w-4 h-4 text-[#f5b318]" />
              </button>

              <div className="pt-2 text-center text-xs text-gray-500">
                New student awaiting credentials?{' '}
                <button
                  type="button"
                  onClick={() => onNavigate('/admission/admission-procedure')}
                  className="text-[#024b30] font-bold hover:underline"
                >
                  Check Admission Status
                </button>
              </div>
            </form>
          )}

        </div>

      </div>
    </div>
  );
}
