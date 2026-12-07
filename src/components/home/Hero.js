import React, { useState, useEffect } from 'react';
import { Check, ChevronDown, Send } from 'lucide-react';
import { dispatchLeadSubmission } from '../../lib/constants.js';

function EnquiryForm({
  formData,
  handleFormChange,
  handleFormSubmit,
  isSubmitting,
  formSubmitted,
  setFormSubmitted,
  formError,
  states,
  cities,
  programs,
  className = '',
  style,
  containerId,
  id,
  idPrefix = 'hero',
}) {
  return (
    <div
      className={className}
      style={style}
      id={containerId || `${idPrefix}-reg-form-container`}
      data-testid="enquiry-form-container"
    >
      <div
        className="w-full bg-[#cbd5e1]/85 backdrop-blur-md rounded-2xl p-3 sm:p-3.5 xl:p-4 shadow-[0_12px_40px_rgba(0,0,0,0.22)] border border-white/70 text-gray-900 transition-all duration-300"
        id={id || `${idPrefix}-reg-form`}
      >
        {formSubmitted ? (
          <div className="py-5 px-1 text-center animate-in fade-in zoom-in duration-300">
            <div className="w-10 h-10 bg-[#437e43] text-white rounded-full flex items-center justify-center mx-auto mb-2.5 shadow-md">
              <Check className="w-5 h-5 stroke-[2.5]" />
            </div>
            <h3 className="text-sm font-bold text-gray-900 tracking-tight">
              Enquiry Submitted!
            </h3>
            <p className="text-[11px] font-semibold text-[#024b30] mt-1 bg-emerald-100/90 py-0.5 px-2.5 rounded-full inline-block">
              Ref ID: GLA-2026-ENQ
            </p>
            <p className="text-[11.5px] text-gray-700 mt-2 leading-relaxed">
              Thank you for showing interest in GLA Online. Our senior academic counselor will connect with you shortly.
            </p>
            {setFormSubmitted && (
              <button
                type="button"
                onClick={() => setFormSubmitted(false)}
                className="mt-3 px-3.5 py-1.5 bg-[#437e43] hover:bg-[#386b38] text-white text-xs font-bold rounded-md cursor-pointer transition-colors shadow-xs"
              >
                Submit Another Enquiry
              </button>
            )}
          </div>
        ) : (
          <form onSubmit={handleFormSubmit} className="space-y-1.5 sm:space-y-2" id={`${idPrefix}-admission-form`}>
            {formError && (
              <div className="p-2 bg-red-100/95 border border-red-300 text-red-800 text-[11px] rounded-md font-medium text-center">
                {formError}
              </div>
            )}
            <input
              type="text"
              name="website"
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
              value={formData.website || ''}
              onChange={handleFormChange}
              className="hidden"
            />
            {/* Field 1: Name */}
            <div>
              <input
                type="text"
                name="name"
                id={`${idPrefix}-form-name`}
                required
                aria-label="Full Name"
                placeholder="Name"
                value={formData.name}
                onChange={handleFormChange}
                className="w-full h-[32px] xl:h-[34px] px-2.5 xl:px-3 bg-white text-gray-900 placeholder-gray-500 text-[12px] xl:text-[12.5px] rounded-md border border-gray-300 focus:outline-none focus:ring-1.5 focus:ring-[#437e43] focus:border-[#437e43] shadow-2xs transition-colors"
              />
            </div>

            {/* Field 2: Email Address */}
            <div>
              <input
                type="email"
                name="email"
                id={`${idPrefix}-form-email`}
                required
                aria-label="Email Address"
                placeholder="Email Address"
                value={formData.email}
                onChange={handleFormChange}
                className="w-full h-[32px] xl:h-[34px] px-2.5 xl:px-3 bg-white text-gray-900 placeholder-gray-500 text-[12px] xl:text-[12.5px] rounded-md border border-gray-300 focus:outline-none focus:ring-1.5 focus:ring-[#437e43] focus:border-[#437e43] shadow-2xs transition-colors"
              />
            </div>

            {/* Field 3: Mobile Number */}
            <div>
              <input
                type="tel"
                name="phone"
                id={`${idPrefix}-form-phone`}
                required
                aria-label="Mobile Number"
                pattern="[0-9+\-\s()]{10,16}"
                title="Please enter a valid 10-digit mobile number"
                placeholder="Mobile Number"
                value={formData.phone}
                onChange={handleFormChange}
                className="w-full h-[32px] xl:h-[34px] px-2.5 xl:px-3 bg-white text-gray-900 placeholder-gray-500 text-[12px] xl:text-[12.5px] rounded-md border border-gray-300 focus:outline-none focus:ring-1.5 focus:ring-[#437e43] focus:border-[#437e43] shadow-2xs transition-colors"
              />
            </div>

            {/* Field 4: Select State */}
            <div className="relative">
              <select
                name="state"
                id={`${idPrefix}-form-state`}
                required
                aria-label="Select State"
                value={formData.state}
                onChange={handleFormChange}
                className="w-full h-[32px] xl:h-[34px] px-2.5 xl:px-3 pr-8 bg-white text-gray-900 text-[12px] xl:text-[12.5px] rounded-md border border-gray-300 focus:outline-none focus:ring-1.5 focus:ring-[#437e43] focus:border-[#437e43] shadow-2xs cursor-pointer appearance-none"
              >
                <option value="" disabled className="text-gray-400">Select State</option>
                {states.map((item, idx) => (
                  <option key={idx} value={item} className="text-gray-900">{item}</option>
                ))}
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-gray-500 pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2" />
            </div>

            {/* Field 6: Select City */}
            <div className="relative">
              <select
                name="city"
                id={`${idPrefix}-form-city`}
                required
                aria-label="Select City"
                value={formData.city}
                onChange={handleFormChange}
                className="w-full h-[32px] xl:h-[34px] px-2.5 xl:px-3 pr-8 bg-white text-gray-900 text-[12px] xl:text-[12.5px] rounded-md border border-gray-300 focus:outline-none focus:ring-1.5 focus:ring-[#437e43] focus:border-[#437e43] shadow-2xs cursor-pointer appearance-none"
              >
                <option value="" disabled className="text-gray-400">Select City</option>
                {cities.map((item, idx) => (
                  <option key={idx} value={item} className="text-gray-900">{item}</option>
                ))}
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-gray-500 pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2" />
            </div>

            {/* Field 7: Select Program */}
            <div className="relative">
              <select
                name="program"
                id={`${idPrefix}-form-program`}
                required
                aria-label="Select Program"
                value={formData.program}
                onChange={handleFormChange}
                className="w-full h-[32px] xl:h-[34px] px-2.5 xl:px-3 pr-8 bg-white text-gray-900 text-[12px] xl:text-[12.5px] rounded-md border border-gray-300 focus:outline-none focus:ring-1.5 focus:ring-[#437e43] focus:border-[#437e43] shadow-2xs cursor-pointer appearance-none"
              >
                <option value="" disabled className="text-gray-400">Select Program</option>
                {programs.map((item, idx) => (
                  <option key={idx} value={item} className="text-gray-900">{item}</option>
                ))}
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-gray-500 pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2" />
            </div>

            {/* Field 8: Checkbox Consent */}
            <div className="flex items-center gap-2 pt-0.5">
              <input
                type="checkbox"
                id={`${idPrefix}-allow-contact`}
                name="allowContact"
                required
                checked={formData.allowContact}
                onChange={handleFormChange}
                className="w-3.5 h-3.5 text-[#437e43] bg-white border-gray-300 rounded focus:ring-[#437e43] cursor-pointer accent-[#437e43]"
              />
              <label
                htmlFor={`${idPrefix}-allow-contact`}
                className="text-[11px] xl:text-[11.5px] text-gray-800 font-medium cursor-pointer select-none leading-tight"
              >
                I allow GLA Online to Contact Me.
              </label>
            </div>

            {/* Field 9: Submit Button */}
            <div className="pt-0.5">
              <button
                type="submit"
                disabled={isSubmitting}
                id={`${idPrefix}-form-submit-button`}
                className="w-full h-[36px] xl:h-[38px] bg-[#437e43] hover:bg-[#386b38] active:scale-[0.99] text-white font-bold text-[13px] xl:text-[13.5px] rounded-md shadow-sm transition-all cursor-pointer flex items-center justify-center tracking-wide"
              >
                {isSubmitting ? (
                  <span className="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <span>Submit</span>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

export default function Hero({ onApply, onNavigate }) {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [mountedSlides, setMountedSlides] = useState(() => new Set([0]));
  const [isFormVisible, setIsFormVisible] = useState(true);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    state: '',
    city: '',
    program: '',
    allowContact: true,
    website: '',
  });
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  // 5 Official slides - starting with banner 1 (matching official portal layout)
  const slides = [
    {
      id: 1,
      image: '/gla_banner_1.webp',
      alt: 'GLA Online - Secure Your Future, Upgrade Your Skills with India’s Most Affordable Education Hub',
      title: 'Secure Your Future, Upgrade Your Skills',
      tagline: "With India's Most Affordable Education Hub!",
      bgGradient: 'linear-gradient(135deg, #171f3e 0%, #1d294c 100%)',
      leftCrop: 0.06,
      visibleFraction: 0.67,
    },
    {
      id: 2,
      image: '/gla_banner_2.webp',
      alt: 'GLA Online - From Learning to Earning, 100% Placement Assistance',
      title: 'From Learning to Earning',
      tagline: '100% Placement Assistance',
      bgGradient: 'linear-gradient(135deg, #133154 0%, #01254d 100%)',
      leftCrop: 0,
      visibleFraction: 0.75,
    },
    {
      id: 3,
      image: '/gla_banner_3.webp',
      alt: 'GLA Online - NAAC A+ Accredited and UGC-DEB Entitled Online Degrees',
      title: 'Accredited & Recognized',
      tagline: 'NAAC A+ & UGC-DEB Entitled',
      bgGradient: 'linear-gradient(135deg, #044e1a 0%, #156430 100%)',
      leftCrop: 0.08,
      visibleFraction: 0.71,
    },
    {
      id: 4,
      image: '/gla_banner_4.webp',
      alt: 'GLA Online - Top Corporate Recruiters & Global Career Opportunities',
      title: 'Top Corporate Recruiters',
      tagline: 'Global Career Opportunities',
      bgGradient: 'linear-gradient(135deg, #09353d 0%, #345b60 100%)',
      leftCrop: 0.03,
      visibleFraction: 0.65,
    },
    {
      id: 5,
      image: '/gla_banner_7.webp',
      alt: 'GLA Online - #GharSeGlobal World-Class Education',
      title: '#GharSeGlobal',
      tagline: 'Empowering Careers Worldwide',
      bgGradient: 'linear-gradient(135deg, #040914 0%, #010308 100%)',
      leftCrop: 0,
      visibleFraction: 0.71,
    },
  ];

  const totalSlides = slides.length;
  const activeSlide = slides[currentSlide] || slides[0];

  useEffect(() => {
    const preloadTimer = setTimeout(() => {
      setMountedSlides((prev) => {
        const nextIdx = (currentSlide + 1) % totalSlides;
        if (prev.has(currentSlide) && prev.has(nextIdx)) return prev;
        const updated = new Set(prev);
        updated.add(currentSlide);
        updated.add(nextIdx);
        return updated;
      });
    }, 1800);
    return () => clearTimeout(preloadTimer);
  }, [currentSlide, totalSlides]);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => {
        const next = (prev + 1) % totalSlides;
        setMountedSlides((s) => {
          if (s.has(next)) return s;
          const updated = new Set(s);
          updated.add(next);
          return updated;
        });
        return next;
      });
    }, 7000);
    return () => clearInterval(timer);
  }, [totalSlides]);

  const handleFormChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setFormError('');
    try {
      const res = await dispatchLeadSubmission({
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        state: formData.state,
        city: formData.city,
        program: formData.program,
        source: 'Hero Header Admission Form',
        website: formData.website,
      });
      if (res && res.success === false) {
        throw new Error(res.error || 'Submission failed');
      }
      setFormSubmitted(true);
      setTimeout(() => {
        setFormSubmitted(false);
        setFormData({
          name: '',
          email: '',
          phone: '',
          state: '',
          city: '',
          program: '',
          allowContact: true,
          website: '',
        });
      }, 6000);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to submit enquiry. Please try again.';
      setFormError(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const states = [
    'Uttar Pradesh',
    'Delhi NCR',
    'Maharashtra',
    'Karnataka',
    'Bihar',
    'Madhya Pradesh',
    'Rajasthan',
    'West Bengal',
    'Gujarat',
    'Tamil Nadu',
    'Haryana',
    'Punjab',
  ];

  const cities = [
    'Mathura',
    'Agra',
    'Delhi',
    'Noida',
    'Gurugram',
    'Lucknow',
    'Kanpur',
    'Mumbai',
    'Bengaluru',
    'Patna',
    'Jaipur',
    'Varanasi',
  ];

  const programs = [
    'Online MBA (Master of Business Administration)',
    'Online MCA (Master of Computer Applications)',
    'Online BBA (Bachelor of Business Administration)',
    'Online BCA (Bachelor of Computer Applications)',
    'Online B.Com (Honours)',
  ];

  return (
    <section
      className={`relative w-full overflow-hidden bg-[#0F2344] transition-all duration-700 ${
        !isFormVisible ? 'form-collapsed' : ''
      }`}
      style={{ position: 'relative', background: activeSlide.bgGradient }}
      id="hero-section"
      aria-label="GLA University Online Official Banner and Admissions Enquiry"
    >
      {/* Subtle top readability gradient behind transparent desktop navbar */}
      <div
        className="hidden min-[1025px]:block absolute top-0 left-0 right-0 h-[108px] bg-gradient-to-b from-black/25 to-transparent pointer-events-none z-[5]"
        aria-hidden="true"
      />

      <div
        className="relative w-full max-w-[1620px] mx-auto hero-banner-container min-h-0 min-[1025px]:min-h-[495px] xl:min-h-[530px] 2xl:min-h-[585px] flex flex-col justify-between overflow-hidden"
        style={{ position: 'relative' }}
      >
        <h1 className="sr-only">
          GLA Online University — UGC Entitled &amp; NAAC A+ Accredited Online Degree Programs (MBA, MCA, BBA, BCA, B.Com)
        </h1>
        {/* Full-bleed Background Slide Stage (Desktop: dynamically framed so content ends cleanly right beside the Apply Form with zero gap & zero overlap) */}
        <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
          {slides.map((slide, idx) => {
            const isActive = idx === currentSlide;
            if (!isActive && !mountedSlides.has(idx)) {
              return null;
            }
            return (
              <div
                key={slide.id}
                className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
                  isActive ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
                }`}
              >
                <div
                  className="w-full h-full home-hero-slide-frame"
                  style={{
                    '--left-crop': slide.leftCrop,
                    '--visible-fraction': slide.visibleFraction,
                  }}
                >
                  <img
                    src={slide.image}
                    alt={slide.alt}
                    width={1620}
                    height={585}
                    className="w-full h-full hero-banner-img select-none transition-opacity duration-700"
                    loading={idx === 0 ? 'eager' : 'lazy'}
                    fetchPriority={idx === 0 ? 'high' : 'low'}
                    decoding={idx === 0 ? 'sync' : 'async'}
                  />
                </div>
                <div className="sr-only">
                  <h2>{slide.title}</h2>
                  <p>{slide.tagline}</p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Foreground Content Container: Right-aligned Apply Form + Bottom-left Carousel Dots */}
        <div className="relative z-10 w-full h-full flex-1 flex flex-col justify-end min-[1025px]:justify-between pt-0 min-[1025px]:pt-[92px] xl:pt-[98px] pb-2 sm:pb-3 min-[1025px]:pb-4 pl-4 sm:pl-6 min-[1025px]:pl-8 pr-3 sm:pr-4 min-[1025px]:pr-4 xl:pr-5 pointer-events-none">
          <div className="flex-1 flex items-center justify-end w-full">
            {isFormVisible ? (
              <div className="hidden min-[1025px]:flex hero-desktop-form shrink-0 w-[295px] xl:w-[315px] ml-auto pointer-events-auto">
                <div className="w-full">
                  <EnquiryForm
                    containerId="enquiry-form-container"
                    id="reg-form"
                    formData={formData}
                    handleFormChange={handleFormChange}
                    handleFormSubmit={handleFormSubmit}
                    isSubmitting={isSubmitting}
                    formSubmitted={formSubmitted}
                    setFormSubmitted={setFormSubmitted}
                    formError={formError}
                    states={states}
                    cities={cities}
                    programs={programs}
                    idPrefix="hero"
                  />
                </div>
              </div>
            ) : (
              <div className="hidden min-[1025px]:flex hero-desktop-form shrink-0 self-start ml-auto mt-2 pointer-events-auto">
                <button
                  type="button"
                  onClick={() => setIsFormVisible(true)}
                  className="flex items-center gap-1.5 bg-[#437e43] hover:bg-[#386b38] text-white text-[13px] font-bold py-2.5 px-3.5 rounded-l-xl shadow-xl cursor-pointer transition-all hover:pr-5"
                  title="Open Enquiry Form"
                  aria-label="Open Enquiry Form"
                >
                  <Send className="w-4 h-4" />
                  <span>Enquire Now</span>
                </button>
              </div>
            )}
          </div>

          {/* Carousel Pagination Dots */}
          <div
            className="flex items-center gap-2 sm:gap-2.5 z-20 pt-1 min-[1025px]:pt-0 pointer-events-auto"
            id="hero-carousel-pagination"
            role="tablist"
            aria-label="Carousel pagination"
          >
            {slides.map((_, idx) => {
              const isActive = idx === currentSlide;
              return (
                <button
                  key={idx}
                  onClick={() => setCurrentSlide(idx)}
                  aria-label={`Switch to slide ${idx + 1}`}
                  role="tab"
                  aria-selected={isActive}
                  className={`transition-all duration-300 cursor-pointer rounded-full ${
                    isActive
                      ? 'w-2.5 h-2.5 sm:w-3 sm:h-3 bg-[#FFC20E] ring-2 ring-[#FFC20E]/50 shadow-md scale-110'
                      : 'w-2 h-2 sm:w-2.5 sm:h-2.5 bg-white/60 border border-black/20 hover:bg-[#FFC20E]/80'
                  }`}
                />
              );
            })}
          </div>
        </div>
      </div>

      {/* Mobile & Tablet Enquiry Form section below banner so banner image is 100% clean and visible */}
      <div className="min-[1025px]:hidden hero-mobile-form w-full bg-[#0F2344] py-6 sm:py-8 px-4 flex flex-col items-center justify-center border-t border-white/10">
        <div className="w-full max-w-[360px] md:max-w-[460px] mb-3.5 text-center">
          <span className="inline-block bg-[#FFC20E] text-[#0F2344] text-[11px] font-extrabold uppercase px-2.5 py-0.5 rounded tracking-wide mb-1.5">
            Admissions Open 2026-27
          </span>
          <h2 className="text-white text-base sm:text-lg font-bold">Quick Admission Enquiry</h2>
          <p className="text-gray-300 text-xs sm:text-[13px] mt-0.5">UGC &amp; NAAC A+ Accredited Online Degree Programs</p>
        </div>
        <EnquiryForm
          className="w-full max-w-[360px] md:max-w-[460px]"
          formData={formData}
          handleFormChange={handleFormChange}
          handleFormSubmit={handleFormSubmit}
          isSubmitting={isSubmitting}
          formSubmitted={formSubmitted}
          setFormSubmitted={setFormSubmitted}
          formError={formError}
          states={states}
          cities={cities}
          programs={programs}
          idPrefix="hero-mobile"
        />
      </div>
    </section>
  );
}
