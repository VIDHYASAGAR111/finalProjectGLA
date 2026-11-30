import React, { useState, useEffect, useRef } from 'react';
import {
  Star,
  Shield,
  Briefcase,
  TrendingUp,
  CircleCheckBig,
  Building,
  Award,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Globe,
  CalendarDays,
  CircleCheck,
  Building2,
  Sparkles,
  BookOpen,
  GraduationCap,
  Quote,
  Play,
  UsersRound,
  MessageSquare,
  X,
} from 'lucide-react';
import { recruitersList } from '../../data/recruiters.js';
import { glaRecruiterPages } from '../../data/glaRecruiters.js';
import { RecruiterLogoBadge } from './RecruiterLogoBadge.jsx';
import { facultyData } from '../../data/faculty.js';
import { studentTestimonials, alumniTestimonials } from '../../data/testimonials.js';
import { CONTACT_INFO, getMailtoUrl } from '../../lib/constants.js';

const starPlacement = {
  name: 'Piyush Verma',
  program: 'B.Tech CSE / MCA Online Alumnus',
  company: 'Microsoft Corporation',
  image: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
};

const highestPackageStory = {
  offer: '₹ 60 LPA',
  quote: 'GLA Online and the university placement team provided exceptional support with competitive coding mock interviews and enterprise prep.',
};

const placementStats = {
  hiringPartners: '500+',
  highestPackage: '₹ 60 LPA',
  placementAssistance: '100%',
  alumniNetwork: '45,000+',
};

const wallOfDistinction = [
  {
    name: 'Vineet Kumar',
    role: 'Branch Manager',
    company: 'IDFC FIRST Bank',
    batch: '2024',
    image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80',
  },
  {
    name: 'Anurag Chowdhary',
    role: 'Project Lead',
    company: 'Indian Oil Corp Ltd (IOCL)',
    batch: '2023',
    image: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=400&q=80',
  },
  {
    name: 'Ashish Gupta',
    role: 'Associate Director',
    company: 'Deloitte Consulting',
    batch: '2024',
    image: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&q=80',
  },
  {
    name: 'Shruti Sharma',
    role: 'Senior Account Manager',
    company: 'Vinovo Software Services',
    batch: '2024',
    image: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=400&q=80',
  },
];

const corporateLearners = [
  {
    name: 'Alok Kumar Singh',
    role: 'Asst. Manager R&D',
    company: 'Sanden Vikas India Pvt Ltd (SVL)',
    image: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&q=80',
  },
  {
    name: 'Jitendar Sahu',
    role: 'PPC Department-Engineer',
    company: 'Sanden Vikas India Pvt Ltd (SVL)',
    image: 'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?auto=format&fit=crop&w=400&q=80',
  },
  {
    name: 'Tek Chand',
    role: 'Deputy Manager (Supply Chain)',
    company: 'Best International Pvt Ltd Organization',
    image: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=400&q=80',
  },
  {
    name: 'Digamber Sharma',
    role: 'Sr. Engineer Quality & Development',
    company: 'Sanden Vikas India Pvt Ltd',
    image: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=400&q=80',
  },
];

export function PlacementSection({ onApply }) {
  const shapes = [
    { src: '/placements/shape/shape01.webp', style: { bottom: '16.5%', left: '-4.2%' }, anim: 'anim-float1' },
    { src: '/placements/shape/shape02.webp', style: { bottom: '32%', left: '1%' }, anim: 'anim-float2' },
    { src: '/placements/shape/shape03.webp', style: { bottom: '55%', left: '-6%' }, anim: 'anim-float1' },
    { src: '/placements/shape/shape04.webp', style: { bottom: '48%', left: '9%' }, anim: 'anim-float1' },
    { src: '/placements/shape/shape05.webp', style: { top: '21%', left: '18.5%' }, anim: 'anim-float2' },
    { src: '/placements/shape/shape06.webp', style: { top: '5%', left: '14.5%' }, anim: 'anim-float1' },
    { src: '/placements/shape/shape07.webp', style: { top: '-2%', left: '21.5%' }, anim: 'anim-float1' },
    { src: '/placements/shape/shape08.webp', style: { top: '8%', left: '32.5%' }, anim: 'anim-float2' },
    { src: '/placements/shape/shape09.webp', style: { top: '15%', right: '17%' }, anim: 'anim-float1' },
    { src: '/placements/shape/shape10.webp', style: { top: '10%', right: '2%' }, anim: 'anim-float1' },
    { src: '/placements/shape/shape11.webp', style: { top: '34%', right: '-1%' }, anim: 'anim-float2' },
    { src: '/placements/shape/shape12.webp', style: { top: '54%', right: '19.5%' }, anim: 'anim-float1' },
    { src: '/placements/shape/shape13.webp', style: { bottom: '17%', right: '19.5%' }, anim: 'anim-float1' },
    { src: '/placements/shape/shape14.webp', style: { bottom: '36%', right: '-6%' }, anim: 'anim-float2' },
    { src: '/placements/shape/shape15.webp', style: { bottom: '12%', right: '-10%' }, anim: 'anim-float1' },
  ];

  return (
    <section className="w-full bg-white pt-10 sm:pt-14 pb-12 sm:pb-16 overflow-hidden relative" id="placements-section">
      <div className="w-full max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Top Centered Title */}
        <div className="text-center mb-6 sm:mb-8">
          <h2 className="text-[26px] xs:text-[32px] sm:text-[42px] lg:text-[48px] font-extrabold text-[#2F6B38] tracking-[-1px] font-sans leading-tight">
            Top Companies Hiring at GLA Online
          </h2>
        </div>

        {/* Center Visual: Piyush Verma + Connected Bubble Badges + Floating Confetti */}
        <div className="relative w-full max-w-[880px] mx-auto">
          {/* Floating Confetti Shapes */}
          <div className="absolute inset-0 pointer-events-none hidden md:block z-0 overflow-visible">
            {shapes.map((sh, idx) => (
              <div
                key={idx}
                className={`absolute w-auto ${sh.anim}`}
                style={sh.style}
              >
                <img src={sh.src} alt="" className="w-7 sm:w-9 lg:w-11 object-contain opacity-90" />
              </div>
            ))}
          </div>

          {/* Center Graphic */}
          <div className="relative z-10 text-center">
            <picture>
              <source media="(max-width: 767px)" srcSet="/placements/placement-img_4.webp" />
              <img
                src="/placements/placement-img_3.webp"
                alt="Top Companies Hiring at GLA Online - Piyush Verma"
                className="w-full h-auto max-h-[540px] object-contain mx-auto"
                loading="eager"
              />
            </picture>

            {/* Overlaid Name and Batch on Piyush's suit */}
            <div className="absolute bottom-[6%] sm:bottom-[7%] left-0 right-0 text-center pointer-events-none">
              <h3 className="text-white text-[20px] sm:text-[26px] lg:text-[30px] font-extrabold uppercase tracking-wide drop-shadow-md font-sans">
                PIYUSH VERMA
              </h3>
              <p className="text-white/95 text-[12px] sm:text-[14px] lg:text-[15px] font-medium tracking-normal mt-0.5 drop-shadow-sm font-sans">
                B.Tech. CSE - Batch 2026
              </p>
            </div>
          </div>
        </div>

        {/* 4 Green Stat Cards in a row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 mt-6 sm:mt-8 relative z-20">
          {/* Card 1 */}
          <div className="bg-[#375F3A] rounded-[8px] p-5 sm:py-6 sm:px-4 text-center shadow-sm flex flex-col justify-center items-center">
            <h4 className="text-[38px] sm:text-[44px] lg:text-[48px] font-black text-[#F9CE3A] leading-none mb-2.5 font-sans tracking-tight">
              ₹60<span className="text-[22px] sm:text-[24px] font-bold ml-0.5">LPA</span>
            </h4>
            <p className="text-white text-[15px] sm:text-[16px] font-bold leading-[1.35] max-w-[210px] font-sans">
              Offered to our GLAdiator by Microsoft
            </p>
          </div>

          {/* Card 2 */}
          <div className="bg-[#375F3A] rounded-[8px] p-5 sm:py-6 sm:px-4 text-center shadow-sm flex flex-col justify-center items-center">
            <h4 className="text-[38px] sm:text-[44px] lg:text-[48px] font-black text-[#F9CE3A] leading-none mb-2.5 font-sans tracking-tight">
              90<span className="text-[26px] sm:text-[28px] font-bold ml-0.5">%</span>
            </h4>
            <p className="text-white text-[15px] sm:text-[16px] font-bold leading-[1.35] max-w-[210px] font-sans">
              GLAdiators Got Placed in 2025
            </p>
          </div>

          {/* Card 3 */}
          <div className="bg-[#375F3A] rounded-[8px] p-5 sm:py-6 sm:px-4 text-center shadow-sm flex flex-col justify-center items-center">
            <h4 className="text-[38px] sm:text-[44px] lg:text-[48px] font-black text-[#F9CE3A] leading-none mb-2.5 font-sans tracking-tight">
              ₹6.3<span className="text-[22px] sm:text-[24px] font-bold ml-0.5">LPA</span>
            </h4>
            <p className="text-white text-[15px] sm:text-[16px] font-bold leading-[1.35] max-w-[210px] font-sans">
              Average Package over last 5 Years
            </p>
          </div>

          {/* Card 4 */}
          <div className="bg-[#375F3A] rounded-[8px] p-5 sm:py-6 sm:px-4 text-center shadow-sm flex flex-col justify-center items-center">
            <h4 className="text-[38px] sm:text-[44px] lg:text-[48px] font-black text-[#F9CE3A] leading-none mb-2.5 font-sans tracking-tight">
              86<span className="text-[26px] sm:text-[28px] font-bold ml-0.5">%</span>
            </h4>
            <p className="text-white text-[15px] sm:text-[16px] font-bold leading-[1.35] max-w-[210px] font-sans">
              Last 5-Year Average Placement
            </p>
          </div>
        </div>

      </div>
    </section>
  );
}

export function TopRecruiters() {
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedSector, setSelectedSector] = useState('All');
  const totalPages = 5;
  const sectors = ['All', 'Technology', 'IT Services', 'Consulting', 'Banking & BFSI', 'Manufacturing', 'Education'];

  // Flatten all recruiters across pages for sector filtering if a specific sector is selected
  const allRecruitersFlat = Object.values(glaRecruiterPages).flat();

  // Get current list of recruiters based on sector and page
  const currentRecruiters = React.useMemo(() => {
    if (selectedSector === 'All') {
      return glaRecruiterPages[currentPage] || glaRecruiterPages[1];
    }
    const filtered = allRecruitersFlat.filter((item) => {
      if (selectedSector === 'Banking & BFSI') {
        return item.sector?.includes('Banking') || item.sector?.includes('BFSI') || item.category?.includes('Banking');
      }
      return (
        item.sector?.toLowerCase().includes(selectedSector.toLowerCase()) ||
        item.category?.toLowerCase().includes(selectedSector.toLowerCase())
      );
    });
    // Slice 16 items per page for filtered view
    const startIndex = (currentPage - 1) * 16;
    return filtered.slice(startIndex, startIndex + 16);
  }, [currentPage, selectedSector, allRecruitersFlat]);

  const handlePageChange = (page) => {
    if (page < 1 || page > totalPages) return;
    setCurrentPage(page);
    const section = document.getElementById('top-recruiters-section');
    if (section) {
      section.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleSectorChange = (sec) => {
    setSelectedSector(sec);
    setCurrentPage(1);
  };

  return (
    <section className="py-12 sm:py-16 bg-white border-b border-gray-200" id="top-recruiters-section">
      <div className="gla-container max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumbs matching https://www.gla.ac.in/placements/our-recruiters */}
        <div className="flex items-center justify-center gap-2 text-xs text-gray-500 mb-2.5 font-medium">
          <a href="#hero" className="hover:text-[#024b30] transition-colors">Home</a>
          <span className="text-gray-400">/</span>
          <span className="text-gray-600">Placements</span>
          <span className="text-gray-400">/</span>
          <span className="text-[#024b30] font-bold">Our Recruiters</span>
        </div>

        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-6">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold font-heading text-gray-900 tracking-tight">
            Our Recruiters
          </h2>
          <p className="text-sm sm:text-base text-gray-600 mt-2.5 leading-relaxed">
            Find out the list of esteemed Recruiters of GLA University. We have partnerships with the top national and international organizations for placements.
          </p>
        </div>

        {/* Sector Filter Chips */}
        <div className="flex flex-wrap items-center justify-center gap-2 mb-8">
          {sectors.map((sec) => (
            <button
              key={sec}
              type="button"
              onClick={() => handleSectorChange(sec)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
                selectedSector === sec
                  ? 'bg-[#186534] text-white border-[#186534] shadow-2xs'
                  : 'bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100 hover:border-gray-300'
              }`}
            >
              {sec}
            </button>
          ))}
        </div>

        {/* 4x4 Grid of 16 Recruiter Cards Matching Official GLA Directory */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 sm:gap-5 mb-10">
          {currentRecruiters.map((rec) => (
            <div
              key={rec.id}
              id={`recruiter-card-${rec.id}`}
              className="group relative bg-white border border-gray-200 rounded-lg h-[120px] sm:h-[135px] md:h-[145px] w-full flex items-center justify-center p-3.5 sm:p-5 hover:shadow-md hover:border-[#186534] transition-all duration-300"
            >
              {/* Logo / Badge Content */}
              <div className="relative z-10 w-full h-full flex items-center justify-center">
                <RecruiterLogoBadge recruiter={rec} />
              </div>
            </div>
          ))}
        </div>

        {/* Official GLA Pagination Bar Matching Screenshot Exactly */}
        <div className="flex flex-col items-center justify-center gap-3">
          <nav aria-label="Recruiters Page Navigation" className="inline-flex rounded-md shadow-2xs">
            {/* Previous Page « */}
            <button
              type="button"
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1}
              className="px-2.5 sm:px-3.5 py-1.5 sm:py-2 text-xs sm:text-sm font-semibold border border-gray-300 rounded-l-md bg-white text-gray-700 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
              aria-label="Previous page"
            >
              <span aria-hidden="true">&laquo;</span>
              <span className="sr-only">Previous</span>
            </button>

            {/* Page Numbers 1 to 5 */}
            {[1, 2, 3, 4, 5].map((page) => (
              <button
                key={page}
                type="button"
                onClick={() => handlePageChange(page)}
                className={`px-3 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm font-semibold border-t border-b border-r border-gray-300 transition-colors cursor-pointer ${
                  currentPage === page
                    ? 'bg-[#186534] text-white border-[#186534] font-bold z-10'
                    : 'bg-white text-gray-700 hover:bg-gray-100'
                }`}
                aria-current={currentPage === page ? 'page' : undefined}
              >
                {page}
              </button>
            ))}

            {/* Next Page » */}
            <button
              type="button"
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage === totalPages}
              className="px-2.5 sm:px-3.5 py-1.5 sm:py-2 text-xs sm:text-sm font-semibold border-t border-b border-r border-gray-300 rounded-r-md bg-white text-gray-700 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
              aria-label="Next page"
            >
              <span aria-hidden="true">&raquo;</span>
              <span className="sr-only">Next</span>
            </button>
          </nav>

          <span className="text-xs text-gray-500 font-medium">
            Page {currentPage} of {totalPages} (16 Recruiters per page &bull; 500+ Hiring Partners)
          </span>
        </div>

        {/* Employer Callout Banner Card with Background Image */}
        <div
          id="employer-hire-callout-card"
          className="relative overflow-hidden mt-10 rounded-xl p-5 sm:p-7 border border-emerald-700/30 shadow-md flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left"
        >
          {/* Background Image */}
          <div
            className="absolute inset-0 bg-cover bg-center pointer-events-none"
            style={{ backgroundImage: `url('/about-us/banner-alternate.webp')` }}
          />
          {/* Deep Emerald Gradient Overlay for WCAG AAA Readability */}
          <div className="absolute inset-0 bg-gradient-to-r from-[#024b30]/95 via-[#073824]/90 to-[#024b30]/95 pointer-events-none" />

          {/* Callout Information */}
          <div className="relative z-10 flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-full bg-[#f5b318]/20 border border-[#f5b318]/40 text-[#f5b318] flex items-center justify-center shrink-0 shadow-xs">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm sm:text-base font-bold text-white tracking-tight">
                Are you an employer looking to hire skilled GLA University talent?
              </h4>
              <p className="text-xs sm:text-[13px] text-emerald-100/90 mt-0.5 max-w-2xl leading-relaxed">
                Connect with our Corporate Relations Cell (CRC) to organize campus recruitment drives and hire job-ready professionals.
              </p>
            </div>
          </div>

          {/* Action CTA Button */}
          <a
            href={getMailtoUrl('Corporate Hiring & Placement Enquiry', 'Hire From GLA Online')}
            className="relative z-10 px-5 py-2.5 bg-[#f5b318] hover:bg-[#df9e0f] text-gray-950 text-xs sm:text-sm font-bold rounded-md shrink-0 transition-all duration-200 shadow-md hover:shadow-lg cursor-pointer transform hover:-translate-y-0.5"
          >
            Hire From GLA Online
          </a>
        </div>
      </div>
    </section>
  );
}

export function MeetOurFaculty({ onNavigate }) {
  const [activeVideoFaculty, setActiveVideoFaculty] = useState(null);

  return (
    <section className="bg-white overflow-hidden border-b border-gray-200" id="homepage-faculty-section">
      {/* Top Green Banner matching Screenshot 1 */}
      <div className="relative bg-[#024b30] text-white py-14 sm:py-20 overflow-hidden">
        <picture className="absolute inset-0 w-full h-full pointer-events-none">
          <img
            src="/faculty/banner.webp"
            alt="Meet Our Faculty"
            className="w-full h-full object-cover opacity-30 mix-blend-overlay"
          />
        </picture>
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-white tracking-tight">
            Meet Our Faculty
          </h2>
        </div>
      </div>

      {/* Subhead blockquote text */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-10 sm:pt-14 pb-8 sm:pb-12 text-center">
        <blockquote className="text-xl sm:text-2xl md:text-[1.65rem] text-[#111827] font-normal leading-relaxed tracking-tight">
          GLA Online Education is an initiative by GLA Online University Mathura, built on a strong foundation of academic excellence since 1991.
        </blockquote>
      </div>

      {/* Faculty 4-Column Grid matching Screenshot 1, 2, and 3 */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 sm:pb-24">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-6 gap-y-10 sm:gap-x-7 sm:gap-y-12">
          {facultyData.map((f) => (
            <div key={f.id} className="faculty_item group flex flex-col">
              <div
                onClick={() => f.hasVideo && setActiveVideoFaculty(f)}
                className={`relative rounded-2xl overflow-hidden bg-[#eef2ef] aspect-[3.7/4.6] shadow-2xs transition-all duration-300 ${
                  f.hasVideo ? 'cursor-pointer hover:shadow-lg' : ''
                }`}
              >
                <img
                  src={f.image}
                  alt={f.name}
                  className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                  loading="lazy"
                />
                {f.hasVideo && (
                  <button
                    type="button"
                    aria-label={`Play video for ${f.name}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      setActiveVideoFaculty(f);
                    }}
                    className="absolute bottom-3.5 left-3.5 z-10 w-11 h-11 sm:w-12 sm:h-12 cursor-pointer transition-transform duration-200 hover:scale-110 active:scale-95 drop-shadow-md rounded-full focus:outline-none"
                  >
                    <img
                      src="/faculty/faculty-video-icon.svg"
                      alt="faculty-video-icon"
                      className="w-full h-full block"
                    />
                  </button>
                )}
              </div>
              <div className="mt-3.5 px-0.5">
                <h6 className="font-bold text-[#111827] text-base sm:text-lg tracking-tight leading-snug">
                  {f.name}
                </h6>
                <p className="text-xs sm:text-sm text-[#4b5563] mt-1 font-normal leading-relaxed">
                  {f.department}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Video Modal */}
      {activeVideoFaculty && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setActiveVideoFaculty(null)}
        >
          <div
            className="relative bg-white rounded-2xl overflow-hidden max-w-3xl w-full shadow-2xl animate-in fade-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
              <div>
                <h4 className="font-bold text-gray-900 text-base sm:text-lg">
                  {activeVideoFaculty.name}
                </h4>
                <p className="text-xs text-gray-500 mt-0.5">{activeVideoFaculty.department}</p>
              </div>
              <button
                type="button"
                onClick={() => setActiveVideoFaculty(null)}
                className="p-1.5 rounded-full hover:bg-gray-100 text-gray-500 hover:text-gray-900 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="bg-black aspect-video flex items-center justify-center">
              <video
                autoPlay
                controls
                className="w-full h-full object-contain"
                src={activeVideoFaculty.video}
              >
                Your browser does not support HTML video playback.
              </video>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export const authenticAlumniTestimonials = [
  {
    id: 1,
    name: 'Anuj Kumar',
    degree: '(MBA, July 2024)',
    image: '/alumni/anuj_kumar.webp',
    text: 'For corporate professionals where time is limited, GLA Online offers the perfect solution. The program fit seamlessly with my schedule at TLG India, helping me strengthen business acumen and leadership communication to drive better team results. A truly impactful program for modern leaders.',
  },
  {
    id: 2,
    name: 'Shruti Sharma',
    degree: '(MBA, Jan 2024)',
    image: '/alumni/shruti_sharma.webp',
    text: 'When choosing an online MBA, I looked for credibility, affordability, and job relevance. As a GLA Online alumna since my BBA, I trusted the curriculum, and its focus on industry-specific skills and professional networks has supported my success at Vinovo Software Services. Thank you, GLA Online.',
  },
  {
    id: 3,
    name: 'Umesh Pratap Singh',
    degree: '(MBA, July 2024)',
    image: '/alumni/umesh_pratap_singh.jpg',
    text: 'A great experience meeting my colleagues and batchmates at the alumni meet. It was wonderful to reconnect, share experiences, and build stronger professional relationships. The event also provided an excellent opportunity to expand my network by connecting with professionals from different industries.',
  },
  {
    id: 4,
    name: 'Ankit',
    degree: '(MBA, Jan 2025)',
    image: '/alumni/ankit.webp',
    text: 'Managing LMS operations at O.P. Jindal is demanding, and the GLA Online MBA helped me validate my experience within a high-level management framework. I especially valued the focus on the post-AI business environment. It’s more than a degree—it’s a toolkit for the modern manager. Thank you, GLA Online.',
  },
  {
    id: 5,
    name: 'Mayank Kulshreshtha',
    degree: '(MBA, July 2024)',
    image: '/alumni/mayank_kulshreshtha.webp',
    text: 'I believe leaders must be lifelong learners. My GLA Online MBA set an example for students and faculty. Its flexible learning, live industry sessions, and blend of theory and practice make it a benchmark for online postgraduate education in India. Thank you, GLA Online, for this transformative experience.',
  },
  {
    id: 6,
    name: 'Vineet Kumar',
    degree: '(MBA, July 2024)',
    image: '/alumni/vineet_kumar.webp',
    text: 'The financial world moves fast, and GLA Online keeps pace. As a manager at IDFC Bank, I’ve found the MBA’s industry-relevant, practical curriculum bridges traditional banking with modern analytics, enabling me to deliver fresh, effective insights every day. Thank you, GLA Online.',
  },
  {
    id: 7,
    name: 'Shubham Singh',
    degree: '(MBA, July 2024)',
    image: '/alumni/shubham_singh.webp',
    text: 'My Online MBA through CDOE has been a rewarding journey. The curriculum combines real-world business case studies with technical frameworks, enabling smooth career progression into tier-1 global tech companies. Proud to be an alumnus of GLA Online.',
  },
  {
    id: 8,
    name: 'Animesh Nishant',
    degree: '(MBA, July 2025)',
    image: '/alumni/animesh_nishant.webp',
    text: 'The synergy between live online classes and self-paced learning is unparalleled. The professors bring corporate acumen directly into lectures, providing structured guidance on strategic marketing, operational agility, and organizational growth.',
  },
  {
    id: 9,
    name: 'Ashish',
    degree: '(MBA, Jan 2025)',
    image: '/alumni/ashish.webp',
    text: 'Precision, flexibility, and relevance define the GLA Online curriculum. The digital learning platform and faculty support made it effortless to upskill while balancing full-time workplace responsibilities.',
  },
];

export function AlumniTestimonials({ onNavigate }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [showAllGrid, setShowAllGrid] = useState(false);
  const timerRef = useRef(null);

  const list = authenticAlumniTestimonials;

  // Autoplay rotation every 4s when not hovered or expanded
  useEffect(() => {
    if (isPaused || showAllGrid) return;
    timerRef.current = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % list.length);
    }, 4000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isPaused, showAllGrid, list.length]);

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % list.length);
  };

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev - 1 + list.length) % list.length);
  };

  // 3 visible cards on desktop: starts with Anuj Kumar, Shruti Sharma, Umesh Pratap Singh
  const visibleItems = [
    list[currentIndex % list.length],
    list[(currentIndex + 1) % list.length],
    list[(currentIndex + 2) % list.length],
  ];

  return (
    <section className="gla_learners_section w-full bg-[#1C3A5B] py-16 sm:py-20 lg:py-24" id="alumni-testimonials-section">
      <div className="w-full max-w-[1260px] mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="alumni_hed text-center mb-14">
          <h6 className="text-2xl sm:text-3xl lg:text-[28px] font-medium text-[#F9CE3A] tracking-normal mb-3 font-sans">
            Testimonials from Alumni
          </h6>
          
          {/* Plus toggle button matching screenshot [+] */}
          <button
            type="button"
            onClick={() => setShowAllGrid((prev) => !prev)}
            className="alimni_btn inline-flex items-center justify-center p-1 border border-white/40 hover:border-white rounded transition-all duration-300 transform hover:scale-110 cursor-pointer"
            title={showAllGrid ? 'Switch to slider view' : 'View all alumni testimonials'}
            aria-label="Toggle all alumni testimonials"
          >
            <img
              src="/h-pluse-icon.svg"
              alt="pluse-icon"
              className="w-5 h-5"
            />
          </button>
        </div>

        {/* Testimonials Slider or Expanded Grid */}
        {showAllGrid ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-y-24 gap-x-8 pt-10">
            {list.map((item) => (
              <div key={item.id} className="learner_Bx">
                <div className="learner_txt">
                  <figure>
                    <img
                      src={item.image}
                      alt={item.name}
                      loading="lazy"
                    />
                  </figure>
                  <p>{item.text}</p>
                </div>
                <div className="learners_name">
                  <h4>{item.name}</h4>
                  <h5>{item.degree}</h5>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div
            className="learners_section relative"
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
          >
            {/* Desktop 3-Card View, Tablet 2-Card, Mobile 1-Card */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-y-24 gap-x-8 pt-10">
              {visibleItems.map((item, idx) => (
                <div
                  key={`${item.id}-${idx}`}
                  className={`learner_Bx ${idx === 2 ? 'hidden lg:flex' : idx === 1 ? 'hidden md:flex' : 'flex'}`}
                >
                  <div className="learner_txt">
                    <figure>
                      <img
                        src={item.image}
                        alt={item.name}
                        loading="lazy"
                      />
                    </figure>
                    <p>{item.text}</p>
                  </div>
                  <div className="learners_name">
                    <h4>{item.name}</h4>
                    <h5>{item.degree}</h5>
                  </div>
                </div>
              ))}
            </div>

            {/* Slider Controls: Pagination bullets + Navigation Arrows */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-5 mt-10 sm:mt-14 pt-2">
              {/* Pagination Dots */}
              <div className="flex flex-wrap items-center justify-center gap-2 mx-auto">
                {list.map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setCurrentIndex(idx)}
                    className={`h-2.5 rounded-full transition-all duration-300 cursor-pointer ${
                      currentIndex === idx
                        ? 'w-7 sm:w-8 bg-[#F9CE3A]'
                        : 'w-2.5 bg-white/30 hover:bg-white/60'
                    }`}
                    aria-label={`Go to slide ${idx + 1}`}
                  />
                ))}
              </div>

              {/* Prev / Next Arrows */}
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={handlePrev}
                  className="w-10 h-10 rounded-full border border-white/30 bg-transparent hover:bg-white/15 text-white flex items-center justify-center transition-colors shadow-sm cursor-pointer"
                  aria-label="Previous testimonial"
                >
                  <ChevronLeft className="w-5 h-5 text-white" />
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  className="w-10 h-10 rounded-full border border-white/30 bg-transparent hover:bg-white/15 text-white flex items-center justify-center transition-colors shadow-sm cursor-pointer"
                  aria-label="Next testimonial"
                >
                  <ChevronRight className="w-5 h-5 text-white" />
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
    </section>
  );
}

export const distinguishedAlumniList = [
  {
    name: 'Vineet Kumar',
    role: 'Manager - IDFC Bank',
    batch: 'MBA, Batch of 2024',
    regNo: '2222010711',
    image: '/alumni/vineet_kumar.webp',
  },
  {
    name: 'Anurag Chowdhary',
    role: 'Manager Project - Indian Oil Corporation Limited',
    batch: 'MBA, Batch of 2024',
    regNo: '2222010102',
    image: '/alumni/anurag_chowdhary.webp',
  },
  {
    name: 'Ashish',
    role: 'Associate Director - Deloitte',
    batch: 'MBA, Batch of 2025',
    regNo: '2222000012',
    image: '/alumni/ashish.webp',
  },
  {
    name: 'Shruti Sharma',
    role: 'Account Manager - Vinovo Software Services',
    batch: 'MBA, Batch of 2024',
    regNo: '2200220032',
    image: '/alumni/shruti_sharma.webp',
  },
  {
    name: 'Punit Pratap Singh',
    role: 'Senior Consultant',
    batch: 'MBA, Batch of 2024',
    regNo: '2222010419',
    image: '/alumni/punit_singh.webp',
  },
  {
    name: 'Abhishek Kumar Srivastava',
    role: 'Lead Business Analyst',
    batch: 'MBA, Batch of 2024',
    regNo: '2222010045',
    image: '/alumni/abhishek_srivastava.webp',
  },
  {
    name: 'Abhishek Sharma',
    role: 'Operations Head',
    batch: 'MBA, Batch of 2024',
    regNo: '2222010041',
    image: '/alumni/abhishek_sharma.webp',
  },
  {
    name: 'Alok Kumar Singh',
    role: 'Finance Manager',
    batch: 'MBA, Batch of 2024',
    regNo: '2222010091',
    image: '/alumni/alok_singh.webp',
  },
];

export function WallOfDistinction({ onNavigate }) {
  const [page, setPage] = useState(0);
  // All cards start showing their front photo, interactive on hover or click just like each other
  const [flippedIndex, setFlippedIndex] = useState(null);

  const displayedAlumni = distinguishedAlumniList.slice(page * 4, page * 4 + 4);

  return (
    <section
      className="w-full bg-[#F4F5F6] pt-14 sm:pt-16 lg:pt-20 pb-8 sm:pb-10"
      id="wall-of-distinction-section"
    >
      <div className="w-full max-w-[1260px] mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="mb-8 sm:mb-10">
          <div className="flex items-center gap-2 mb-2">
            <h6 className="text-[20px] sm:text-[22px] lg:text-[24px] text-black font-normal font-sans flex items-center gap-2.5">
              <span>Wall of Distinction</span>
              <button
                type="button"
                onClick={() => onNavigate && onNavigate('/wall-of-distinction')}
                className="inline-flex items-center justify-center w-[20px] h-[20px] hover:scale-115 transition-transform cursor-pointer"
                title="View All Distinguished Alumni"
                aria-label="View all distinguished alumni"
              >
                <img
                  src="/alumni/b-pluse-icon.svg"
                  alt="+"
                  className="w-5 h-5 object-contain"
                />
              </button>
            </h6>
          </div>

          <h3 className="text-[28px] xs:text-[34px] sm:text-[40px] lg:text-[44px] font-bold text-[#436F40] font-sans tracking-[-1.35px] leading-[1.18]">
            Distinguished Alumni
            <span className="block italic font-extrabold text-[#436F40] text-[24px] xs:text-[30px] sm:text-[38px] lg:text-[44px] tracking-[-1.35px] mt-0.5">
              Center for Distance and Online Education
            </span>
          </h3>
        </div>

        {/* 4 Alumni Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
          {displayedAlumni.map((alumnus, idx) => (
            <div
              key={idx}
              className={`wall_distinction_Bx ${flippedIndex === idx ? 'is-flipped' : ''}`}
              onClick={() => setFlippedIndex(flippedIndex === idx ? null : idx)}
            >
              {/* Front of card */}
              <figure>
                <img
                  src={alumnus.image}
                  alt={alumnus.name}
                  className="w-full h-auto aspect-[45/55] object-cover rounded-[5px] grayscale"
                  loading="lazy"
                />
                <div className="main_wall">
                  <h4>{alumnus.name}</h4>
                  <h5>{alumnus.role}</h5>
                  <h6>{alumnus.batch}</h6>
                </div>
              </figure>

              {/* Back of card (flipped 3D) */}
              <figcaption>
                <h4>{alumnus.name}</h4>
                <h5>{alumnus.role}</h5>
                <h6>{alumnus.batch}</h6>
                <p>Reg.NO: {alumnus.regNo}</p>
                <p>{alumnus.batch}</p>
              </figcaption>
            </div>
          ))}
        </div>

        {/* Carousel Pagination Dots if 8 alumni */}
        {distinguishedAlumniList.length > 4 && (
          <div className="flex justify-center items-center gap-2 mt-8 sm:mt-10">
            <button
              type="button"
              onClick={() => {
                setPage(0);
                setFlippedIndex(null);
              }}
              className={`h-2.5 rounded-full transition-all cursor-pointer ${
                page === 0 ? 'w-8 bg-[#436F40]' : 'w-2.5 bg-gray-300 hover:bg-gray-400'
              }`}
              aria-label="Page 1"
            />
            <button
              type="button"
              onClick={() => {
                setPage(1);
                setFlippedIndex(null);
              }}
              className={`h-2.5 rounded-full transition-all cursor-pointer ${
                page === 1 ? 'w-8 bg-[#436F40]' : 'w-2.5 bg-gray-300 hover:bg-gray-400'
              }`}
              aria-label="Page 2"
            />
          </div>
        )}

      </div>
    </section>
  );
}



export function AlumniChapters({ onNavigate }) {
  const alumniFeatures = [
    {
      title: 'Global Alumni Chapters',
      desc: 'Active regional alumni chapters in Delhi-NCR, Mumbai, Bengaluru, Dubai, and Singapore creating vibrant local communities.',
      icon: Globe,
      metric: '12+ Chapters',
    },
    {
      title: 'Annual Alumni Conclaves',
      desc: 'Annual hybrid reunions and leadership summits hosted at Mathura & Greater Noida campuses fostering lifelong bonding.',
      icon: CalendarDays,
      metric: 'Annual Meets',
    },
    {
      title: 'Peer Mentorship & Guidance',
      desc: 'Alumni mentor current learners on career roadmap, industry interview expectations, and transition strategies.',
      icon: UsersRound,
      metric: '1-on-1 Guidance',
    },
    {
      title: 'Executive Referral Network',
      desc: 'Exclusive internal job portal and referral channels connecting alumni across 500+ top enterprises worldwide.',
      icon: MessageSquare,
      metric: '45,000+ GLAdiators',
    },
  ];

  return (
    <section className="gla-sec-py-10 bg-white border-b border-gray-200" id="alumni-engagement-section">
      <div className="gla-container">
        <div className="text-center max-w-3xl mx-auto gla-sec-heading">
          <span className="text-xs sm:text-sm font-bold text-[#024b30] uppercase tracking-wider block mb-1.5">
            Lifelong Network
          </span>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold font-heading text-gray-900 tracking-tight">
            Alumni Engagement
          </h2>
          <p className="text-sm sm:text-base text-gray-600 mt-2.5 leading-relaxed">
            Graduation isn't the finish line; it's the entrance to our global network of 45,000+ GLAdiators creating continuous professional opportunities.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
          {alumniFeatures.map((item, idx) => {
            const IconComp = item.icon;
            return (
              <div
                key={idx}
                className="bg-gray-50/80 rounded-xl p-5 border border-gray-200 hover:border-emerald-600/30 transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="w-10 h-10 rounded-lg bg-emerald-50 text-[#024b30] flex items-center justify-center mb-3">
                    <IconComp className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-bold text-gray-900 font-heading mb-1.5">{item.title}</h3>
                  <p className="text-xs text-gray-600 leading-relaxed">{item.desc}</p>
                </div>
                <div className="mt-4 pt-3 border-t border-gray-200/60 flex items-center justify-between text-xs font-bold text-[#024b30]">
                  <span>{item.metric}</span>
                </div>
              </div>
            );
          })}
        </div>

        <div className="bg-[#024b30] text-white rounded-xl p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-4 shadow-sm">
          <div className="space-y-1 text-center md:text-left">
            <h4 className="text-lg font-bold font-heading text-white">
              Are you a proud GLA Alumnus? Reconnect With Your Alma Mater
            </h4>
            <p className="text-xs text-emerald-100">
              Update your contact details, join chapter events, and explore executive education opportunities.
            </p>
          </div>
          <a
            href={getMailtoUrl('Alumni Network Registration', 'Alumni Section')}
            className="px-5 py-2.5 bg-[#f5b318] hover:bg-[#df9e0f] text-gray-950 font-bold text-xs rounded-md shrink-0 transition-colors shadow-xs"
          >
            Join Alumni Network
          </a>
        </div>
      </div>
    </section>
  );
}

export const authenticCorporateLearners = [
  {
    id: 1,
    name: 'Punit Pratap Singh',
    role: 'AGM R&D Mechanical Testing',
    company: 'Ecocat India',
    degree: 'MBA Business Analytics',
    image: '/corporate/punit_pratap_singh.webp',
  },
  {
    id: 2,
    name: 'Abhishek Kumar Srivastava',
    role: 'Process Engineer & Senior Engineer',
    company: 'Sanden Vikas India Pvt. Ltd.',
    degree: 'MBA Operation and Research',
    image: '/corporate/abhishek_kumar_srivastava.webp',
  },
  {
    id: 3,
    name: 'Abhishek Sharma',
    role: 'Assistant Manager (Strategic Sourcing)',
    company: 'Uniparts India Limited (Ex Indo Autotech Limited)',
    degree: 'MBA Operations',
    image: '/corporate/abhishek_sharma.webp',
  },
  {
    id: 4,
    name: 'Alok Kumar Singh',
    role: 'Asst. Manager R&D',
    company: 'Sanden Vikas India Pvt Ltd (SVL1)',
    degree: 'MBA Marketing',
    image: '/corporate/alok_kumar_singh.webp',
  },
  {
    id: 5,
    name: 'Jitendar Sahu',
    role: 'PPC Department-Engineer',
    company: 'Sanden Vikas India Pvt Ltd (SVL2)',
    degree: 'MBA Marketing',
    image: '/corporate/jitendar_sahu.webp',
  },
  {
    id: 6,
    name: 'Tek Chand',
    role: 'Handling Supply chain activity (Deputy Manager)',
    company: 'Best International Pvt Ltd Organization',
    degree: 'MBA Supply Chain',
    image: '/corporate/tek_chand.webp',
  },
  {
    id: 7,
    name: 'Digamber Sharma',
    role: 'Sr. Engineer Quality and Development',
    company: 'Sanden Vikas India Pvt Ltd.',
    degree: 'MBA Operation Management',
    image: '/corporate/digamber_sharma.webp',
  },
  {
    id: 8,
    name: 'Yash Sisodia',
    role: 'Senior Software Developer',
    company: 'I2v System Pvt Ltd.',
    degree: 'MBA Business Analytics',
    image: '/corporate/yash_sisodia.webp',
  },
];

export function CorporateLearners() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [showAllGrid, setShowAllGrid] = useState(false);
  const [flippedId, setFlippedId] = useState(null);
  const timerRef = useRef(null);

  const list = authenticCorporateLearners;

  // Autoplay rotation every 3.8s when not hovered or expanded
  useEffect(() => {
    if (isPaused || showAllGrid) return;
    timerRef.current = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % list.length);
    }, 3800);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isPaused, showAllGrid, list.length]);

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % list.length);
  };

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev - 1 + list.length) % list.length);
  };

  // Get 4 visible cards for desktop slider
  const visibleLearners = [
    list[currentIndex % list.length],
    list[(currentIndex + 1) % list.length],
    list[(currentIndex + 2) % list.length],
    list[(currentIndex + 3) % list.length],
  ];

  return (
    <section className="corporate-learner-sec w-full bg-[#F9CE3A] py-14 sm:py-18 lg:py-20" id="corporate-learners-section">
      <div className="w-full max-w-[1260px] mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="corporate_learner_Bx text-center mb-8">
          <h4 className="text-xl sm:text-2xl font-normal text-black font-sans">
            Corporate Learner
          </h4>
          <h3 className="text-2xl xs:text-3xl sm:text-4xl lg:text-[44px] font-extrabold text-[#436F40] tracking-tight leading-tight mt-1 mb-2">
            Future-Ready Skills for Today’s <br className="hidden sm:inline" />
            <span>Corporate Leaders</span>
          </h3>
          
          {/* Plus toggle button matching image [+] */}
          <button
            type="button"
            onClick={() => setShowAllGrid((prev) => !prev)}
            className="alimni_btn inline-flex items-center justify-center p-1 border border-black hover:border-gray-800 rounded transition-all duration-300 transform hover:scale-110 cursor-pointer my-2"
            title={showAllGrid ? 'Switch to slider view' : 'View all corporate learners'}
            aria-label="Toggle all corporate learners"
          >
            <img
              src="/b-pluse-icon.svg"
              alt="pluse-icon"
              className="w-5 h-5"
            />
          </button>
        </div>

        {/* Corporate Learner Cards: Slider View (default) or Grid View */}
        {showAllGrid ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {list.map((learner) => (
              <div
                key={learner.id}
                className="corporate_item text-left group cursor-pointer"
                onClick={() => setFlippedId((prev) => (prev === learner.id ? null : learner.id))}
              >
                <div className="corporate_card_figure rounded-2xl overflow-hidden shadow-xs border border-amber-300 bg-white aspect-[1/1.06] relative">
                  {flippedId === learner.id ? (
                    <div className="w-full h-full bg-[#072418] text-white p-5 flex flex-col justify-between animate-in fade-in duration-200">
                      <div>
                        <h4 className="font-bold text-base text-white">{learner.name}</h4>
                        <p className="text-xs text-amber-300 mt-1">{learner.role}</p>
                        <h6 className="text-xs text-gray-300 mt-0.5">{learner.company}</h6>
                        <div className="border-t border-emerald-800/80 my-3 pt-3">
                          <span className="text-[11px] text-gray-400 block uppercase tracking-wider">Program</span>
                          <span className="text-xs font-semibold text-white mt-0.5 block">{learner.degree}</span>
                        </div>
                      </div>
                      <span className="text-[10px] text-emerald-400 font-medium">Click to flip front</span>
                    </div>
                  ) : (
                    <>
                      <img
                        src={learner.image}
                        alt={learner.name}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        loading="lazy"
                      />
                      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/5 transition-colors pointer-events-none" />
                    </>
                  )}
                </div>
                <div className="corporate_main_info pt-3">
                  <h4 className="font-bold text-[17px] text-black leading-snug">
                    {learner.name}
                  </h4>
                  <p className="text-[13.5px] text-black font-normal leading-snug mt-0.5">
                    {learner.role}
                  </p>
                  <h6 className="text-[13px] text-[#222222] font-normal leading-snug mt-0.5">
                    {learner.company}
                  </h6>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div
            className="corporate_slider relative"
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
          >
            {/* Desktop 4-card slider view, Tablet 2-card, Mobile 1-card */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {visibleLearners.map((learner, idx) => (
                <div
                  key={`${learner.id}-${idx}`}
                  className={`corporate_item text-left group cursor-pointer ${
                    idx >= 2 ? 'hidden lg:block' : idx === 1 ? 'hidden sm:block' : 'block'
                  }`}
                  onClick={() => setFlippedId((prev) => (prev === learner.id ? null : learner.id))}
                >
                  <div className="corporate_card_figure rounded-2xl overflow-hidden shadow-xs border border-amber-300 bg-white aspect-[1/1.06] relative">
                    {flippedId === learner.id ? (
                      <div className="w-full h-full bg-[#072418] text-white p-5 flex flex-col justify-between animate-in fade-in duration-200">
                        <div>
                          <h4 className="font-bold text-base text-white">{learner.name}</h4>
                          <p className="text-xs text-amber-300 mt-1">{learner.role}</p>
                          <h6 className="text-xs text-gray-300 mt-0.5">{learner.company}</h6>
                          <div className="border-t border-emerald-800/80 my-3 pt-3">
                            <span className="text-[11px] text-gray-400 block uppercase tracking-wider">Program</span>
                            <span className="text-xs font-semibold text-white mt-0.5 block">{learner.degree}</span>
                          </div>
                        </div>
                        <span className="text-[10px] text-emerald-400 font-medium">Click to flip front</span>
                      </div>
                    ) : (
                      <>
                        <img
                          src={learner.image}
                          alt={learner.name}
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                          loading="lazy"
                        />
                        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/5 transition-colors pointer-events-none" />
                      </>
                    )}
                  </div>
                  <div className="corporate_main_info pt-3">
                    <h4 className="font-bold text-[17px] text-black leading-snug">
                      {learner.name}
                    </h4>
                    <p className="text-[13.5px] text-black font-normal leading-snug mt-0.5">
                      {learner.role}
                    </p>
                    <h6 className="text-[13px] text-[#222222] font-normal leading-snug mt-0.5">
                      {learner.company}
                    </h6>
                  </div>
                </div>
              ))}
            </div>

            {/* Slider Navigation Arrows matching screenshot (< > in square boxes) */}
            <div className="corporate_slider_arrow flex justify-center gap-2 mt-8">
              <button
                type="button"
                onClick={handlePrev}
                className="w-8 h-8 border border-black bg-transparent hover:bg-black/10 text-black flex items-center justify-center transition-colors cursor-pointer"
                aria-label="Previous corporate learners"
              >
                <ChevronLeft className="w-4 h-4 text-black" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                className="w-8 h-8 border border-black bg-transparent hover:bg-black/10 text-black flex items-center justify-center transition-colors cursor-pointer"
                aria-label="Next corporate learners"
              >
                <ChevronRight className="w-4 h-4 text-black" />
              </button>
            </div>
          </div>
        )}

      </div>
    </section>
  );
}

export default PlacementSection;

