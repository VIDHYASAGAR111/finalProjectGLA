import React, { useState, useEffect } from 'react';
import {
  Calendar,
  ShieldCheck,
  CheckCircle2,
  Clock,
  Award,
  ChevronRight,
  BookOpen,
  ArrowRight,
  GraduationCap,
  Download,
  Check,
  ChevronDown,
  Sparkles,
  Users,
  Lightbulb,
  Building2,
  Target,
  ExternalLink,
  ZoomIn,
  X,
  FileCheck,
  HelpCircle,
  Plus,
  Minus
} from 'lucide-react';
import { programsData } from '../data/programs.js';
import Accordion from '../components/common/Accordion.js';
import { dispatchLeadSubmission } from '../lib/constants.js';

export default function ProgramDetailPage({ programSlug, onNavigate, onOpenApply }) {
  // Find current program by slug or id
  const program =
    programsData.find(
      (p) =>
        p.slug === programSlug ||
        p.id === programSlug ||
        (p.aliases && p.aliases.includes(programSlug)) ||
        (programSlug && programSlug.includes('bcom') && (p.slug === 'online-bcom-hons' || p.id === 'online-bcom')) ||
        (programSlug && programSlug.includes('mba') && p.slug === 'online-mba') ||
        (programSlug && programSlug.includes('mca') && p.slug === 'online-mca') ||
        (programSlug && programSlug.includes('bba') && p.slug === 'online-bba') ||
        (programSlug && programSlug.includes('bca') && p.slug === 'online-bca')
    ) || programsData.find((p) => p.id === 'online-bcom') || programsData[0];

  // Lead inquiry form state
  const [formState, setFormState] = useState({
    name: '',
    email: '',
    mobile: '',
    altMobile: '',
    state: '',
    city: '',
    program: program.shortName || 'MBA',
    allowContact: true,
    website: ''
  });
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  // Success / Certificate preview state (Image 2)
  const [activeCertificateTab, setActiveCertificateTab] = useState('degree'); // 'degree' | 'marksheet'
  const [isCertificateModalOpen, setIsCertificateModalOpen] = useState(false);

  // Specialization modal / detail state
  const [selectedSpecialization, setSelectedSpecialization] = useState(null);

  // Active logo carousel index
  const [activeLogoDot, setActiveLogoDot] = useState(4); // Default highlighted 5th dot matching Image 1
  const [openFaqIndex, setOpenFaqIndex] = useState(0); // 1st question open by default matching image

  // Other programs for footer recommendations
  const otherPrograms = programsData.filter((p) => p.id !== program.id);

  // Scroll to top on slug change
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setFormState((prev) => ({
      ...prev,
      program: program.shortName || 'MBA'
    }));
  }, [program.slug, program.shortName]);

  // Close Certificate / Specialization modals with Escape key
  useEffect(() => {
    if (!isCertificateModalOpen && !selectedSpecialization) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setIsCertificateModalOpen(false);
        setSelectedSpecialization(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isCertificateModalOpen, selectedSpecialization]);

  const handleInputChange = (field, value) => {
    setFormState((prev) => ({
      ...prev,
      [field]: value
    }));
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setFormError('');
    try {
      const res = await dispatchLeadSubmission({
        name: formState.name,
        email: formState.email,
        phone: formState.mobile,
        whatsapp: formState.altMobile || formState.mobile,
        state: formState.state,
        city: formState.city,
        program: program.title || program.shortName || 'Online Degree Program',
        source: `Program Page - ${program.shortName || 'Degree'} Admission Form`,
        website: formState.website
      });
      if (res && res.success === false) {
        throw new Error(res.error || 'Submission failed');
      }
      setFormSubmitted(true);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to submit your enquiry. Please try again.';
      setFormError(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Indian States & representative cities
  const indianStates = [
    'Uttar Pradesh',
    'Delhi NCR',
    'Maharashtra',
    'Karnataka',
    'Rajasthan',
    'Haryana',
    'Madhya Pradesh',
    'Bihar',
    'West Bengal',
    'Gujarat',
    'Punjab',
    'Uttarakhand',
    'Jharkhand',
    'Telangana',
    'Tamil Nadu',
    'Other'
  ];

  const stateCities = {
    'Uttar Pradesh': ['Mathura', 'Agra', 'Lucknow', 'Noida', 'Ghaziabad', 'Kanpur', 'Varanasi', 'Prayagraj'],
    'Delhi NCR': ['New Delhi', 'South Delhi', 'Gurugram', 'Faridabad', 'Noida', 'Greater Noida'],
    Maharashtra: ['Mumbai', 'Pune', 'Nagpur', 'Thane', 'Nashik'],
    Karnataka: ['Bengaluru', 'Mysuru', 'Mangaluru', 'Hubballi'],
    Rajasthan: ['Jaipur', 'Jodhpur', 'Udaipur', 'Kota', 'Ajmer'],
    Haryana: ['Gurugram', 'Faridabad', 'Panipat', 'Ambala', 'Karnal'],
    'Madhya Pradesh': ['Bhopal', 'Indore', 'Gwalior', 'Jabalpur'],
    Bihar: ['Patna', 'Gaya', 'Bhagalpur', 'Muzaffarpur']
  };

  const currentCities = formState.state && stateCities[formState.state]
    ? stateCities[formState.state]
    : ['Select City', 'Major City / District'];

  // Accreditation logos matching Image 1 bottom bar
  const accreditations = [
    {
      id: 'naac-council',
      name: 'National Assessment and Accreditation Council',
      img: '/accreditations/naac-council.webp',
      sub: 'National Assessment and Accreditation Council'
    },
    {
      id: 'aicte',
      name: 'All India Council for Technical Education',
      img: '/accreditations/aicte.webp',
      sub: 'All India Council for Technical Education'
    },
    {
      id: 'nirf',
      name: 'Ranked by NIRF: A Testament to Excellence',
      img: '/accreditations/nirf-testament.webp',
      sub: 'Ranked by NIRF: A Testament to Excellence'
    },
    {
      id: 'naac-mark',
      name: 'Accredited by NAAC: A Mark of Excellence',
      img: '/accreditations/naac-mark.webp',
      sub: 'Accredited by NAAC: A Mark of Excellence'
    },
    {
      id: 'the-times',
      name: 'Accredited by Times Higher Education',
      img: '/accreditations/the-times.webp',
      sub: 'Accredited by Times Higher Education'
    },
    {
      id: 'ugc',
      name: 'University Grants Commission',
      img: '/accreditations/ugc-commission.webp',
      sub: 'Entitled by University Grants Commission'
    },
    {
      id: 'wes',
      name: 'World Education Services (USA & Canada)',
      img: '/accreditations/wes-recognizes.webp',
      sub: 'WES Recognizes GLA Online'
    },
    {
      id: 'iacbe',
      name: 'Accredited by IACBE (USA)',
      img: '/accreditations/iacbe.webp',
      sub: 'Accredited by IACBE (USA)'
    }
  ];

  // Pedagogy 4 Pillars (Section 3 of official page)
  const pedagogyPillars = [
    {
      title: 'Co-Creation',
      icon: Users,
      desc: 'Designed in collaboration with industry leaders, management professionals, and academicians to ensure your learning is aligned with the latest business practices and employer expectations.'
    },
    {
      title: 'Innovation',
      icon: Lightbulb,
      desc: `${program.shortName || 'MBA'} by GLA Online integrates emerging trends in finance, marketing analytics, digital transformation, and leadership - equipping you with the skills and tools to drive innovation in today’s corporate world.`
    },
    {
      title: 'Strong Foundation',
      icon: Building2,
      desc: 'Master the principles of business strategy, organizational behavior, operations, marketing, finance, and HR management to build a solid and versatile knowledge base.'
    },
    {
      title: 'Career-Driven Focus',
      icon: Target,
      desc: 'Get placement support, career counseling, and mentorship for leadership roles across sectors like banking, IT, marketing, HR, consulting, and more such domains.'
    }
  ];

  // Official FAQ questions matching image and glaonline.com
  const officialFaqs = [
    {
      title: `Is the ${program.shortName || 'Online MBA'} degree from GLA Online University UGC/AIU approved and valid?`,
      content: `Yes. The online MBA from GLA Online University is offered through the online mode under proper recognition, ensuring the degree is valid for employment, further studies and government examinations.`
    },
    {
      title: `What is the eligibility for the ${program.shortName || 'Online MBA'} program at GLA Online University?`,
      content: `Candidates must have completed their graduation or bachelor's degree in any discipline from a recognised university or institute to be eligible for the ${program.shortName || 'Online MBA'} program. Final year students awaiting results are also eligible to apply.`
    },
    {
      title: `What is the duration of the ${program.shortName || 'Online MBA'} program at GLA Online University?`,
      content: `The duration of the ${program.shortName || 'Online MBA'} program at GLA Online University is 2 years, systematically divided into four semesters, enabling structured learning alongside professional commitments.`
    },
    {
      title: `What specializations are available in the ${program.shortName || 'Online MBA'} at GLA Online University?`,
      content: `GLA Online offers top industry-relevant specializations including Marketing Management, Financial Management, Human Resource Management, Business Analytics, Supply Chain Management, Operations Management, Banking & Insurance, and Information Technology.`
    },
    {
      title: `How does the ${program.shortName || 'Online MBA'} program support flexible learning for working professionals?`,
      content: `The program provides 100% online flexibility through recorded video lectures, live weekend masterclasses by renowned faculty and industry leaders, 24x7 LMS access, and AI-proctored online weekend examinations.`
    },
    {
      title: `Does GLA Online University provide placement assistance for ${program.shortName || 'Online MBA'} students?`,
      content: `Yes, GLA Online University has a dedicated Corporate Relations and Career Advisory cell providing resume enhancement, mock interviews, leadership workshops, and access to 500+ top hiring partners including Amazon, Microsoft, Deloitte, Capgemini, and HDFC Bank.`
    }
  ];

  // Inject Course, BreadcrumbList & FAQPage structured data for each program page
  useEffect(() => {
    try {
      const origin = window.location.origin || '';
      const canonicalUrl = `${origin}/program/${program.slug}`;
      const jsonLd = {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'Course',
            name: program.title,
            description: program.description,
            url: canonicalUrl,
            provider: {
              '@type': 'EducationalOrganization',
              name: 'GLA Online University',
              sameAs: origin || undefined,
            },
            educationalCredentialAwarded: `${program.level || 'Degree'} (${program.shortName || program.title})`,
            timeRequired: program.duration,
            offers: program.fees?.totalFee
              ? {
                  '@type': 'Offer',
                  price: String(program.fees.totalFee),
                  priceCurrency: 'INR',
                  category: 'Online Degree Tuition',
                }
              : undefined,
          },
          {
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Home', item: `${origin}/` },
              { '@type': 'ListItem', position: 2, name: 'Programs', item: `${origin}/program` },
              { '@type': 'ListItem', position: 3, name: program.title, item: canonicalUrl },
            ],
          },
          {
            '@type': 'FAQPage',
            mainEntity: officialFaqs.map((item) => ({
              '@type': 'Question',
              name: item.title,
              acceptedAnswer: { '@type': 'Answer', text: item.content },
            })),
          },
        ],
      };
      const script = document.createElement('script');
      script.type = 'application/ld+json';
      script.id = 'gla-program-schema-ld';
      script.text = JSON.stringify(jsonLd);
      const existing = document.getElementById('gla-program-schema-ld');
      if (existing) existing.remove();
      document.head.appendChild(script);
      return () => {
        const el = document.getElementById('gla-program-schema-ld');
        if (el) el.remove();
      };
    } catch {
      // Ignore schema injection errors
    }
  }, [program.slug, program.title, program.description, program.duration, program.level, program.shortName]);

  // Top corporate recruiters list
  const recruiters = [
    { name: 'Amazon', img: '/recruiters_gla/recruiters-1.png' },
    { name: 'Microsoft', img: '/recruiters_gla/recruiters-2.png' },
    { name: 'Google', img: '/recruiters_gla/recruiters-3.png' },
    { name: 'Deloitte', img: '/recruiters_gla/recruiters-4.png' },
    { name: 'HDFC Bank', img: '/recruiters_gla/recruiters-5.png' },
    { name: 'ICICI Bank', img: '/recruiters_gla/recruiters-6.png' },
    { name: 'TCS', img: '/recruiters_gla/recruiters-7.png' },
    { name: 'Infosys', img: '/recruiters_gla/recruiters-8.png' },
    { name: 'Wipro', img: '/recruiters_gla/recruiters-12.png' },
    { name: 'Accenture', img: '/recruiters_gla/rct-1.webp' },
    { name: 'LG Electronics', img: '/recruiters_gla/rct-5.webp' },
    { name: 'Capgemini', img: '/recruiters_gla/rct-11.webp' }
  ];

  // Official banner image + safe framing & exact color background for each program
  const getProgramHeroConfig = (slug) => {
    switch (slug) {
      case 'online-bcom':
      case 'online-bcom-hons':
        return {
          image: '/courses/online-bcom-hero.webp',
          bgGradient: 'linear-gradient(135deg, #0d5b2d 0%, #166a35 100%)',
          mobileBg: '#116131',
          leftCrop: 0,
          visibleFraction: 0.80,
        };
      case 'online-mba':
        return {
          image: '/courses/online-mba-hero-girl.webp',
          bgGradient: 'linear-gradient(135deg, #165930 0%, #1d6b38 100%)',
          mobileBg: '#196134',
          leftCrop: 0.05,
          visibleFraction: 0.74,
        };
      case 'online-mca':
        return {
          image: '/courses/online-mca-hero.webp',
          bgGradient: 'linear-gradient(135deg, #0f2947 0%, #173a5e 100%)',
          mobileBg: '#133253',
          leftCrop: 0,
          visibleFraction: 0.78,
        };
      case 'online-bba':
        return {
          image: '/courses/online-bba-hero.webp',
          bgGradient: 'linear-gradient(135deg, #2b545a 0%, #376268 100%)',
          mobileBg: '#315b61',
          leftCrop: 0,
          visibleFraction: 0.80,
        };
      case 'online-bca':
        return {
          image: '/courses/online-bca-hero.webp',
          bgGradient: 'linear-gradient(135deg, #4b7063 0%, #5a7f71 100%)',
          mobileBg: '#527769',
          leftCrop: 0,
          visibleFraction: 0.78,
        };
      default:
        if (slug && slug.includes('bcom')) {
          return {
            image: '/courses/online-bcom-hero.webp',
            bgGradient: 'linear-gradient(135deg, #0d5b2d 0%, #166a35 100%)',
            mobileBg: '#116131',
            leftCrop: 0,
            visibleFraction: 0.80,
          };
        }
        return {
          image: program?.bannerImage || '/courses/online-mba-hero-girl.webp',
          bgGradient: 'linear-gradient(135deg, #165930 0%, #1d6b38 100%)',
          mobileBg: '#196134',
          leftCrop: 0.05,
          visibleFraction: 0.74,
        };
    }
  };

  const heroConfig = getProgramHeroConfig(program.slug);

  const renderInquiryForm = () => (
    <div
      id="admission-inquiry-card"
      className="w-full bg-white/85 backdrop-blur-md rounded-2xl p-3.5 sm:p-4 shadow-[0_12px_40px_rgba(0,0,0,0.22)] border border-white/70 text-gray-900"
    >
      {formSubmitted ? (
        <div className="py-7 text-center space-y-3 bg-white/95 rounded-xl p-5 shadow-sm">
          <div className="w-12 h-12 rounded-full bg-[#186434] text-[#F9CE3A] flex items-center justify-center mx-auto">
            <Check className="w-7 h-7 stroke-[3]" />
          </div>
          <h3 className="text-lg font-black text-[#186434]">
            Application Received!
          </h3>
          <p className="text-xs text-gray-700 leading-relaxed">
            Thank you, <strong>{formState.name}</strong>. A dedicated GLA Online academic advisor will contact you on <strong>{formState.mobile}</strong> shortly.
          </p>
          <button
            type="button"
            onClick={() => setFormSubmitted(false)}
            className="text-xs text-[#186434] font-bold underline hover:text-[#0b4224] pt-2 cursor-pointer"
          >
            Submit Another Inquiry
          </button>
        </div>
      ) : (
        <form onSubmit={handleFormSubmit} className="space-y-1.5 sm:space-y-2">
          <input
            type="text"
            name="website"
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            value={formState.website}
            onChange={(e) => handleInputChange('website', e.target.value)}
            className="hidden"
          />
          {formError && (
            <div className="p-2 bg-red-100 border border-red-300 text-red-800 text-[11px] rounded-md font-medium text-center">
              {formError}
            </div>
          )}
          {/* Name */}
          <div>
            <input
              type="text"
              required
              aria-label="Full Name"
              placeholder="Name"
              value={formState.name}
              onChange={(e) => handleInputChange('name', e.target.value)}
              className="w-full h-[33px] xl:h-[35px] bg-white text-gray-900 placeholder-gray-500 rounded-md px-3 text-xs xl:text-[13px] border border-gray-300 outline-none focus:ring-1 focus:ring-[#186434] shadow-2xs"
            />
          </div>

          {/* Email */}
          <div>
            <input
              type="email"
              required
              aria-label="Email Address"
              placeholder="Email Address"
              value={formState.email}
              onChange={(e) => handleInputChange('email', e.target.value)}
              className="w-full h-[33px] xl:h-[35px] bg-white text-gray-900 placeholder-gray-500 rounded-md px-3 text-xs xl:text-[13px] border border-gray-300 outline-none focus:ring-1 focus:ring-[#186434] shadow-2xs"
            />
          </div>

          {/* Mobile Number */}
          <div>
            <input
              type="tel"
              required
              aria-label="Mobile Number"
              pattern="[0-9+\-\s()]{10,16}"
              title="Please enter a valid 10-digit mobile number"
              placeholder="Mobile Number"
              value={formState.mobile}
              onChange={(e) => handleInputChange('mobile', e.target.value)}
              className="w-full h-[33px] xl:h-[35px] bg-white text-gray-900 placeholder-gray-500 rounded-md px-3 text-xs xl:text-[13px] border border-gray-300 outline-none focus:ring-1 focus:ring-[#186434] shadow-2xs"
            />
          </div>

          {/* Alternate Mobile No */}
          <div>
            <input
              type="tel"
              aria-label="Alternate Mobile Number"
              placeholder="Alternate Mobile No"
              value={formState.altMobile}
              onChange={(e) => handleInputChange('altMobile', e.target.value)}
              className="w-full h-[33px] xl:h-[35px] bg-white text-gray-900 placeholder-gray-500 rounded-md px-3 text-xs xl:text-[13px] border border-gray-300 outline-none focus:ring-1 focus:ring-[#186434] shadow-2xs"
            />
          </div>

          {/* Select State */}
          <div>
            <select
              required
              aria-label="Select State"
              value={formState.state}
              onChange={(e) => handleInputChange('state', e.target.value)}
              className="w-full h-[33px] xl:h-[35px] bg-white text-gray-700 rounded-md px-2.5 text-xs xl:text-[13px] border border-gray-300 outline-none focus:ring-1 focus:ring-[#186434] shadow-2xs cursor-pointer"
            >
              <option value="">Select State</option>
              {indianStates.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>

          {/* Select City */}
          <div>
            <select
              required
              aria-label="Select City"
              value={formState.city}
              onChange={(e) => handleInputChange('city', e.target.value)}
              className="w-full h-[33px] xl:h-[35px] bg-white text-gray-700 rounded-md px-2.5 text-xs xl:text-[13px] border border-gray-300 outline-none focus:ring-1 focus:ring-[#186434] shadow-2xs cursor-pointer"
            >
              <option value="">Select City</option>
              {currentCities.map((ct) => (
                <option key={ct} value={ct}>
                  {ct}
                </option>
              ))}
            </select>
          </div>

          {/* Program Name */}
          <div>
            <input
              type="text"
              readOnly
              aria-label="Selected Program"
              value={program.shortName || 'MBA'}
              className="w-full h-[33px] xl:h-[35px] bg-[#e6ede7] text-gray-800 font-semibold rounded-md px-3 text-xs xl:text-[13px] border border-gray-300 outline-none cursor-not-allowed shadow-2xs"
            />
          </div>

          {/* Checkbox: I allow GLA Online to Contact Me. */}
          <div className="pt-0.5">
            <label className="flex items-start gap-2 text-[11px] xl:text-[11.5px] text-gray-900 font-medium cursor-pointer select-none leading-tight">
              <input
                type="checkbox"
                checked={formState.allowContact}
                onChange={(e) => handleInputChange('allowContact', e.target.checked)}
                className="mt-0.5 w-3.5 h-3.5 rounded text-[#186434] border-gray-400 focus:ring-[#186434] cursor-pointer"
              />
              <span>I allow GLA Online to Contact Me.</span>
            </label>
          </div>

          {/* Submit Button */}
          <div className="pt-0.5">
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full h-[36px] xl:h-[38px] bg-[#407a44] hover:bg-[#346738] disabled:opacity-75 active:scale-[0.99] text-white font-bold rounded-md text-xs xl:text-[13.5px] tracking-wide transition-all duration-200 shadow-sm cursor-pointer flex items-center justify-center gap-2"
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
  );

  return (
    <div className="bg-white min-h-screen text-gray-900 font-sans">
      {/* 1. HERO BANNER SECTION (Non-overlapping split stage so artwork & text stay 100% clear of Apply Form across all programs) */}
      <section
        id="program-hero-banner"
        style={{ background: heroConfig.bgGradient }}
        className="relative text-white w-full overflow-hidden"
      >
        <div className="relative w-full max-w-[1536px] mx-auto hero-banner-container program-hero-container min-h-0 min-[1025px]:min-h-[430px] xl:min-h-[515px] 2xl:min-h-[570px] flex items-center justify-end overflow-hidden">
          {/* Official High-Resolution Banner Graphic framed cleanly to the left of the Apply Form on desktop */}
          <div
            className="program-hero-stage"
            style={{
              '--left-crop': heroConfig.leftCrop,
              '--visible-fraction': heroConfig.visibleFraction,
            }}
          >
            <img
              src={heroConfig.image}
              alt={`${program.shortName || 'MBA'} - GLA University Online`}
              className="w-full h-full program-hero-img block select-none"
              fetchPriority="high"
              decoding="sync"
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = '/courses/online-mba-hero-girl.webp';
              }}
            />
          </div>

          {/* Inquiry Form (Desktop right column inside reserved non-overlapping zone, clear of floating Apply Now tab) */}
          <div className="hero-desktop-form relative z-20 ml-auto mr-10 xl:mr-12 my-4 xl:my-6 w-[295px] xl:w-[320px] shrink-0">
            {renderInquiryForm()}
          </div>
        </div>

        {/* Inquiry Form (Mobile & Tablet: centered right below banner graphic) */}
        <div
          style={{ backgroundColor: heroConfig.mobileBg }}
          className="hero-mobile-form px-4 pb-8 pt-3 justify-center"
        >
          <div className="w-full max-w-[360px] md:max-w-[460px]">
            {renderInquiryForm()}
          </div>
        </div>
      </section>

      {/* 2. ACCREDITATION LOGOS CAROUSEL / SLIDER BAR (Image 1 Bottom) */}
      <section
        id="program-accreditation-bar"
        className="bg-white border-y border-gray-200 py-4 sm:py-5 shadow-2xs"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-4 gap-4 sm:gap-6 items-center justify-between">
            {accreditations.slice(0, 4).map((acc, idx) => (
              <div
                key={acc.id}
                className="flex items-center gap-3 px-2 sm:px-3 border-r even:border-r-0 sm:even:border-r sm:last:border-r-0 border-gray-200/80"
              >
                <div className="w-12 h-12 sm:w-14 sm:h-14 shrink-0 flex items-center justify-center p-1 bg-white">
                  <img
                    src={acc.img}
                    alt={acc.name}
                    className="max-h-full max-w-full object-contain"
                    loading="lazy"
                  />
                </div>
                <p className="text-[11px] sm:text-xs text-gray-700 font-medium leading-tight line-clamp-2">
                  {acc.sub}
                </p>
              </div>
            ))}
          </div>

          {/* Carousel Pagination Dots (matching Image 1 with golden active dot) */}
          <div className="flex items-center justify-center gap-1.5 pt-4">
            {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((dot) => (
              <button
                key={dot}
                type="button"
                onClick={() => setActiveLogoDot(dot)}
                className={`w-2 h-2 rounded-full transition-all duration-200 cursor-pointer ${
                  dot === activeLogoDot
                    ? 'bg-[#F9CE3A] w-2.5 h-2.5 scale-110'
                    : 'bg-gray-300 hover:bg-gray-400'
                }`}
                aria-label={`Go to slide ${dot + 1}`}
              />
            ))}
          </div>
        </div>
      </section>

      {/* 3. PROGRAM TITLE HEADER BAR */}
      <section className="bg-[#f8fafc] border-b border-gray-200 py-6 sm:py-8 text-center">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold font-heading text-gray-900 tracking-tight">
            {program.shortName || 'Online MBA'} - {program.title}
          </h1>
          <p className="text-xs sm:text-sm text-gray-500 mt-1">
            UGC-Entitled &amp; NAAC A+ Accredited Master’s Degree by GLA University, Mathura
          </p>
        </div>
      </section>

      {/* 4. PEDAGOGY 4 PILLARS (Official yellow_bg section from glaonline.com) */}
      <section className="bg-[#fef9e8] border-b border-[#faeebf] py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {pedagogyPillars.map((pillar, idx) => {
              const IconComp = pillar.icon;
              return (
                <div
                  key={idx}
                  className="bg-white rounded-xl p-6 border border-amber-200 shadow-xs hover:shadow-md hover:border-[#436F40] transition-all duration-200 flex flex-col justify-between"
                >
                  <div>
                    <div className="w-12 h-12 rounded-lg bg-[#fef3c7] text-[#135c34] flex items-center justify-center mb-4">
                      <IconComp className="w-6 h-6 stroke-[2]" />
                    </div>
                    <h3 className="text-base sm:text-lg font-bold font-heading text-gray-900 mb-2">
                      {pillar.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
                      {pillar.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. PROGRAM OVERVIEW */}
      <section id="program-overview" className="py-14 sm:py-18 bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            
            {/* Left: Text & Key Highlights */}
            <div className="lg:col-span-8 space-y-6">
              <div>
                <h2 className="text-2xl sm:text-3xl font-extrabold font-heading text-gray-900 tracking-tight mb-4">
                  {program.shortName || 'Online MBA'} Program Overview
                </h2>
                <p className="text-sm sm:text-base text-gray-700 leading-relaxed">
                  {program.shortName || 'MBA'} by GLA Online is designed for aspiring business leaders and working professionals who seek flexibility without compromising on quality. With a rigorous, industry-relevant curriculum, live faculty-led sessions, and a strong focus on real-world outcomes, the program empowers learners with strategic, analytical, and leadership skills.
                </p>
                <p className="text-sm sm:text-base text-gray-700 leading-relaxed mt-3">
                  Choose from specializations in Banking &amp; Financial Services, Business Analytics, Supply Chain Management, Operations Management, Finance Management, Human Resources Management, Information Technology Management, and Marketing Management.
                </p>
              </div>

              {/* Highlights bullets */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2">
                {program.highlights?.map((h, i) => (
                  <div
                    key={i}
                    className="flex items-start gap-2.5 p-3 rounded-lg bg-gray-50 border border-gray-200 text-xs sm:text-sm text-gray-800 font-medium"
                  >
                    <CheckCircle2 className="w-4 h-4 text-[#135c34] shrink-0 mt-0.5" />
                    <span>{h}</span>
                  </div>
                ))}
              </div>

              {/* Curriculum Preview Accordion */}
              <div className="pt-4">
                <h3 className="text-lg font-bold font-heading text-gray-900 mb-3 flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-[#135c34]" />
                  <span>Semester-Wise Curriculum Structure</span>
                </h3>
                <div className="space-y-3">
                  {program.syllabus?.map((sem, sIdx) => (
                    <div
                      key={sIdx}
                      className="bg-gray-50 rounded-xl p-4 border border-gray-200"
                    >
                      <h4 className="text-sm font-bold text-[#135c34] mb-2 flex items-center justify-between">
                        <span>{sem.semester}</span>
                        <span className="text-xs text-gray-500 font-normal">
                          {sem.courses?.length} Core Courses
                        </span>
                      </h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-gray-700">
                        {sem.courses?.map((c, cIdx) => (
                          <div key={cIdx} className="flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#135c34]" />
                            <span className="line-clamp-1">{c}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right: Quick Action Widget */}
            <div className="lg:col-span-4 space-y-6">
              <div className="bg-[#f0f7f3] rounded-2xl p-6 border border-[#c3e0cf] shadow-sm">
                <span className="text-xs font-bold text-[#135c34] uppercase tracking-wider block mb-1">
                  Admissions Open
                </span>
                <h3 className="text-xl font-bold text-gray-900 font-heading">
                  Join the 2026 Batch
                </h3>
                <p className="text-xs text-gray-600 mt-2 leading-relaxed">
                  Seats are allocated on a rolling evaluation basis. Fast-track your enrolment with digital document verification.
                </p>

                <div className="mt-5 space-y-3">
                  <button
                    type="button"
                    onClick={() => onOpenApply && onOpenApply(program)}
                    className="w-full py-3 bg-[#135c34] hover:bg-[#0c4425] text-white font-extrabold rounded-lg text-sm transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <GraduationCap className="w-4 h-4 text-[#F9CE3A]" />
                    <span>Apply for Enrolment</span>
                  </button>

                  <a
                    href="#admission-inquiry-card"
                    className="w-full py-2.5 bg-white hover:bg-gray-50 text-[#135c34] font-bold rounded-lg text-xs text-center border border-[#135c34] block transition-colors"
                  >
                    Request Call from Academic Mentor
                  </a>
                </div>

                <div className="mt-6 pt-4 border-t border-[#c3e0cf] space-y-2 text-xs text-gray-700">
                  <div className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-[#135c34]" />
                    <span>Zero Application Fee for Early Applicants</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-[#135c34]" />
                    <span>Degree Conferred at Convocation</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-[#135c34]" />
                    <span>UGC-DEB Equivalent to Regular Degrees</span>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* 6. ONLINE MBA FEES TABLE (Exact match to official progrm_six) */}
      <section id="program-fees" className="py-14 sm:py-18 bg-[#f8fafc] border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <h2 className="text-2xl sm:text-3xl font-extrabold font-heading text-gray-900 tracking-tight">
              {program.shortName || 'Online MBA'} Fees
            </h2>
            <p className="text-xs sm:text-sm text-gray-600 mt-2">
              Transparent, all-inclusive academic fee structure with flexible semester and annual installment options.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {/* Box 1: Semester Fee */}
            <div className="bg-white rounded-2xl p-6 sm:p-7 border border-gray-200 shadow-xs flex flex-col justify-between hover:border-[#135c34] transition-all">
              <div>
                <h4 className="text-lg font-bold font-heading text-gray-900 mb-4 pb-3 border-b border-gray-100">
                  Semester Fee
                </h4>
                <div className="space-y-3 text-xs sm:text-sm text-gray-700">
                  <div className="flex items-center justify-between">
                    <span>Registration Fee (One-Time)</span>
                    <strong className="text-gray-900">₹ 500</strong>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Alumni Fee (One-Time)</span>
                    <strong className="text-gray-900">₹ 1,800</strong>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Tuition Fee</span>
                    <strong className="text-gray-900">₹ 24,250</strong>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Exam Fee (Per Sem)</span>
                    <strong className="text-gray-900">₹ 1,500</strong>
                  </div>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-gray-100">
                <span className="text-[11px] text-gray-500 block">Total per semester</span>
                <div className="text-2xl font-black text-[#135c34]">
                  ₹ 24,250<span className="text-xs text-gray-500 font-normal"> / sem</span>
                </div>
              </div>
            </div>

            {/* Box 2: Annual Fee */}
            <div className="bg-white rounded-2xl p-6 sm:p-7 border-2 border-[#135c34] shadow-md flex flex-col justify-between relative">
              <span className="absolute -top-3 right-6 bg-[#135c34] text-white text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full tracking-wider">
                Popular Choice
              </span>

              <div>
                <h4 className="text-lg font-bold font-heading text-gray-900 mb-4 pb-3 border-b border-gray-100">
                  Annual Fee
                </h4>
                <div className="space-y-3 text-xs sm:text-sm text-gray-700">
                  <div className="flex items-center justify-between">
                    <span>Registration Fee (One-Time)</span>
                    <strong className="text-gray-900">₹ 500</strong>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Alumni Fee (One-Time)</span>
                    <strong className="text-gray-900">₹ 1,800</strong>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Tuition Fee*</span>
                    <strong className="text-gray-900">₹ 48,500</strong>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Exam Fee (Per Year)</span>
                    <strong className="text-gray-900">₹ 3,000</strong>
                  </div>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-gray-100">
                <span className="text-[11px] text-gray-500 block">Total per year</span>
                <div className="text-2xl font-black text-[#135c34]">
                  ₹ 48,500<span className="text-xs text-gray-500 font-normal"> / yr</span>
                </div>
              </div>
            </div>

            {/* Box 3: Total Program Fee */}
            <div className="bg-white rounded-2xl p-6 sm:p-7 border border-gray-200 shadow-xs flex flex-col justify-between hover:border-[#135c34] transition-all">
              <div>
                <h4 className="text-lg font-bold font-heading text-gray-900 mb-4 pb-3 border-b border-gray-100">
                  Total Program Fee
                </h4>
                <div className="space-y-3 text-xs sm:text-sm text-gray-700">
                  <div className="flex items-center justify-between">
                    <span>Registration Fee (One-Time)</span>
                    <strong className="text-gray-900">₹ 500</strong>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Alumni Fee (One-Time)</span>
                    <strong className="text-gray-900">₹ 1,800</strong>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Tuition Fee**</span>
                    <strong className="text-gray-900">₹ 97,000</strong>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Exam Fee</span>
                    <strong className="text-gray-900">₹ 6,000</strong>
                  </div>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-gray-100">
                <span className="text-[11px] text-gray-500 block">Total Degree Investment</span>
                <div className="text-2xl font-black text-gray-900">
                  ₹ 97,000
                </div>
              </div>
            </div>
          </div>

          {/* Benefits Footnotes */}
          <div className="max-w-3xl mx-auto mt-8 text-center text-xs sm:text-sm text-gray-600 space-y-1">
            <p>
              * <em>A benefit of <strong>₹ 2,000</strong> on annual fee (Applicable only on first-year fee)</em>
            </p>
            <p>
              ** <em>A benefit of <strong>₹ 4,000</strong> on total program fee upfront payment</em>
            </p>
          </div>

          {/* Blink Button: NO-COST EMI AVAILABLE */}
          <div className="text-center mt-6">
            <button
              type="button"
              onClick={() => onOpenApply && onOpenApply(program)}
              className="inline-flex items-center gap-2 px-8 py-3 bg-[#F9CE3A] hover:bg-[#e6be31] text-gray-950 font-black text-sm uppercase rounded-xl tracking-wider shadow-md hover:shadow-lg transition-all cursor-pointer animate-pulse"
            >
              <span>NO-COST EMI AVAILABLE</span>
              <ArrowRight className="w-4 h-4 stroke-[2.5]" />
            </button>
          </div>
        </div>
      </section>

      {/* 7. SPECIALIZATIONS SECTION (Official specelization_wrapper & specialization_grid from glaonline.com) */}
      <section
        id="program-specializations"
        className="py-14 sm:py-20 text-white relative overflow-hidden"
        style={{ backgroundColor: '#436F40' }}
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-12">
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold font-heading text-white tracking-wider uppercase drop-shadow-xs">
              SPECIALIZATIONS
            </h2>
            <p className="text-xs sm:text-sm text-white/80 mt-2 font-normal">
              Choose your career focus from our 8 industry-aligned specialization tracks tailored to modern corporate requirements.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5 max-w-5xl mx-auto">
            {program.specializations?.map((spec, sIdx) => (
              <div
                key={sIdx}
                id={`specialization-card-${sIdx}`}
                onClick={() => setSelectedSpecialization(spec)}
                className="group relative overflow-hidden rounded-lg bg-[#5a8057] p-4 sm:p-5 pl-5 sm:pl-6 shadow-xs hover:shadow-xl transition-all duration-300 cursor-pointer flex items-center justify-between border border-white/10"
              >
                {/* Yellow indicator on the left that sweeps across the card on hover */}
                <div className="absolute left-0 top-1.5 bottom-1.5 w-1.5 bg-[#F9CE3A] rounded-r group-hover:top-0 group-hover:bottom-0 group-hover:w-full group-hover:rounded-none transition-all duration-300 ease-out z-0" />

                {/* Content over the expanding yellow background */}
                <div className="relative z-10 flex items-center justify-between w-full">
                  <span className="text-sm sm:text-base lg:text-[17px] font-medium text-white group-hover:text-gray-950 transition-colors duration-200">
                    {spec.name}
                  </span>

                  <div className="flex items-center gap-1.5 text-xs font-semibold text-white/90 group-hover:text-gray-950 transition-colors duration-200 shrink-0 ml-3">
                    <span className="hidden sm:inline text-[11px] uppercase tracking-wide opacity-80 group-hover:opacity-100">
                      Explore
                    </span>
                    <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 8. UGC RECOGNITION & DEGREE EQUIVALENCY NOTICE (official online_degree section) */}
      <section id="ugc-degree-notice" className="py-10 bg-[#f4f7f5] border-b border-gray-200">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-2xl p-6 sm:p-8 border border-emerald-200 shadow-xs flex flex-col sm:flex-row items-center gap-6">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl bg-emerald-50 text-[#135c34] flex items-center justify-center shrink-0 border border-emerald-100">
              <Award className="w-10 h-10" />
            </div>
            <div className="space-y-2 text-center sm:text-left">
              <span className="text-xs font-black uppercase text-[#135c34] tracking-wider block">
                Official UGC-DEB Statutory Notice
              </span>
              <h3 className="text-base sm:text-lg font-bold text-gray-900 leading-snug">
                Degree Equivalence to On-Campus Conventional Degrees
              </h3>
              <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
                As per University Grants Commission (Open and Distance Learning Programmes and Online Programmes) Regulations, 2020: Degrees acquired through Online Learning mode from recognized institutions shall be treated as equivalent to corresponding degrees awarded through conventional mode for government employment, private jobs, and higher education worldwide.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 9. OUR ALUMNI WORK AT (Official alumi_logo section) */}
      <section id="alumni-recruiters" className="py-14 sm:py-16 bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <h2 className="text-2xl sm:text-3xl font-extrabold font-heading text-gray-900 tracking-tight">
              Our Alumni Work At
            </h2>
            <p className="text-xs sm:text-sm text-gray-500 mt-1">
              GLA Online graduates lead impact initiatives across premier Fortune 500 enterprises and Indian conglomerates.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4 sm:gap-6 items-center">
            {recruiters.map((r, rIdx) => (
              <div
                key={rIdx}
                className="h-16 sm:h-20 bg-gray-50 rounded-xl border border-gray-200/80 p-3 flex items-center justify-center shadow-2xs hover:shadow-xs transition-all"
              >
                <img
                  src={r.img}
                  alt={r.name}
                  className="max-h-10 sm:max-h-12 max-w-full object-contain filter grayscale hover:grayscale-0 transition-all duration-300"
                  loading="lazy"
                />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 10. SEE WHAT YOUR SUCCESS LOOKS LIKE (Exact match to Image 2) */}
      <section
        id="sample-degree-success-section"
        className="py-16 sm:py-20 bg-[#fafafa] border-b border-gray-200"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            
            {/* Left Column: Heading matching Image 2 */}
            <div className="lg:col-span-5 space-y-4">
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold font-heading text-[#366538] leading-tight tracking-tight">
                See What Your<br />Success Looks Like:
              </h2>
              <p className="text-xs sm:text-sm text-gray-600 max-w-md leading-relaxed">
                Upon successful completion of your academic credits, you will be awarded the official degree certificate from GLA University, Mathura at the annual convocation ceremony.
              </p>

              {/* Tab Selector: Sample Degree vs View Sample Marksheet */}
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setActiveCertificateTab('degree')}
                  className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                    activeCertificateTab === 'degree'
                      ? 'bg-[#135c34] text-white shadow-sm'
                      : 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-50'
                  }`}
                >
                  Sample Degree
                </button>
                <button
                  type="button"
                  onClick={() => setActiveCertificateTab('marksheet')}
                  className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                    activeCertificateTab === 'marksheet'
                      ? 'bg-[#135c34] text-white shadow-sm'
                      : 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-50'
                  }`}
                >
                  View Sample Marksheet
                </button>
              </div>

              <div className="pt-2 text-xs text-gray-500 space-y-1">
                <p>✓ Mentions degree title and division achieved</p>
                <p>✓ Digital QR code for instant employer verification</p>
                <p>✓ Bears the seal of GLA University, Mathura &amp; Vice-Chancellor signature</p>
              </div>
            </div>

            {/* Right Column: Sample Degree / Marksheet Card (Image 2) */}
            <div className="lg:col-span-7 flex flex-col items-center justify-center">
              <div className="bg-white rounded-2xl p-4 sm:p-6 shadow-xl border border-gray-200 max-w-[460px] w-full text-center">
                {/* Certificate Preview Frame */}
                <div
                  className="relative group rounded-xl overflow-hidden border border-gray-200 bg-gray-50 cursor-pointer aspect-[1/1.4] flex items-center justify-center"
                  onClick={() => setIsCertificateModalOpen(true)}
                  title="Click to expand high-resolution certificate"
                >
                  <img
                    src={
                      activeCertificateTab === 'degree'
                        ? '/info/sample-of-degree.webp'
                        : '/info/marksheet.webp'
                    }
                    alt={
                      activeCertificateTab === 'degree'
                        ? 'GLA University Sample Degree Certificate'
                        : 'GLA University Sample Semester Marksheet'
                    }
                    className="w-full h-full object-contain p-2 transition-transform duration-300 group-hover:scale-105"
                  />

                  {/* Hover Overlay with Zoom Icon */}
                  <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white gap-2 font-bold text-xs sm:text-sm">
                    <ZoomIn className="w-5 h-5 text-[#F9CE3A]" />
                    <span>Click to View Full Size</span>
                  </div>
                </div>

                {/* Caption matching Image 2 */}
                <h4 className="text-base sm:text-lg font-bold text-gray-900 mt-4 font-heading">
                  {activeCertificateTab === 'degree' ? 'Sample Degree' : 'Sample Marksheet'}
                </h4>
                <p className="text-[11px] text-gray-500 mt-0.5">
                  Official GLA University, Mathura Convocation Credential
                </p>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* 11. FREQUENTLY ASKED QUESTIONS (Matching user image & official styling) */}
      <section
        id="program-faqs"
        className="py-16 sm:py-20 text-white relative overflow-hidden"
        style={{ backgroundColor: '#34745b' }}
      >
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-left mb-8 sm:mb-10">
            <h2 className="text-xs sm:text-sm md:text-base font-bold text-[#F9CE3A] block mb-2 font-sans tracking-wide">
              Frequently Asked Questions About {program.shortName || 'Online MBA'}
            </h2>
            <h3 className="text-3xl sm:text-4xl lg:text-[44px] font-extrabold font-heading text-white tracking-tight leading-tight">
              Got Questions? We&apos;ve Got Answers!
            </h3>
          </div>

          <div className="space-y-3.5 sm:space-y-4" id="official-online-mba-faqs">
            {officialFaqs.map((faq, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <div
                  key={idx}
                  className="bg-[#245240]/80 hover:bg-[#245240]/90 border border-white/5 rounded-xl transition-all duration-200 overflow-hidden shadow-xs"
                >
                  <button
                    type="button"
                    id={`faq-item-button-${idx}`}
                    onClick={() => setOpenFaqIndex(isOpen ? -1 : idx)}
                    className="w-full flex items-center gap-3.5 sm:gap-4 p-4 sm:p-5 text-left transition-colors cursor-pointer group"
                    aria-expanded={isOpen}
                  >
                    <div className="shrink-0 flex items-center justify-center">
                      {isOpen ? (
                        <div className="w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-[#F9CE3A] text-gray-950 flex items-center justify-center shadow-xs">
                          <Minus className="w-3.5 h-3.5 stroke-[3]" />
                        </div>
                      ) : (
                        <div className="w-5 h-5 sm:w-6 sm:h-6 rounded-full border-1.5 border-[#F9CE3A] text-[#F9CE3A] flex items-center justify-center group-hover:scale-105 transition-transform">
                          <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                        </div>
                      )}
                    </div>
                    <span className="text-sm sm:text-base md:text-[17px] font-medium text-white leading-snug">
                      {faq.title}
                    </span>
                  </button>

                  {isOpen && (
                    <div
                      id={`faq-item-content-${idx}`}
                      className="px-4 sm:px-5 pb-5 pt-0 text-xs sm:text-sm text-white/90 leading-relaxed pl-[44px] sm:pl-[52px]"
                    >
                      <p>{faq.content}</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 12. EXPLORE OTHER PROGRAMS */}
      <section className="py-12 bg-gray-50 border-t border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-6">
            <h3 className="text-xl sm:text-2xl font-bold font-heading text-gray-900">
              Explore Other Online Degree Programs
            </h3>
            <button
              type="button"
              onClick={() => onNavigate && onNavigate('/programs')}
              className="text-xs sm:text-sm font-bold text-[#135c34] hover:text-[#0b4224] flex items-center gap-1 cursor-pointer"
            >
              <span>View All Degrees</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {otherPrograms.slice(0, 4).map((other) => (
              <div
                key={other.id}
                onClick={() => onNavigate && onNavigate(`/program/${other.slug}`)}
                className="group bg-white rounded-xl p-4 border border-gray-200 shadow-2xs hover:shadow-md hover:border-[#135c34] transition-all cursor-pointer flex flex-col justify-between"
              >
                <div>
                  <span className="text-[10px] font-bold text-[#135c34] bg-emerald-50 px-2 py-0.5 rounded-full uppercase">
                    {other.level} Degree
                  </span>
                  <h4 className="text-sm font-bold text-gray-900 mt-2 line-clamp-1 group-hover:text-[#135c34] transition-colors">
                    {other.title}
                  </h4>
                  <p className="text-xs text-gray-500 mt-1 line-clamp-2">
                    {other.description}
                  </p>
                </div>
                <div className="mt-3 pt-2 border-t border-gray-100 flex items-center justify-between text-xs">
                  <span className="font-extrabold text-[#135c34]">
                    ₹ {(other.fees?.perSemester || 0).toLocaleString('en-IN')}/sem
                  </span>
                  <span className="text-gray-400 group-hover:text-[#135c34] transition-colors flex items-center gap-1">
                    Details <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>


      {/* HIGH RESOLUTION CERTIFICATE MODAL */}
      {isCertificateModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Certificate Preview"
          onClick={() => setIsCertificateModalOpen(false)}
        >
          <div
            className="relative bg-white rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-hidden shadow-2xl flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
              <h3 className="text-base font-bold text-gray-900 font-heading">
                {activeCertificateTab === 'degree'
                  ? 'GLA University - Master’s Degree Certificate'
                  : 'GLA University - Official Semester Grade Card'}
              </h3>
              <button
                type="button"
                aria-label="Close certificate preview"
                onClick={() => setIsCertificateModalOpen(false)}
                className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-600 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto flex items-center justify-center bg-gray-50 max-h-[75vh]">
              <img
                src={
                  activeCertificateTab === 'degree'
                    ? '/info/sample-of-degree.webp'
                    : '/info/marksheet.webp'
                }
                alt="High Resolution Certificate"
                className="max-h-full max-w-full object-contain rounded-lg shadow-md border border-gray-200"
              />
            </div>

            <div className="px-4 sm:px-6 py-3 bg-gray-50 border-t border-gray-200 flex flex-col sm:flex-row items-center justify-between gap-2 text-center sm:text-left text-xs text-gray-600">
              <span>National Academic Depository (NAD) &amp; Digilocker Enabled</span>
              <button
                type="button"
                onClick={() => {
                  setIsCertificateModalOpen(false);
                  onOpenApply && onOpenApply(program);
                }}
                className="px-4 py-1.5 bg-[#135c34] text-white font-bold rounded-lg hover:bg-[#0c4425] transition-colors"
              >
                Apply for Degree
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SPECIALIZATION DETAIL MODAL */}
      {selectedSpecialization && (
        <div
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Specialization Details"
          onClick={() => setSelectedSpecialization(null)}
        >
          <div
            className="relative bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between">
              <div>
                <span className="text-[11px] font-bold text-[#135c34] uppercase tracking-wider bg-emerald-50 px-2 py-0.5 rounded-md">
                  Industry Specialization
                </span>
                <h3 className="text-lg font-bold text-gray-900 font-heading mt-2">
                  {selectedSpecialization.name}
                </h3>
              </div>
              <button
                type="button"
                aria-label="Close specialization details"
                onClick={() => setSelectedSpecialization(null)}
                className="w-7 h-7 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-500 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs sm:text-sm text-gray-600 mt-4 leading-relaxed">
              {selectedSpecialization.description}
            </p>

            <div className="mt-6 p-3 bg-amber-50 rounded-xl border border-amber-200 text-xs text-amber-900">
              <strong>Academic Note:</strong> All elective modules under this track are reflected on your final official transcript upon graduation.
            </div>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setSelectedSpecialization(null);
                  onOpenApply && onOpenApply(program);
                }}
                className="flex-1 py-2.5 bg-[#135c34] hover:bg-[#0c4425] text-white font-bold rounded-lg text-xs text-center transition-colors shadow-sm"
              >
                Enroll in this Specialization
              </button>
              <button
                type="button"
                onClick={() => setSelectedSpecialization(null)}
                className="px-4 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold rounded-lg text-xs"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
