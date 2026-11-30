import React, { useState, useEffect, useRef } from 'react';
import { Mail, Phone, Search, Menu, ChevronDown, ArrowRight, ExternalLink } from 'lucide-react';
import GlaLogo from '../common/GlaLogo.js';
import { CONTACT_INFO, getMailtoUrl } from '../../lib/constants.js';
import progMba from '../../assets/images/prog_mba.webp';
import progMca from '../../assets/images/prog_mca.webp';
import progBba from '../../assets/images/prog_bba.webp';
import progBca from '../../assets/images/prog_bca.webp';
import progBcom from '../../assets/images/prog_bcom.webp';
import hPluseIcon from '../../assets/images/h_pluse_icon.svg';

export default function Navbar({
  currentPath,
  onNavigate,
  onToggleMobileMenu,
  onToggleSearch,
  onOpenApply,
}) {
  const [activeDropdown, setActiveDropdown] = useState(null);
  const [isScrolled, setIsScrolled] = useState(false);
  const navContainerRef = useRef(null);
  const headerRef = useRef(null);

  // Background contrast on scroll
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 15);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close dropdown on outside click or escape
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (headerRef.current && !headerRef.current.contains(event.target)) {
        setActiveDropdown(null);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setActiveDropdown(null);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const handleNavClick = (path, e) => {
    if (e) e.preventDefault();
    setActiveDropdown(null);
    onNavigate(path);
  };

  const handleProgramCardClick = (slug) => {
    setActiveDropdown(null);
    onNavigate(`/program/${slug}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // 5 Official Programs for the Mega Menu
  const megaMenuPrograms = [
    {
      id: 'online-mba',
      slug: 'online-mba',
      level: 'PG',
      prefix: 'Master of',
      name: 'Business Administration',
      fullTitle: 'Online MBA - Master of Business Administration',
      image: progMba,
      specializations: [
        'Banking and Financial Services',
        'Business Analytics',
        'Operations Management',
        'Supply Chain Management',
        'Finance Management',
        'Human Resource Management',
        'Information Technology Management',
        'Marketing Management',
      ],
    },
    {
      id: 'online-mca',
      slug: 'online-mca',
      level: 'PG',
      prefix: 'Master of',
      name: 'Computer Applications',
      fullTitle: 'Online MCA – Master of Computer Applications',
      image: progMca,
      specializations: [
        'Cloud Computing & DevOps',
        'Data Science & Artificial Intelligence',
        'Full Stack Web Development',
        'Cyber Security & Network Defense',
      ],
    },
    {
      id: 'online-bba',
      slug: 'online-bba',
      level: 'UG',
      prefix: 'Bachelor of',
      name: 'Business Administration',
      fullTitle: 'Online BBA - Bachelor of Business Administration',
      image: progBba,
      specializations: [
        'Financial Management',
        'Human Resource Management',
        'Marketing Management',
        'Business Logistics & Supply Chain',
      ],
    },
    {
      id: 'online-bca',
      slug: 'online-bca',
      level: 'UG',
      prefix: 'Bachelor of',
      name: 'Computer Applications',
      fullTitle: 'Online BCA - Bachelor of Computer Applications',
      image: progBca,
      specializations: [
        'Software Development',
        'Web Technologies & Frameworks',
        'Database & Cloud Administration',
        'IT Infrastructure & Security',
      ],
    },
    {
      id: 'online-bcom',
      slug: 'online-bcom-hons',
      level: 'UG',
      prefix: 'Bachelor of',
      name: 'Commerce (Hons.)',
      fullTitle: 'Online B.Com (Hons.) - Bachelor of Commerce',
      image: progBcom,
      specializations: [
        'International Finance & Accounting',
        'Corporate Accounting & Taxation',
        'Banking & Financial Operations',
        'Fintech & Auditing',
      ],
    },
  ];

  // Primary navigation data matching IMAGE 1 and the official GLA Online IA
  const primaryNavItems = [
    {
      title: 'About Us',
      path: '/about-us/overview',
      submenu: [
        { title: 'Overview', path: '/about-us/overview' },
        { title: 'Leadership', path: '/about-us/leadership' },
        { title: 'Recognitions & Accreditations', path: '/about-us/recognitions-accreditations' },
      ],
    },
    {
      title: 'Admissions',
      path: '/admission/admission-procedure',
      submenu: [
        { title: 'Admission Procedure', path: '/admission/admission-procedure' },
        { title: 'Eligibility Criteria', path: '/admission/eligibility' },
        { title: 'Fee Structure', path: '/admission/fee-structure' },
        { title: 'Evaluation System', path: '/admission/evaluation-system' },
        { title: 'Academic Calendar', path: '/admission/academic-calendar' },
      ],
    },
    {
      title: 'Programs',
      path: '/program',
      isProgramDropdown: true,
    },
    {
      title: 'Contact Us',
      path: '/contact-us',
    },
  ];

  const isHomePage = currentPath === '/';
  const isProgramPage = currentPath.startsWith('/program');
  const isProgramsOpen = activeDropdown === 2;

  return (
    <>
      <header
        ref={headerRef}
        className={`transition-colors duration-300 z-50 ${
          isProgramsOpen
            ? 'fixed top-0 left-0 right-0 bg-[#F9CE3A] text-gray-900 shadow-2xl border-b border-[#e5ba2b]'
            : isHomePage
            ? isScrolled
              ? 'sticky top-0 bg-[#0F2344]/95 backdrop-blur-md shadow-lg border-b border-white/10 min-[1025px]:fixed min-[1025px]:top-0 min-[1025px]:left-0 min-[1025px]:right-0'
              : 'sticky top-0 bg-[#0F2344] border-b border-white/10 min-[1025px]:border-b-0 min-[1025px]:absolute min-[1025px]:top-0 min-[1025px]:left-0 min-[1025px]:right-0 min-[1025px]:bg-transparent'
            : isProgramPage
            ? isScrolled
              ? 'sticky top-0 bg-[#186434]/95 backdrop-blur-md shadow-lg border-b border-white/10'
              : 'sticky top-0 bg-[#186434] border-b border-white/10'
            : isScrolled
            ? 'sticky top-0 bg-[#0F2344]/95 backdrop-blur-md shadow-lg border-b border-white/10'
            : 'sticky top-0 bg-[#0F2344] border-b border-white/10'
        }`}
        id="main-site-header"
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between py-2 min-[1025px]:py-2.5">
            
            {/* Brand Logo - Official GLA Online Logo */}
            <a
              href="/"
              onClick={(e) => handleNavClick('/', e)}
              className="flex items-center group focus:outline-none shrink-0"
              id="navbar-brand-logo"
              aria-label="GLA University Online - #GharSeGlobal"
            >
              <GlaLogo
                variant="navbar"
                isYellowBg={isProgramsOpen}
                showSlogan={isProgramsOpen}
              />
            </a>

            {/* Desktop Right Side: 2-Tier Layout Matching IMAGE 1 */}
            <div
              className="hidden min-[1025px]:flex flex-col items-end justify-center gap-2"
              ref={navContainerRef}
            >
              {/* Top Utility Area:
                  Email | Phone | Apply Now | Student Login */}
              <div
                className={`flex items-center gap-4 xl:gap-5 text-xs transition-colors ${
                  isProgramsOpen ? 'text-gray-900' : 'text-white'
                }`}
              >
                {/* Email */}
                <a
                  href={getMailtoUrl('Admission & Program Enquiry', 'Navbar')}
                  className={`flex items-center gap-1.5 transition-colors ${
                    isProgramsOpen
                      ? 'text-gray-900 hover:text-black font-medium'
                      : 'hover:text-[#FFC20E]'
                  }`}
                  id="header-email-link"
                >
                  <Mail
                    className={`w-3.5 h-3.5 ${
                      isProgramsOpen ? 'text-gray-900' : 'text-white/80'
                    }`}
                  />
                  <span className="font-normal text-[13px]">
                    {CONTACT_INFO.email}
                  </span>
                </a>

                {/* Phone */}
                <a
                  href={CONTACT_INFO.telLink || `tel:${CONTACT_INFO.phone}`}
                  className={`flex items-center gap-1.5 transition-colors ${
                    isProgramsOpen
                      ? 'text-gray-900 hover:text-black font-medium'
                      : 'hover:text-[#FFC20E]'
                  }`}
                  id="header-phone-link"
                >
                  <Phone
                    className={`w-3.5 h-3.5 ${
                      isProgramsOpen ? 'text-gray-900' : 'text-white/80'
                    }`}
                  />
                  <span className="font-medium text-[13px]">
                    {CONTACT_INFO.phone}
                  </span>
                </a>

                {/* Apply Now Button (Signature Dark Green) */}
                <button
                  onClick={onOpenApply}
                  id="header-top-apply-btn"
                  className="bg-[#386d3d] hover:bg-[#2d5730] text-white font-semibold text-[14px] xl:text-[15px] h-[36px] xl:h-[38px] px-4 xl:px-[18px] rounded-[5px] flex items-center justify-center transition-all cursor-pointer shadow-xs active:scale-95"
                >
                  Apply Now
                </button>
              </div>

              {/* Bottom Navigation Row:
                  About Us | Admissions | Programs | Contact Us | Search | Divider | Hamburger */}
              <div className="flex items-center gap-5 xl:gap-7 select-none">
                <nav
                  className={`flex items-center gap-5 xl:gap-7 text-[15px] xl:text-[16px] font-[500] transition-colors ${
                    isProgramsOpen ? 'text-gray-900' : 'text-white'
                  }`}
                  aria-label="Primary Navigation"
                >
                  {primaryNavItems.map((item, idx) => {
                    const hasSubmenu = Boolean(item.submenu || item.isProgramDropdown);
                    const isOpen = activeDropdown === idx;

                    return (
                      <div
                        key={item.title}
                        className="relative group py-1"
                        onMouseEnter={() => hasSubmenu && setActiveDropdown(idx)}
                      >
                        <button
                          onClick={(e) => {
                            if (!hasSubmenu) {
                              handleNavClick(item.path, e);
                            } else {
                              setActiveDropdown(isOpen ? null : idx);
                            }
                          }}
                          id={`nav-item-${idx}`}
                          className={`flex items-center gap-1.5 transition-colors cursor-pointer py-1 ${
                            isProgramsOpen
                              ? idx === 2
                                ? 'text-gray-900 font-bold border-b-2 border-gray-900'
                                : 'text-gray-900 hover:text-[#186534]'
                              : isOpen
                              ? 'text-[#FFC20E]'
                              : 'text-white hover:text-[#FFC20E]'
                          }`}
                          aria-expanded={isOpen}
                          aria-haspopup={hasSubmenu ? 'true' : undefined}
                        >
                          <span>{item.title}</span>
                          {hasSubmenu && (
                            <ChevronDown
                              className={`w-3.5 h-3.5 transition-transform duration-200 ${
                                isOpen
                                  ? 'rotate-180'
                                  : isProgramsOpen
                                  ? 'text-gray-900'
                                  : 'text-white/80 group-hover:text-[#FFC20E]'
                              }`}
                            />
                          )}
                        </button>

                        {/* Bridge overlay to ensure cursor never drops hover while moving into menu */}
                        {hasSubmenu && isOpen && (
                          <div className="absolute top-full left-0 right-0 h-2 bg-transparent" />
                        )}

                        {/* Standard Submenu Dropdown (About Us, Admissions) */}
                        {item.submenu && isOpen && (
                          <div
                            onMouseLeave={() => setActiveDropdown(null)}
                            className="absolute top-[calc(100%+6px)] left-0 w-56 bg-white rounded-md shadow-2xl border border-gray-100 py-2 z-50 animate-in fade-in slide-in-from-top-1 duration-150 text-gray-800"
                          >
                            {item.submenu.map((sub, sIdx) => (
                              <a
                                key={sub.title}
                                href={sub.path}
                                onClick={(e) => handleNavClick(sub.path, e)}
                                id={`submenu-item-${idx}-${sIdx}`}
                                className="block px-4 py-2 text-[13px] font-medium text-gray-700 hover:text-[#3F8738] hover:bg-emerald-50/80 transition-colors"
                              >
                                {sub.title}
                              </a>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </nav>

                {/* Search Icon */}
                <button
                  onClick={onToggleSearch}
                  id="desktop-search-toggle"
                  aria-label="Search GLA Online"
                  className={`p-1 transition-colors cursor-pointer rounded focus:outline-none ${
                    isProgramsOpen
                      ? 'text-gray-900 hover:text-[#186534]'
                      : 'text-white hover:text-[#FFC20E]'
                  }`}
                  title="Search website"
                >
                  <Search className="w-5 h-5" />
                </button>

                {/* Thin Vertical Divider */}
                <div
                  className={`h-5 w-[1px] ${
                    isProgramsOpen ? 'bg-gray-500/50' : 'bg-white/40'
                  }`}
                />

                {/* Hamburger / Menu Icon (Opens comprehensive drawer) */}
                <button
                  onClick={onToggleMobileMenu}
                  id="desktop-menu-toggle"
                  aria-label="Open full website menu"
                  className={`p-1 transition-colors cursor-pointer rounded focus:outline-none ${
                    isProgramsOpen
                      ? 'text-gray-900 hover:text-[#186534]'
                      : 'text-white hover:text-[#FFC20E]'
                  }`}
                  title="Open full menu"
                >
                  <Menu className="w-6 h-6" />
                </button>
              </div>
            </div>

            {/* Mobile & Tablet Right Bar (<= 1024px) */}
            <div className="flex min-[1025px]:hidden items-center gap-1.5 xs:gap-2 sm:gap-3 shrink-0">
              {/* Quick Call */}
              <a
                href={CONTACT_INFO.telLink || `tel:${CONTACT_INFO.phone}`}
                className={`p-1.5 sm:p-2 rounded transition-colors hidden xs:inline-flex items-center gap-1.5 ${
                  isProgramsOpen ? 'text-gray-900' : 'text-white/90 hover:text-[#fab417]'
                }`}
                aria-label={`Call Admissions ${CONTACT_INFO.phone}`}
              >
                <Phone className="w-4 h-4 sm:w-4.5 sm:h-4.5" />
                <span className="hidden md:inline text-xs font-medium">{CONTACT_INFO.phone}</span>
              </a>

              {/* Quick Search */}
              <button
                onClick={onToggleSearch}
                id="mobile-search-btn"
                aria-label="Open Search"
                className={`p-1.5 sm:p-2 rounded transition-colors cursor-pointer ${
                  isProgramsOpen ? 'text-gray-900' : 'text-white/90 hover:text-[#fab417]'
                }`}
              >
                <Search className="w-4 h-4 sm:w-4.5 sm:h-4.5" />
              </button>

              {/* Apply Now Quick Button */}
              <button
                onClick={onOpenApply}
                id="mobile-apply-now-btn"
                className="bg-[#386d3d] hover:bg-[#2d5730] text-white text-[11px] sm:text-xs font-bold px-2.5 sm:px-3.5 py-1 sm:py-1.5 rounded shadow-xs active:scale-95 transition-all cursor-pointer"
              >
                Apply Now
              </button>

              {/* Hamburger Button */}
              <button
                onClick={onToggleMobileMenu}
                id="mobile-drawer-toggle"
                aria-label="Open navigation menu drawer"
                className={`p-1 sm:p-1.5 transition-colors focus:outline-none ${
                  isProgramsOpen ? 'text-gray-900' : 'text-white hover:text-[#fab417]'
                }`}
              >
                <Menu className="w-6 h-6" />
              </button>
            </div>

          </div>

          {/* Programs Mega Menu */}
          {isProgramsOpen && (
            <div
              className="w-full pt-4 pb-8 sm:pb-12 animate-in fade-in slide-in-from-top-2 duration-200 select-none border-t border-amber-400/40"
              onMouseEnter={() => setActiveDropdown(2)}
              onMouseLeave={() => setActiveDropdown(null)}
              id="programs-megamenu-panel"
            >
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5 sm:gap-4 lg:gap-4.5 xl:gap-5">
                {megaMenuPrograms.map((prog) => (
                  <div
                    key={prog.id}
                    id={`megamenu-card-${prog.slug}`}
                    onClick={() => handleProgramCardClick(prog.slug)}
                    className="group/card relative cursor-pointer rounded-[14px] overflow-hidden shadow-md hover:shadow-2xl transition-all duration-300 bg-gray-900 aspect-[3/4.2] flex flex-col justify-end select-none border border-black/10"
                    title={`Click to view details for ${prog.fullTitle}`}
                  >
                    {/* Card Photo */}
                    <img
                      src={prog.image}
                      alt={prog.fullTitle}
                      className="absolute inset-0 w-full h-full object-cover object-center group-hover/card:scale-105 transition-transform duration-500"
                      loading="eager"
                    />

                    {/* PG / UG Badge at Top Right */}
                    <div className="absolute top-3 right-3 z-20">
                      <span className="bg-[#2F6435] text-white text-[11px] sm:text-xs font-bold px-2 py-0.5 rounded-[2px] tracking-wider uppercase shadow-xs">
                        {prog.level}
                      </span>
                    </div>

                    {/* Bottom Dark Gradient and Text */}
                    <div className="relative z-10 p-3 sm:p-4 bg-gradient-to-t from-black/95 via-black/60 to-transparent flex items-end justify-between gap-2">
                      <div className="text-left">
                        <p className="text-[12px] sm:text-[13px] text-gray-200 font-medium leading-none mb-1">
                          {prog.prefix}
                        </p>
                        <h3 className="text-[14px] sm:text-[15px] xl:text-[16px] font-bold text-white leading-tight">
                          {prog.name}
                        </h3>
                      </div>

                      {/* Plus Icon inside White Box matching h-pluse-icon.svg */}
                      <div className="w-6 h-6 border border-white/90 rounded-[2px] flex items-center justify-center text-white shrink-0 group-hover/card:bg-white group-hover/card:text-gray-900 transition-colors shadow-xs">
                        <img src={hPluseIcon} alt="view details" className="w-3.5 h-3.5" />
                      </div>
                    </div>

                    {/* Slide-up Specialization Listing on Hover */}
                    <div className="absolute inset-0 bg-[#0f2344]/95 text-white p-4 flex flex-col justify-between opacity-0 group-hover/card:opacity-100 transition-opacity duration-300 z-30 pointer-events-auto">
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <span className="bg-[#2F6435] text-white text-[10px] font-bold px-2 py-0.5 rounded-[2px]">
                            {prog.level}
                          </span>
                          <span className="text-[11px] text-[#F9CE3A] font-semibold">Click for Details</span>
                        </div>
                        <h4 className="text-[13px] font-bold text-white mb-2 leading-tight">
                          {prog.fullTitle}
                        </h4>
                        <p className="text-[11px] font-bold text-[#F9CE3A] uppercase tracking-wider mb-1.5">
                          Specialization for
                        </p>
                        <ul className="space-y-1 text-[11px] text-gray-200 max-h-[160px] overflow-y-auto pr-1 custom-scrollbar">
                          {prog.specializations.map((spec, sIdx) => (
                            <li
                              key={sIdx}
                              onClick={(e) => {
                                e.stopPropagation();
                                handleProgramCardClick(prog.slug);
                              }}
                              className="flex items-start gap-1.5 leading-snug py-1 px-1.5 rounded hover:bg-white/10 hover:text-[#F9CE3A] cursor-pointer transition-colors group/spec"
                              title={`Click to view ${spec} details`}
                            >
                              <span className="w-1.5 h-1.5 rounded-full bg-[#F9CE3A] mt-1 shrink-0 group-hover/spec:scale-125 transition-transform" />
                              <span className="group-hover/spec:underline">{spec}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleProgramCardClick(prog.slug);
                        }}
                        id={`megamenu-view-details-${prog.slug}`}
                        className="mt-2 w-full py-2 bg-[#2F6435] hover:bg-[#244f2a] text-white text-xs font-bold rounded flex items-center justify-center gap-1.5 transition-colors cursor-pointer shadow-md active:scale-98"
                      >
                        <span>View Program Details</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>
      </header>

      {/* Dim backdrop overlay below the header when Mega Menu is open */}
      {isProgramsOpen && (
        <div
          onClick={() => setActiveDropdown(null)}
          className="fixed inset-0 bg-black/60 z-40 transition-opacity animate-in fade-in duration-200"
          style={{ top: headerRef.current ? `${headerRef.current.offsetHeight}px` : '100px' }}
          aria-hidden="true"
        />
      )}
    </>
  );
}
