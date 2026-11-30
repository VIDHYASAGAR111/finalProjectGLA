import React, { useState, useEffect } from 'react';
import { X, CheckCircle, ShieldCheck, GraduationCap } from 'lucide-react';
import { POPUP_DELAY, POPUP_REPEAT_INTERVAL, dispatchLeadSubmission } from '../../lib/constants.js';

export default function AdmissionPopup({ isOpen: externalIsOpen = undefined, onClose: externalOnClose = undefined } = {}) {
  const [internalIsOpen, setInternalIsOpen] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    mobile: '',
    program: 'Master of Business Administration (MBA)',
    state: '',
    city: '',
    consent: true,
    website: ''
  });

  const isOpen = externalIsOpen !== undefined ? externalIsOpen : internalIsOpen;

  useEffect(() => {
    // If controlled externally or user already submitted in this session, do not trigger auto-popup
    if (externalIsOpen !== undefined || submitted) return;

    let hasSubmitted = false;
    let hasShownOnce = false;
    try {
      hasSubmitted = sessionStorage.getItem('gla_lead_submitted') === 'true';
      hasShownOnce = sessionStorage.getItem('gla_popup_seen') === 'true';
    } catch {
      // Storage unavailable
    }

    if (hasSubmitted || internalIsOpen) return;

    const delay = hasShownOnce ? POPUP_REPEAT_INTERVAL : POPUP_DELAY;
    const timer = setTimeout(() => {
      try {
        if (sessionStorage.getItem('gla_lead_submitted') === 'true') return;
        sessionStorage.setItem('gla_popup_seen', 'true');
      } catch {
        // Ignore storage errors
      }
      setInternalIsOpen(true);
    }, delay);

    return () => clearTimeout(timer);
  }, [externalIsOpen, internalIsOpen, submitted]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') handleClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  const handleClose = () => {
    if (externalOnClose) {
      externalOnClose();
    } else {
      setInternalIsOpen(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError('');
    try {
      const res = await dispatchLeadSubmission({
        name: formData.name,
        email: formData.email,
        phone: formData.mobile,
        whatsapp: formData.mobile,
        program: formData.program,
        state: formData.state,
        city: formData.city,
        source: 'Admission Inquiry Popup',
        website: formData.website
      });
      if (res && res.success === false) {
        throw new Error(res.error || 'Failed to submit enquiry');
      }
      setSubmitted(true);
      setTimeout(() => {
        handleClose();
        setSubmitted(false);
      }, 3000);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to submit enquiry. Please try again.';
      setError(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div 
      id="admission-popup"
      role="dialog"
      aria-modal="true"
      aria-labelledby="admission-popup-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/70 backdrop-blur-xs transition-opacity duration-300"
    >
      <div 
        className="fixed inset-0" 
        onClick={handleClose} 
        aria-hidden="true" 
      />

      <div className="relative w-full max-w-xl bg-white rounded-lg shadow-2xl overflow-hidden z-10 border border-gray-200 flex flex-col">
        {/* Header Banner */}
        <div className="bg-[#024b30] text-white px-4 py-3 sm:px-5 sm:py-3.5 relative border-b border-emerald-900">
          <button
            type="button"
            onClick={handleClose}
            id="admission-popup-close-btn"
            className="absolute top-2.5 right-2.5 sm:top-3 sm:right-3 text-white/80 hover:text-white p-1.5 rounded-md hover:bg-white/10 transition-colors cursor-pointer"
            aria-label="Close dialog"
          >
            <X className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>

          <div className="flex flex-wrap items-center justify-center gap-2 px-6 mb-1">
            <span className="bg-[#f5b318] text-gray-950 text-[10px] sm:text-[11px] font-extrabold px-2 py-0.5 rounded-md uppercase tracking-wider">
              ADMISSION OPEN
            </span>
            <span className="flex items-center gap-1 bg-white text-[#024b30] text-[10px] sm:text-[11px] font-extrabold px-2.5 py-0.5 rounded-md uppercase tracking-wider shadow-sm ring-1 ring-[#f5b318]/70">
              <ShieldCheck className="w-3.5 h-3.5 text-[#024b30] shrink-0" />
              NAAC A+
            </span>
          </div>

          <h3 id="admission-popup-title" className="text-base sm:text-xl font-bold font-heading text-white leading-tight text-center px-4">
            Start Your Degree Journey with GLA Online
          </h3>
          <p className="text-[11px] sm:text-xs text-emerald-100 mt-0.5 text-center">
            UGC-Entitled Degrees • No-Cost EMI • 100% Placement Assistance
          </p>
        </div>

        {/* Content Body */}
        <div className="p-3.5 sm:p-5 bg-white">
          {submitted ? (
            <div className="py-6 text-center space-y-2.5">
              <CheckCircle className="w-11 h-11 text-[#024b30] mx-auto" />
              <h4 className="text-lg sm:text-xl font-bold text-gray-900 font-heading">Application Received!</h4>
              <p className="text-xs sm:text-sm text-gray-600 max-w-sm mx-auto">
                Thank you, <span className="font-semibold">{formData.name}</span>. An authorized GLA Online academic counsellor will contact you shortly on {formData.mobile}.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-2 sm:space-y-2.5">
              <input
                type="text"
                name="website"
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                value={formData.website}
                onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                className="hidden"
              />
              {error && (
                <div className="p-2 bg-red-50 border border-red-200 text-red-700 text-xs rounded-md font-medium text-center">
                  {error}
                </div>
              )}
              <div>
                <label className="block text-[11px] font-semibold text-gray-700 uppercase tracking-wide mb-0.5">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  id="popup-name-input"
                  placeholder="Enter your full name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-2.5 py-1.5 sm:px-3 sm:py-2 text-xs sm:text-sm border border-gray-300 rounded-md focus:ring-1 focus:ring-[#024b30] focus:border-[#024b30] outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-2 sm:gap-2.5">
                <div>
                  <label className="block text-[11px] font-semibold text-gray-700 uppercase tracking-wide mb-0.5">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    id="popup-email-input"
                    placeholder="name@email.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full px-2.5 py-1.5 sm:px-3 sm:py-2 text-xs sm:text-sm border border-gray-300 rounded-md focus:ring-1 focus:ring-[#024b30] focus:border-[#024b30] outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-gray-700 uppercase tracking-wide mb-0.5">
                    Mobile Number *
                  </label>
                  <input
                    type="tel"
                    required
                    id="popup-mobile-input"
                    placeholder="10-digit number"
                    pattern="[0-9+\-\s()]{10,16}"
                    title="Please enter a valid 10-digit mobile number"
                    value={formData.mobile}
                    onChange={(e) => setFormData({ ...formData, mobile: e.target.value })}
                    className="w-full px-2.5 py-1.5 sm:px-3 sm:py-2 text-xs sm:text-sm border border-gray-300 rounded-md focus:ring-1 focus:ring-[#024b30] focus:border-[#024b30] outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 sm:gap-2.5">
                <div>
                  <label className="block text-[11px] font-semibold text-gray-700 uppercase tracking-wide mb-0.5">
                    Select State
                  </label>
                  <select
                    id="popup-state-select"
                    value={formData.state}
                    onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                    className="w-full px-2.5 py-1.5 sm:px-3 sm:py-2 text-xs sm:text-sm border border-gray-300 rounded-md focus:ring-1 focus:ring-[#024b30] focus:border-[#024b30] outline-none bg-white text-gray-800"
                  >
                    <option value="">Select State</option>
                    <option value="Uttar Pradesh">Uttar Pradesh</option>
                    <option value="Delhi NCR">Delhi NCR</option>
                    <option value="Maharashtra">Maharashtra</option>
                    <option value="Karnataka">Karnataka</option>
                    <option value="Bihar">Bihar</option>
                    <option value="Rajasthan">Rajasthan</option>
                    <option value="Madhya Pradesh">Madhya Pradesh</option>
                    <option value="Haryana">Haryana</option>
                    <option value="Other">Other States</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-gray-700 uppercase tracking-wide mb-0.5">
                    City
                  </label>
                  <input
                    type="text"
                    id="popup-city-input"
                    placeholder="Your city"
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    className="w-full px-2.5 py-1.5 sm:px-3 sm:py-2 text-xs sm:text-sm border border-gray-300 rounded-md focus:ring-1 focus:ring-[#024b30] focus:border-[#024b30] outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-gray-700 uppercase tracking-wide mb-0.5">
                  Program of Interest *
                </label>
                <select
                  required
                  id="popup-program-select"
                  value={formData.program}
                  onChange={(e) => setFormData({ ...formData, program: e.target.value })}
                  className="w-full px-2.5 py-1.5 sm:px-3 sm:py-2 text-xs sm:text-sm border border-gray-300 rounded-md focus:ring-1 focus:ring-[#024b30] focus:border-[#024b30] outline-none bg-white font-medium text-gray-900"
                >
                  <option value="Master of Business Administration (MBA)">Master of Business Administration (MBA)</option>
                  <option value="Master of Computer Applications (MCA)">Master of Computer Applications (MCA)</option>
                  <option value="Bachelor of Business Administration (BBA)">Bachelor of Business Administration (BBA)</option>
                  <option value="Bachelor of Computer Applications (BCA)">Bachelor of Computer Applications (BCA)</option>
                  <option value="Bachelor of Commerce (Hons.) [B.Com]">Bachelor of Commerce (Hons.) [B.Com]</option>
                </select>
              </div>

              <div className="flex items-start gap-2 pt-0.5">
                <input
                  type="checkbox"
                  id="popup-consent"
                  required
                  checked={formData.consent}
                  onChange={(e) => setFormData({ ...formData, consent: e.target.checked })}
                  className="mt-0.5 w-3.5 h-3.5 text-[#024b30] rounded-sm focus:ring-[#024b30] border-gray-300"
                />
                <label htmlFor="popup-consent" className="text-[11px] sm:text-xs text-gray-600 leading-tight">
                  I allow GLA Online to contact me via Call, SMS, WhatsApp, and Email regarding admissions and programs.
                </label>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                id="popup-submit-btn"
                className="w-full py-2.5 px-4 bg-[#024b30] hover:bg-[#013824] disabled:opacity-75 text-white font-bold rounded-md shadow-sm transition-colors flex items-center justify-center gap-2 cursor-pointer mt-1 text-xs sm:text-sm"
              >
                {isSubmitting ? (
                  <span className="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <GraduationCap className="w-4 h-4 text-[#f5b318]" />
                    <span>Submit & Get Free Counselling</span>
                  </>
                )}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
