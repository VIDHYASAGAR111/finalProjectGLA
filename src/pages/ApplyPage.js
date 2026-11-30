import React, { useState } from 'react';
import { CheckCircle2, GraduationCap, ShieldCheck, ArrowRight, ArrowLeft } from 'lucide-react';
import { programsData } from '../data/programs.js';
import { dispatchLeadSubmission } from '../lib/constants.js';

export default function ApplyPage({ initialProgram, onNavigate }) {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    state: 'Uttar Pradesh',
    city: '',
    program: initialProgram?.title || 'Master of Business Administration (MBA)',
    tenthMarks: '',
    twelfthMarks: '',
    graduationMarks: '',
    college: '',
    paymentMethod: 'emi',
    consent: true
  });
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [provisionalId, setProvisionalId] = useState('');

  const handleNext = (e) => {
    e.preventDefault();
    setStep((prev) => prev + 1);
  };

  const handleFinalSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError('');
    try {
      const qualificationSummary = [
        formData.tenthMarks ? `10th: ${formData.tenthMarks}%` : null,
        formData.twelfthMarks ? `12th: ${formData.twelfthMarks}%` : null,
        formData.graduationMarks ? `Graduation: ${formData.graduationMarks}%` : null,
        formData.college ? `Previous College/Institute: ${formData.college}` : null,
        formData.paymentMethod ? `Preferred Fee Plan: ${formData.paymentMethod}` : null
      ].filter(Boolean).join(' | ');

      const res = await dispatchLeadSubmission({
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        whatsapp: formData.phone,
        state: formData.state,
        city: formData.city,
        program: formData.program,
        qualification: qualificationSummary,
        message: `Application Portal Submission: Payment Method: ${formData.paymentMethod}. Academic Details: ${qualificationSummary}`,
        source: 'Online Application Portal'
      });
      if (res && res.success === false) {
        throw new Error(res.error || 'Submission failed');
      }
      setProvisionalId(res?.referenceId || `GLA2026-ONLINE-${Math.floor(1000 + Math.random() * 9000)}`);
      setSubmitted(true);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to submit your application. Please try again.';
      setError(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="py-12 sm:py-16 bg-gray-50 min-h-screen">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header Badge */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 bg-[#f5b318] text-gray-900 px-3.5 py-1 rounded-full text-xs font-black uppercase tracking-wider mb-2">
            <ShieldCheck className="w-4 h-4" />
            <span>Official University Application Portal</span>
          </div>
          <h1 className="text-3xl font-extrabold font-heading text-gray-900">
            Apply to GLA Online
          </h1>
          <p className="text-xs sm:text-sm text-gray-600 mt-1">
            UGC-Entitled 2026-27 Batch • Zero Application Processing Fee
          </p>
        </div>

        {/* Step Progress Bar */}
        <div className="flex items-center justify-between mb-8 px-4 sm:px-8">
          <div className="flex items-center gap-2">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${
              step >= 1 ? 'bg-[#024b30] text-white' : 'bg-gray-200 text-gray-600'
            }`}>
              1
            </div>
            <span className="text-xs font-semibold text-gray-700 hidden sm:inline">Basic Info</span>
          </div>
          <div className={`h-1 flex-1 mx-2 sm:mx-4 ${step >= 2 ? 'bg-[#024b30]' : 'bg-gray-200'}`} />
          <div className="flex items-center gap-2">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${
              step >= 2 ? 'bg-[#024b30] text-white' : 'bg-gray-200 text-gray-600'
            }`}>
              2
            </div>
            <span className="text-xs font-semibold text-gray-700 hidden sm:inline">Academics</span>
          </div>
          <div className={`h-1 flex-1 mx-2 sm:mx-4 ${step >= 3 ? 'bg-[#024b30]' : 'bg-gray-200'}`} />
          <div className="flex items-center gap-2">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${
              step >= 3 ? 'bg-[#024b30] text-white' : 'bg-gray-200 text-gray-600'
            }`}>
              3
            </div>
            <span className="text-xs font-semibold text-gray-700 hidden sm:inline">Payment Preference</span>
          </div>
        </div>

        {/* Wizard Form Container */}
        <div className="bg-white rounded-3xl p-6 sm:p-10 border border-gray-200 shadow-xl">
          {submitted ? (
            <div className="py-10 text-center space-y-4">
              <CheckCircle2 className="w-16 h-16 text-emerald-600 mx-auto animate-bounce" />
              <h2 className="text-2xl font-bold font-heading text-gray-900">
                Application Submitted!
              </h2>
              <div className="bg-emerald-50 p-4 rounded-2xl border border-emerald-200 max-w-sm mx-auto text-xs space-y-1">
                <span className="text-gray-500 block">Your Provisional Application ID:</span>
                <span className="text-base font-black text-[#024b30]">{provisionalId || 'GLA2026-ONLINE-9842'}</span>
              </div>
              <p className="text-xs sm:text-sm text-gray-600 max-w-md mx-auto">
                Thank you, <strong>{formData.name}</strong>. Your application has been dispatched to the admissions cell. Our senior academic counsellor will reach out to verify your details and assist with enrollment.
              </p>
              <button
                onClick={() => onNavigate('/')}
                className="px-6 py-2.5 bg-[#024b30] hover:bg-[#013824] text-white font-bold rounded-xl text-xs sm:text-sm transition-colors cursor-pointer"
              >
                Return to Home
              </button>
            </div>
          ) : (
            <>
              {/* STEP 1 */}
              {step === 1 && (
                <form onSubmit={handleNext} className="space-y-4 text-xs sm:text-sm">
                  <h3 className="text-lg font-bold font-heading text-gray-900 mb-2">
                    Step 1: Personal & Contact Information
                  </h3>

                  <div>
                    <label className="block font-semibold text-gray-700 mb-1">Full Legal Name *</label>
                    <input
                      type="text"
                      required
                      placeholder="As per 10th Class Marksheet"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#024b30] outline-none"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block font-semibold text-gray-700 mb-1">Email Address *</label>
                      <input
                        type="email"
                        required
                        placeholder="name@domain.com"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#024b30] outline-none"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-gray-700 mb-1">Mobile Phone *</label>
                      <input
                        type="tel"
                        required
                        pattern="[0-9+\-\s()]{10,16}"
                        title="Please enter a valid 10-digit mobile number"
                        placeholder="10-digit mobile number"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#024b30] outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-semibold text-gray-700 mb-1">Choose Program *</label>
                    <select
                      value={formData.program}
                      onChange={(e) => setFormData({ ...formData, program: e.target.value })}
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#024b30] outline-none bg-white font-semibold text-gray-900"
                    >
                      {programsData.map((p) => (
                        <option key={p.id} value={p.title}>
                          {p.title} ({p.duration})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block font-semibold text-gray-700 mb-1">State *</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Uttar Pradesh, Delhi"
                        value={formData.state}
                        onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                        className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#024b30] outline-none"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-gray-700 mb-1">City *</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Mathura, Lucknow"
                        value={formData.city}
                        onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                        className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#024b30] outline-none"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full mt-4 py-3 bg-[#024b30] hover:bg-[#013824] text-white font-bold rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer shadow"
                  >
                    <span>Proceed to Academic Details</span>
                    <ArrowRight className="w-4 h-4 text-[#f5b318]" />
                  </button>
                </form>
              )}

              {/* STEP 2 */}
              {step === 2 && (
                <form onSubmit={handleNext} className="space-y-4 text-xs sm:text-sm">
                  <h3 className="text-lg font-bold font-heading text-gray-900 mb-2">
                    Step 2: Educational Qualifications
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block font-semibold text-gray-700 mb-1">10th Class Percentage / CGPA *</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. 78%"
                        value={formData.tenthMarks}
                        onChange={(e) => setFormData({ ...formData, tenthMarks: e.target.value })}
                        className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#024b30] outline-none"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-gray-700 mb-1">12th Class Percentage / CGPA *</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. 74%"
                        value={formData.twelfthMarks}
                        onChange={(e) => setFormData({ ...formData, twelfthMarks: e.target.value })}
                        className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#024b30] outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-semibold text-gray-700 mb-1">Graduation Percentage (Required for PG) </label>
                    <input
                      type="text"
                      placeholder="e.g. 65% / 6.8 CGPA (Leave blank if applying for UG)"
                      value={formData.graduationMarks}
                      onChange={(e) => setFormData({ ...formData, graduationMarks: e.target.value })}
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#024b30] outline-none"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-gray-700 mb-1">Last Attended School / University</label>
                    <input
                      type="text"
                      placeholder="Name of your previous educational institution"
                      value={formData.college}
                      onChange={(e) => setFormData({ ...formData, college: e.target.value })}
                      className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#024b30] outline-none"
                    />
                  </div>

                  <div className="flex items-center gap-3 pt-4">
                    <button
                      type="button"
                      onClick={() => setStep(1)}
                      className="py-3 px-5 border border-gray-300 hover:bg-gray-50 text-gray-700 font-bold rounded-xl transition-colors cursor-pointer flex items-center gap-1.5"
                    >
                      <ArrowLeft className="w-4 h-4" />
                      <span>Back</span>
                    </button>
                    <button
                      type="submit"
                      className="flex-1 py-3 bg-[#024b30] hover:bg-[#013824] text-white font-bold rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer shadow"
                    >
                      <span>Proceed to Payment Plan</span>
                      <ArrowRight className="w-4 h-4 text-[#f5b318]" />
                    </button>
                  </div>
                </form>
              )}

              {/* STEP 3 */}
              {step === 3 && (
                <form onSubmit={handleFinalSubmit} className="space-y-5 text-xs sm:text-sm">
                  <h3 className="text-lg font-bold font-heading text-gray-900 mb-2">
                    Step 3: Preferred Fee Payment Option
                  </h3>

                  <div className="space-y-3">
                    <label
                      className={`flex items-start gap-3 p-4 rounded-2xl border cursor-pointer transition-all ${
                        formData.paymentMethod === 'emi'
                          ? 'border-[#024b30] bg-emerald-50/70 ring-2 ring-[#024b30]/20'
                          : 'border-gray-200 hover:bg-gray-50'
                      }`}
                    >
                      <input
                        type="radio"
                        name="paymentMethod"
                        value="emi"
                        checked={formData.paymentMethod === 'emi'}
                        onChange={(e) => setFormData({ ...formData, paymentMethod: e.target.value })}
                        className="mt-1 text-[#024b30]"
                      />
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-gray-900">0% Interest No-Cost EMI Plan</span>
                          <span className="bg-[#f5b318] text-gray-900 text-[10px] font-black px-2 py-0.5 rounded">
                            Recommended
                          </span>
                        </div>
                        <p className="text-xs text-gray-600 mt-1">
                          Split into flexible monthly installments with zero interest and quick approval.
                        </p>
                      </div>
                    </label>

                    <label
                      className={`flex items-start gap-3 p-4 rounded-2xl border cursor-pointer transition-all ${
                        formData.paymentMethod === 'semester'
                          ? 'border-[#024b30] bg-emerald-50/70 ring-2 ring-[#024b30]/20'
                          : 'border-gray-200 hover:bg-gray-50'
                      }`}
                    >
                      <input
                        type="radio"
                        name="paymentMethod"
                        value="semester"
                        checked={formData.paymentMethod === 'semester'}
                        onChange={(e) => setFormData({ ...formData, paymentMethod: e.target.value })}
                        className="mt-1 text-[#024b30]"
                      />
                      <div>
                        <span className="font-bold text-gray-900">Per-Semester Direct Online Payment</span>
                        <p className="text-xs text-gray-600 mt-1">
                          Pay directly each semester via UPI, Net Banking, Debit Card, or Credit Card.
                        </p>
                      </div>
                    </label>

                    <label
                      className={`flex items-start gap-3 p-4 rounded-2xl border cursor-pointer transition-all ${
                        formData.paymentMethod === 'yearly'
                          ? 'border-[#024b30] bg-emerald-50/70 ring-2 ring-[#024b30]/20'
                          : 'border-gray-200 hover:bg-gray-50'
                      }`}
                    >
                      <input
                        type="radio"
                        name="paymentMethod"
                        value="yearly"
                        checked={formData.paymentMethod === 'yearly'}
                        onChange={(e) => setFormData({ ...formData, paymentMethod: e.target.value })}
                        className="mt-1 text-[#024b30]"
                      />
                      <div>
                        <span className="font-bold text-gray-900">One-Time / Annual Payment</span>
                        <p className="text-xs text-gray-600 mt-1">
                          Pay one year in advance with special one-time early enrollment waiver.
                        </p>
                      </div>
                    </label>
                  </div>

                  <div className="flex items-start gap-2 pt-2">
                    <input
                      type="checkbox"
                      id="apply-consent"
                      required
                      checked={formData.consent}
                      onChange={(e) => setFormData({ ...formData, consent: e.target.checked })}
                      className="mt-1 text-[#024b30]"
                    />
                    <label htmlFor="apply-consent" className="text-xs text-gray-600 leading-tight">
                      I declare that the information provided is accurate and I authorize GLA Online to process my admission documents.
                    </label>
                  </div>

                  {error && (
                    <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl font-medium text-center">
                      {error}
                    </div>
                  )}

                  <div className="flex items-center gap-3 pt-4">
                    <button
                      type="button"
                      disabled={isSubmitting}
                      onClick={() => setStep(2)}
                      className="py-3 px-5 border border-gray-300 hover:bg-gray-50 text-gray-700 font-bold rounded-xl transition-colors cursor-pointer flex items-center gap-1.5"
                    >
                      <ArrowLeft className="w-4 h-4" />
                      <span>Back</span>
                    </button>
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="flex-1 py-3.5 bg-[#024b30] hover:bg-[#013824] disabled:opacity-75 text-white font-extrabold rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-lg uppercase tracking-wider"
                    >
                      {isSubmitting ? (
                        <span className="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      ) : (
                        <>
                          <GraduationCap className="w-5 h-5 text-[#f5b318]" />
                          <span>Confirm & Submit Application</span>
                        </>
                      )}
                    </button>
                  </div>
                </form>
              )}
            </>
          )}
        </div>

      </div>
    </div>
  );
}
