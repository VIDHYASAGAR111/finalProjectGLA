import React, { useState, useEffect } from 'react';
import { CheckCircle2, AlertCircle, X } from 'lucide-react';
import { UNIVERSITY_CONFIG, dispatchLeadSubmission } from '../../lib/constants.js';

function getShortHeadingFromCourse(courseName = '') {
  const s = String(courseName || '').toLowerCase();
  if (s.includes('mba')) return 'MBA';
  if (s.includes('mca')) return 'MCA';
  if (s.includes('bba')) return 'BBA';
  if (s.includes('bca')) return 'BCA';
  if (s.includes('b.com') || s.includes('bcom')) return 'B.Com (Hons.)';
  return 'Apply Now';
}

export function GlobalEnquiryForm({
  defaultCourse = '',
  sourceType = 'blog',
  sourcePage = '',
  sourceBlogTitle = '',
  sourceBlogSlug = '',
  formName = 'Blog Apply Now Form',
  title = '',
  subtitle = 'Get complete fee structure, eligibility & free admission counseling for GLA Online University',
  buttonText = 'Apply Now',
  compact = false,
  onSuccess,
}) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [course, setCourse] = useState(defaultCourse || '');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successInfo, setSuccessInfo] = useState(null);

  useEffect(() => {
    if (defaultCourse) {
      setCourse(defaultCourse);
    }
  }, [defaultCourse]);

  const resolvedTitle = title || getShortHeadingFromCourse(defaultCourse || course) || 'Apply Now';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    const cleanPhoneDigits = phone.replace(/\D/g, '');
    if (name.trim().length < 2) {
      setErrorMsg('Please enter your name (at least 2 characters).');
      return;
    }
    if (cleanPhoneDigits.length < 10 || cleanPhoneDigits.length > 15) {
      setErrorMsg('Please enter a valid 10-digit phone number.');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    if (!course) {
      setErrorMsg('Please select a course.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await dispatchLeadSubmission({
        name: name.trim(),
        phone: phone.trim(),
        whatsapp: phone.trim(),
        email: email.trim(),
        program: course,
        universityName: UNIVERSITY_CONFIG.name,
        universitySlug: UNIVERSITY_CONFIG.slug,
        sourceType,
        sourcePage: sourcePage || (sourceBlogTitle ? `Blog: ${sourceBlogTitle}` : 'Website Enquiry'),
        sourceBlogTitle,
        sourceBlogSlug,
        formName,
        source: formName,
      });
      setSuccessInfo({
        referenceId: res.referenceId,
        course,
      });
      setName('');
      setPhone('');
      setEmail('');
      if (onSuccess) onSuccess(res);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to submit enquiry. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (successInfo) {
    return (
      <div className="bg-[#0d233f] text-white rounded-2xl p-6 sm:p-8 text-center space-y-3 relative overflow-hidden shadow-xl">
        <div className="pointer-events-none absolute -top-12 -right-12 w-44 h-44 rounded-full bg-[#3d2554]/45" aria-hidden="true" />
        <div className="w-12 h-12 rounded-full bg-[#dc2626] text-white flex items-center justify-center mx-auto relative z-10">
          <CheckCircle2 className="w-6 h-6" />
        </div>
        <h4 className="text-xl font-extrabold text-white relative z-10">Application Received!</h4>
        <p className="text-xs sm:text-sm text-slate-300 max-w-md mx-auto leading-relaxed relative z-10">
          Thank you for applying for <strong className="text-white">{successInfo.course}</strong> at{' '}
          <strong className="text-white">{UNIVERSITY_CONFIG.name}</strong>. Your reference ID is{' '}
          <span className="font-mono font-bold text-amber-300">{successInfo.referenceId}</span>.
        </p>
        <button
          type="button"
          onClick={() => setSuccessInfo(null)}
          className="relative z-10 px-4 py-2 text-xs font-bold text-white bg-white/10 border border-white/20 rounded-lg hover:bg-white/20 cursor-pointer"
        >
          Submit Another Application
        </button>
      </div>
    );
  }

  return (
    <div
      className={`bg-[#0d233f] text-white rounded-2xl shadow-xl relative overflow-hidden ${
        compact ? 'p-5 sm:p-6' : 'p-6 sm:p-8'
      }`}
    >
      {/* Subtle Top-Right Decorative Circle */}
      <div
        className="pointer-events-none absolute -top-12 -right-10 w-44 h-44 rounded-full bg-[#3d2554]/45"
        aria-hidden="true"
      />

      <div className="text-center relative z-10 mb-5">
        <h3 className="text-2xl sm:text-3xl font-extrabold font-heading text-white tracking-tight">
          {resolvedTitle}
        </h3>
        {subtitle && (
          <p className="text-xs sm:text-sm text-slate-300 mt-1.5 max-w-xl mx-auto leading-relaxed">
            {subtitle}
          </p>
        )}
      </div>

      {errorMsg && (
        <div className="relative z-10 mb-4 p-2.5 bg-red-500/20 border border-red-400/40 text-red-100 text-xs rounded-lg flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 text-red-300" />
          <span>{errorMsg}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-3.5 relative z-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <input
            type="text"
            required
            aria-label="Your Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your Name *"
            className="w-full px-4 py-3 rounded-lg bg-white text-gray-900 placeholder:text-gray-500 text-sm font-medium outline-none focus:ring-2 focus:ring-[#dc2626]"
          />
          <input
            type="tel"
            required
            aria-label="Phone Number"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="Phone Number *"
            className="w-full px-4 py-3 rounded-lg bg-white text-gray-900 placeholder:text-gray-500 text-sm font-medium outline-none focus:ring-2 focus:ring-[#dc2626]"
          />
          <input
            type="email"
            required
            aria-label="Email Address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email Address *"
            className="w-full px-4 py-3 rounded-lg bg-white text-gray-900 placeholder:text-gray-500 text-sm font-medium outline-none focus:ring-2 focus:ring-[#dc2626]"
          />
          <select
            required
            aria-label="Select Course"
            value={course}
            onChange={(e) => setCourse(e.target.value)}
            className={`w-full px-4 py-3 rounded-lg bg-white text-sm font-medium outline-none focus:ring-2 focus:ring-[#dc2626] ${
              course ? 'text-gray-900' : 'text-gray-600'
            }`}
          >
            <option value="">Select Course *</option>
            {UNIVERSITY_CONFIG.courses.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full py-3.5 bg-[#dc2626] hover:bg-[#b91c1c] disabled:opacity-75 text-white font-extrabold text-sm sm:text-base rounded-lg shadow-md transition-colors flex items-center justify-center gap-2 cursor-pointer"
        >
          {submitting ? (
            <span className="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
          ) : (
            <span>{buttonText}</span>
          )}
        </button>
      </form>
    </div>
  );
}

export function GlobalEnquiryModal({
  isOpen,
  onClose,
  defaultCourse = UNIVERSITY_CONFIG.courses[0],
  sourceType = 'blog',
  sourcePage = '',
  sourceBlogTitle = '',
  sourceBlogSlug = '',
  formName = 'Blog Apply Now CTA Popup',
  heading = '',
}) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label={heading || 'Apply Now'}
    >
      <div className="relative w-full max-w-2xl animate-in fade-in zoom-in-95 duration-200 max-h-[92vh] overflow-y-auto rounded-2xl">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close application popup"
          className="absolute top-4 right-4 z-20 p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
        <GlobalEnquiryForm
          defaultCourse={defaultCourse}
          sourceType={sourceType}
          sourcePage={sourcePage}
          sourceBlogTitle={sourceBlogTitle}
          sourceBlogSlug={sourceBlogSlug}
          formName={formName}
          title={heading}
          subtitle="Apply directly for GLA Online University • Fee Details, Eligibility & 1-on-1 Counseling"
          onSuccess={() => {
            setTimeout(() => {
              onClose?.();
            }, 3500);
          }}
        />
      </div>
    </div>
  );
}
