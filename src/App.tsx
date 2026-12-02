import React, { useState, useEffect, Suspense, lazy } from 'react';
import Navbar from './components/layout/Navbar.js';
import MobileMenu from './components/layout/MobileMenu.js';
import Footer from './components/layout/Footer.js';

const SearchModal = lazy(() => import('./components/common/SearchModal.js'));
const AdmissionPopup = lazy(() => import('./components/popup/AdmissionPopup.js'));

// Primary Home Page (eagerly loaded for optimal LCP/FCP)
import HomePage from './pages/HomePage.js';

// Secondary & Admin Pages (code-split via React.lazy to reduce initial JS bundle)
const AboutOverviewPage = lazy(() => import('./pages/AboutOverviewPage.js'));
const AboutLeadershipPage = lazy(() => import('./pages/AboutLeadershipPage.js'));
const AboutAccreditationsPage = lazy(() => import('./pages/AboutAccreditationsPage.js'));
const AdmissionProcedurePage = lazy(() => import('./pages/AdmissionProcedurePage.js'));
const AdmissionEligibilityPage = lazy(() => import('./pages/AdmissionEligibilityPage.js'));
const AdmissionFeeStructurePage = lazy(() => import('./pages/AdmissionFeeStructurePage.js'));
const AdmissionEvaluationPage = lazy(() => import('./pages/AdmissionEvaluationPage.js'));
const AdmissionAcademicCalendarPage = lazy(() => import('./pages/AdmissionAcademicCalendarPage.js'));
const ProgramsListingPage = lazy(() => import('./pages/ProgramsListingPage.js'));
const ProgramDetailPage = lazy(() => import('./pages/ProgramDetailPage.js'));
const FacultyPage = lazy(() => import('./pages/FacultyPage.js'));
const EventsPage = lazy(() => import('./pages/EventsPage.js'));
const FaqPage = lazy(() => import('./pages/FaqPage.js'));
const TestimonialsPage = lazy(() => import('./pages/TestimonialsPage.js'));
const BlogPage = lazy(() => import('./pages/BlogPage.js'));
const BlogPostPage = lazy(() => import('./pages/BlogPostPage.js'));
const ContactUsPage = lazy(() => import('./pages/ContactUsPage.js'));
const LegalPages = lazy(() => import('./pages/LegalPages.js'));
const ApplyPage = lazy(() => import('./pages/ApplyPage.js'));
const StudentLoginPage = lazy(() => import('./pages/StudentLoginPage.js'));
const AdminPortalPage = lazy(() => import('./pages/AdminPortalPage.js'));

import { Phone, MessageCircle, GraduationCap, X, Home, BookOpen, ArrowLeft } from 'lucide-react';
import { CONTACT_INFO, dispatchLeadSubmission, getWhatsAppUrl } from './lib/constants.js';
import { programsData } from './data/programs.js';

const KNOWN_ROUTE_META: Record<string, { title: string; description: string }> = {
  '/': {
    title: 'GLA Online University | UGC Entitled Online Degree Programs',
    description:
      'Official online education portal of GLA Online University offering UGC-entitled and NAAC A+ accredited MBA, MCA, BBA, BCA, and B.Com (Hons.) programs with 100% placement assistance and no-cost EMI.',
  },
  '/about-us': {
    title: 'About GLA Online University | Legacy, Vision & NAAC A+ Accreditation',
    description:
      'Discover GLA Online University (CDOE), our NAAC A+ accreditation, UGC-DEB entitlement, academic legacy, and career-focused digital learning ecosystem.',
  },
  '/about': {
    title: 'About GLA Online University | Legacy, Vision & NAAC A+ Accreditation',
    description:
      'Discover GLA Online University (CDOE), our NAAC A+ accreditation, UGC-DEB entitlement, academic legacy, and career-focused digital learning ecosystem.',
  },
  '/about-us/overview': {
    title: 'About GLA Online University | Legacy, Vision & NAAC A+ Accreditation',
    description:
      'Discover GLA Online University (CDOE), our NAAC A+ accreditation, UGC-DEB entitlement, academic legacy, and career-focused digital learning ecosystem.',
  },
  '/about-us/gla-online-advantage': {
    title: 'The GLA Online Advantage | GLA Online University',
    description:
      'Learn why thousands of learners choose GLA Online University for live faculty sessions, flexible LMS access, affordable EMI plans, and placement support.',
  },
  '/about-us/leadership': {
    title: 'University Leadership | GLA Online University',
    description:
      'Meet the academic leaders, vice chancellor, directors, and governance team guiding GLA University Centre for Distance and Online Education.',
  },
  '/about-us/recognitions-accreditations': {
    title: 'Recognitions & Accreditations | GLA Online University',
    description:
      'Verify GLA Online University accreditations including NAAC A+ (3.46 CGPA), UGC-DEB entitlement, NIRF rankings, AICTE, and WES global recognition.',
  },
  '/accreditations': {
    title: 'Recognitions & Accreditations | GLA Online University',
    description:
      'Verify GLA Online University accreditations including NAAC A+ (3.46 CGPA), UGC-DEB entitlement, and NIRF rankings.',
  },
  '/recognitions': {
    title: 'Recognitions & Accreditations | GLA Online University',
    description:
      'Verify GLA Online University accreditations including NAAC A+ (3.46 CGPA), UGC-DEB entitlement, and NIRF rankings.',
  },
  '/approvals': {
    title: 'Recognitions & Accreditations | GLA Online University',
    description:
      'Verify GLA Online University statutory approvals, UGC-DEB entitlement, and NAAC A+ accreditation.',
  },
  '/admission/admission-procedure': {
    title: 'Admission Procedure | GLA Online University',
    description:
      'Step-by-step online admission process for GLA Online University degree programs: registration, document verification, fee payment, and LMS activation.',
  },
  '/admissions/admission-procedure': {
    title: 'Admission Procedure | GLA Online University',
    description:
      'Step-by-step online admission process for GLA Online University degree programs.',
  },
  '/admission/eligibility': {
    title: 'Eligibility Criteria | GLA Online University',
    description:
      'Check academic eligibility criteria for GLA Online MBA, MCA, BBA, BCA, and B.Com (Hons.) programs.',
  },
  '/admissions/eligibility': {
    title: 'Eligibility Criteria | GLA Online University',
    description:
      'Check academic eligibility criteria for GLA Online MBA, MCA, BBA, BCA, and B.Com (Hons.) programs.',
  },
  '/admission/fee-structure': {
    title: 'Fee Structure & EMI Plans | GLA Online University',
    description:
      'Transparent semester-wise fee structure, one-time payment discounts, and 0% no-cost EMI plans for all GLA Online degree programs.',
  },
  '/admissions/fee-structure': {
    title: 'Fee Structure & EMI Plans | GLA Online University',
    description:
      'Transparent semester-wise fee structure and 0% no-cost EMI plans for GLA Online degree programs.',
  },
  '/admission/evaluation-system': {
    title: 'Examination & Evaluation System | GLA Online University',
    description:
      'Learn about GLA Online continuous internal assessment, proctored end-semester examinations, grading credits, and degree parity.',
  },
  '/admissions/evaluation-system': {
    title: 'Examination & Evaluation System | GLA Online University',
    description:
      'Learn about GLA Online continuous internal assessment and proctored examination guidelines.',
  },
  '/admission/academic-calendar': {
    title: 'Academic Calendar | GLA Online University',
    description:
      'View important semester start dates, exam schedules, assignment deadlines, and academic sessions for GLA Online University.',
  },
  '/admissions/academic-calendar': {
    title: 'Academic Calendar | GLA Online University',
    description:
      'View important semester start dates, exam schedules, and academic sessions for GLA Online University.',
  },
  '/program': {
    title: 'Online Degree Programs | GLA Online University',
    description:
      'Explore UGC-entitled Online MBA, MCA, BBA, BCA, and B.Com (Hons.) programs designed for working professionals and students.',
  },
  '/programs': {
    title: 'Online Degree Programs | GLA Online University',
    description:
      'Explore UGC-entitled Online MBA, MCA, BBA, BCA, and B.Com (Hons.) programs designed for working professionals and students.',
  },
  '/program/postgraduate': {
    title: 'Online Postgraduate Programs (MBA & MCA) | GLA Online University',
    description:
      'Compare NAAC A+ accredited Online MBA and Online MCA postgraduate degree programs from GLA Online University.',
  },
  '/programs/postgraduate': {
    title: 'Online Postgraduate Programs (MBA & MCA) | GLA Online University',
    description:
      'Compare NAAC A+ accredited Online MBA and Online MCA postgraduate degree programs from GLA Online University.',
  },
  '/program/undergraduate': {
    title: 'Online Undergraduate Programs (BBA, BCA, B.Com) | GLA Online University',
    description:
      'Compare UGC-entitled Online BBA, BCA, and B.Com (Hons.) undergraduate degree programs from GLA Online University.',
  },
  '/programs/undergraduate': {
    title: 'Online Undergraduate Programs (BBA, BCA, B.Com) | GLA Online University',
    description:
      'Compare UGC-entitled Online BBA, BCA, and B.Com (Hons.) undergraduate degree programs from GLA Online University.',
  },
  '/program/online-mba': {
    title: 'Online MBA Program | GLA Online University',
    description:
      '2-year UGC-entitled Online MBA with 7 industry specializations, live faculty sessions, and 100% placement assistance at GLA Online University.',
  },
  '/program/online-mca': {
    title: 'Online MCA Program | GLA Online University',
    description:
      '2-year UGC-entitled Online MCA specializing in Cloud Computing, Data Science & AI, Full Stack Development, and Cyber Security.',
  },
  '/program/online-bba': {
    title: 'Online BBA Program | GLA Online University',
    description:
      '3-year UGC-entitled Online BBA building management, finance, marketing, and business analytics skills with flexible online study.',
  },
  '/program/online-bca': {
    title: 'Online BCA Program | GLA Online University',
    description:
      '3-year UGC-entitled Online BCA covering programming, web technologies, cloud infrastructure, and software engineering.',
  },
  '/program/online-bcom': {
    title: 'Online B.Com (Hons.) Program | GLA Online University',
    description:
      '3-year UGC-entitled Online B.Com (Honours) in Accounting, Banking & Insurance, International Business, and Fintech.',
  },
  '/program/online-bcom-hons': {
    title: 'Online B.Com (Hons.) Program | GLA Online University',
    description:
      '3-year UGC-entitled Online B.Com (Honours) in Accounting, Banking & Insurance, International Business, and Fintech.',
  },
  '/faculty': {
    title: 'Distinguished Faculty | GLA Online University',
    description:
      'Learn from experienced professors, industry practitioners, and Ph.D. mentors at GLA University Centre for Distance and Online Education.',
  },
  '/events': {
    title: 'News & Events | GLA Online University',
    description:
      'Stay updated with GLA Online University convocations, industry webinars, media coverage, and CDOE student events.',
  },
  '/news-events': {
    title: 'News & Events | GLA Online University',
    description:
      'Stay updated with GLA Online University convocations, industry webinars, media coverage, and CDOE student events.',
  },
  '/faq': {
    title: 'Frequently Asked Questions | GLA Online University',
    description:
      'Find answers on UGC degree validity, online proctored exams, fee EMI options, LMS access, and placement support at GLA Online.',
  },
  '/testimonials': {
    title: 'Student Testimonials & Reviews | GLA Online University',
    description:
      'Read verified stories and career outcomes from GLA Online University students, alumni, and parents.',
  },
  '/wall-of-distinction': {
    title: 'Wall of Distinction — Distinguished Alumni | GLA Online University',
    description:
      'Celebrate successful GLA University Online alumni working across leading global enterprises.',
  },
  '/blogs': {
    title: 'Career & Education Blog | GLA Online University',
    description:
      'Explore career guides, Online MBA & MCA insights, syllabus breakdowns, and higher education news from GLA Online University.',
  },
  '/blog': {
    title: 'Career & Education Blog | GLA Online University',
    description:
      'Explore career guides, Online MBA & MCA insights, syllabus breakdowns, and higher education news from GLA Online University.',
  },
  '/contact-us': {
    title: 'Contact Admissions Desk | GLA Online University',
    description:
      'Reach the GLA Online University Admissions Helpdesk via phone, WhatsApp, email, or online enquiry form for instant counselling.',
  },
  '/apply': {
    title: 'Apply Online 2026 | GLA Online University',
    description:
      'Complete your 2026-27 admission application to GLA Online University MBA, MCA, BBA, BCA, or B.Com (Hons.) in minutes.',
  },
  '/student-login': {
    title: 'Student LMS Portal Login | GLA Online University',
    description:
      'Access the GLA Online Learning Management System (LMS) for recorded lectures, live classes, study materials, and exam schedules.',
  },
  '/terms-conditions': {
    title: 'Terms & Conditions | GLA Online University',
    description:
      'Review the terms and conditions governing the use of the GLA Online University portal and admission services.',
  },
  '/privacy-policy': {
    title: 'Privacy Policy | GLA Online University',
    description:
      'Read how GLA Online University collects, protects, and uses student enquiry and admission information.',
  },
  '/disclaimer': {
    title: 'Disclaimer | GLA Online University',
    description:
      'Official disclaimer regarding GLA Online University program information, academic calendars, and fee updates.',
  },
  '/mandatory-disclosure': {
    title: 'Mandatory Disclosure | GLA Online University',
    description:
      'View UGC-DEB mandatory disclosures, statutory approvals, and institutional governance details for GLA University CDOE.',
  },
};

const CANONICAL_ALIAS_MAP: Record<string, string> = {
  '/about': '/about-us/overview',
  '/about-us': '/about-us/overview',
  '/about-us/gla-online-advantage': '/about-us/overview',
  '/accreditations': '/about-us/recognitions-accreditations',
  '/recognitions': '/about-us/recognitions-accreditations',
  '/approvals': '/about-us/recognitions-accreditations',
  '/admissions/admission-procedure': '/admission/admission-procedure',
  '/admissions/eligibility': '/admission/eligibility',
  '/admissions/fee-structure': '/admission/fee-structure',
  '/admissions/evaluation-system': '/admission/evaluation-system',
  '/admissions/academic-calendar': '/admission/academic-calendar',
  '/programs': '/program',
  '/programs/postgraduate': '/program/postgraduate',
  '/programs/undergraduate': '/program/undergraduate',
  '/program/online-bcom': '/program/online-bcom-hons',
  '/programs/online-mba': '/program/online-mba',
  '/programs/online-mca': '/program/online-mca',
  '/programs/online-bba': '/program/online-bba',
  '/programs/online-bca': '/program/online-bca',
  '/programs/online-bcom': '/program/online-bcom-hons',
  '/programs/online-bcom-hons': '/program/online-bcom-hons',
  '/news-events': '/events',
  '/blog': '/blogs',
};

function getCanonicalAppPath(cleanPath: string): string {
  if (CANONICAL_ALIAS_MAP[cleanPath]) return CANONICAL_ALIAS_MAP[cleanPath];
  if (cleanPath.startsWith('/blog/')) return `/blogs/${cleanPath.slice('/blog/'.length)}`;
  if (cleanPath.startsWith('/news-events/')) return '/events';
  return cleanPath;
}

function isValidProgramSlug(slug: string): boolean {
  if (!slug) return false;
  return programsData.some(
    (p: any) =>
      p.slug === slug ||
      p.id === slug ||
      (Array.isArray(p.aliases) && p.aliases.includes(slug))
  );
}

function isKnownAppPath(cleanPath: string): boolean {
  if (KNOWN_ROUTE_META[cleanPath]) return true;
  if (cleanPath === '' || cleanPath === '/') return true;
  if (cleanPath === '/admin' || cleanPath.startsWith('/admin/') || cleanPath === '/admin-leads') return true;
  if (cleanPath.startsWith('/news-events')) return true;
  if (cleanPath === '/blogs/category' || cleanPath.startsWith('/blogs/category/')) return true;
  if (cleanPath.startsWith('/blogs/') || cleanPath.startsWith('/blog/')) return true;
  if (cleanPath.startsWith('/program/') || cleanPath.startsWith('/programs/')) {
    const slug = cleanPath.replace(/^\/(program|programs)\//, '');
    return isValidProgramSlug(slug);
  }
  return false;
}

function PageSuspenseFallback() {
  return (
    <div className="min-h-[55vh] flex items-center justify-center bg-white">
      <div className="flex flex-col items-center gap-3 text-gray-500">
        <div className="w-8 h-8 border-3 border-[#024b30] border-t-transparent rounded-full animate-spin" />
        <span className="text-xs font-semibold tracking-wide">Loading GLA Online University...</span>
      </div>
    </div>
  );
}

function NotFoundPage({ onNavigate }: { onNavigate: (path: string) => void }) {
  return (
    <section className="py-16 sm:py-24 bg-slate-50 min-h-[65vh] flex items-center justify-center px-4">
      <div className="max-w-xl w-full bg-white rounded-3xl border border-gray-200 shadow-lg p-8 sm:p-10 text-center space-y-5">
        <span className="inline-block bg-[#f5b318] text-gray-950 text-xs font-black px-3 py-1 rounded-full uppercase tracking-wider">
          404 Error
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold font-heading text-gray-900">
          Page Not Found
        </h1>
        <p className="text-sm text-gray-600 leading-relaxed">
          The page you are looking for may have been moved, renamed, or does not exist on GLA Online University.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#024b30] hover:bg-[#013824] text-white text-xs sm:text-sm font-bold rounded-xl shadow cursor-pointer transition-colors"
          >
            <Home className="w-4 h-4 text-[#f5b318]" />
            <span>Back to Home</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('/program')}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-emerald-50 hover:bg-emerald-100 text-[#024b30] border border-emerald-200 text-xs sm:text-sm font-bold rounded-xl cursor-pointer transition-colors"
          >
            <GraduationCap className="w-4 h-4" />
            <span>Explore Programs</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('/blogs')}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-white hover:bg-gray-50 text-gray-700 border border-gray-300 text-xs sm:text-sm font-bold rounded-xl cursor-pointer transition-colors"
          >
            <BookOpen className="w-4 h-4" />
            <span>Career Blog</span>
          </button>
        </div>
      </div>
    </section>
  );
}

export default function App() {
  const [currentPath, setCurrentPath] = useState('/');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isApplyModalOpen, setIsApplyModalOpen] = useState(false);
  const [selectedProgramForApply, setSelectedProgramForApply] = useState(null);
  const [isModalSubmitting, setIsModalSubmitting] = useState(false);
  const [modalSuccessMsg, setModalSuccessMsg] = useState('');
  const [modalErrorMsg, setModalErrorMsg] = useState('');

  // Initialize route from current location
  useEffect(() => {
    const handleLocationChange = () => {
      const path = `${window.location.pathname || '/'}${window.location.search || ''}`;
      setCurrentPath(path);
      window.scrollTo(0, 0);
    };

    // Set initial path
    handleLocationChange();

    window.addEventListener('popstate', handleLocationChange);
    return () => window.removeEventListener('popstate', handleLocationChange);
  }, []);

  const navigate = (path) => {
    try {
      window.history.pushState({}, '', path);
    } catch {
      // In restricted iframe environments
    }
    setCurrentPath(path);
    setIsMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Sync canonical URL, OpenGraph/Twitter meta tags, robots, and page title cleanly for any connected domain
  useEffect(() => {
    try {
      const [rawPathOnly] = currentPath.split('?');
      const cleanPath = rawPathOnly.replace(/\/$/, '') || '/';
      const canonicalPath = getCanonicalAppPath(cleanPath);
      const origin = window.location.origin || '';
      const absoluteUrl = `${origin}${canonicalPath}`;

      const canonicalEl = document.querySelector('link[rel="canonical"]');
      if (canonicalEl) canonicalEl.setAttribute('href', absoluteUrl);

      const ogUrlEl = document.querySelector('meta[property="og:url"]');
      if (ogUrlEl) ogUrlEl.setAttribute('content', absoluteUrl);

      const isAdminRoute = cleanPath === '/admin' || cleanPath.startsWith('/admin/') || cleanPath === '/admin-leads';
      const isBlogDetailRoute =
        (cleanPath.startsWith('/blog/') || cleanPath.startsWith('/blogs/')) &&
        !cleanPath.startsWith('/blogs/category/');
      const isKnownRoute = isKnownAppPath(cleanPath);

      const robotsEl = document.querySelector('meta[name="robots"]');
      if (robotsEl && !isBlogDetailRoute) {
        robotsEl.setAttribute('content', isAdminRoute || !isKnownRoute ? 'noindex, nofollow' : 'index, follow');
      }

      if (!isBlogDetailRoute) {
        let meta = KNOWN_ROUTE_META[canonicalPath] || KNOWN_ROUTE_META[cleanPath];
        if (!meta && cleanPath.startsWith('/blogs/category/')) {
          meta = KNOWN_ROUTE_META['/blogs'];
        } else if (!meta && (cleanPath.startsWith('/program/') || cleanPath.startsWith('/programs/'))) {
          const slug = cleanPath.replace(/^\/(program|programs)\//, '');
          const normalized = `/program/${slug === 'online-bcom' ? 'online-bcom-hons' : slug}`;
          meta = KNOWN_ROUTE_META[normalized] || KNOWN_ROUTE_META['/program'];
        } else if (isAdminRoute) {
          meta = {
            title: 'Admin CMS Portal | GLA Online University',
            description: 'GLA Online University Content Management & Student Lead Administration Portal.',
          };
        } else if (!isKnownRoute) {
          meta = {
            title: 'Page Not Found | GLA Online University',
            description: 'The requested page could not be found on GLA Online University.',
          };
        } else if (!meta) {
          meta = KNOWN_ROUTE_META['/'];
        }

        document.title = meta.title;
        const setMetaContent = (selector: string, content: string) => {
          const el = document.querySelector(selector);
          if (el) el.setAttribute('content', content);
        };
        setMetaContent('meta[name="description"]', meta.description);
        setMetaContent('meta[property="og:title"]', meta.title);
        setMetaContent('meta[property="og:description"]', meta.description);
        setMetaContent('meta[property="og:type"]', 'website');
        setMetaContent('meta[name="twitter:title"]', meta.title);
        setMetaContent('meta[name="twitter:description"]', meta.description);
      }
    } catch {
      // Ignore DOM update errors in non-browser environments
    }
  }, [currentPath]);

  useEffect(() => {
    if (!isApplyModalOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsApplyModalOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isApplyModalOpen]);

  const openApply = (program = null) => {
    setSelectedProgramForApply(program);
    setIsApplyModalOpen(true);
  };

  // Render current view based on path
  const renderCurrentPage = () => {
    // Normalize path and query
    const [rawPathOnly, queryString = ''] = currentPath.split('?');
    const cleanPath = rawPathOnly.replace(/\/$/, '') || '/';
    const queryParams = new URLSearchParams(queryString);

    // Exact routes
    if (cleanPath === '/' || cleanPath === '') {
      return <HomePage onNavigate={navigate} onOpenApply={openApply} />;
    }
    if (
      cleanPath === '/about-us/overview' ||
      cleanPath === '/about-us/gla-online-advantage' ||
      cleanPath === '/about-us' ||
      cleanPath === '/about'
    ) {
      return <AboutOverviewPage onNavigate={navigate} onOpenApply={openApply} />;
    }
    if (cleanPath === '/about-us/leadership') {
      return <AboutLeadershipPage />;
    }
    if (
      cleanPath === '/about-us/recognitions-accreditations' ||
      cleanPath === '/accreditations' ||
      cleanPath === '/recognitions' ||
      cleanPath === '/approvals'
    ) {
      return <AboutAccreditationsPage onNavigate={navigate} onOpenApply={openApply} />;
    }
    if (cleanPath === '/admission/admission-procedure' || cleanPath === '/admissions/admission-procedure') {
      return <AdmissionProcedurePage onNavigate={navigate} onOpenApply={openApply} />;
    }
    if (cleanPath === '/admission/eligibility' || cleanPath === '/admissions/eligibility') {
      return <AdmissionEligibilityPage onNavigate={navigate} onOpenApply={openApply} />;
    }
    if (cleanPath === '/admission/fee-structure' || cleanPath === '/admissions/fee-structure') {
      return <AdmissionFeeStructurePage onOpenApply={openApply} />;
    }
    if (cleanPath === '/admission/evaluation-system' || cleanPath === '/admissions/evaluation-system') {
      return <AdmissionEvaluationPage />;
    }
    if (cleanPath === '/admission/academic-calendar' || cleanPath === '/admissions/academic-calendar') {
      return <AdmissionAcademicCalendarPage />;
    }

    // Program listings & category filters (supporting /program, /programs, /programs/postgraduate, /programs?category=pg, etc.)
    if (
      cleanPath === '/program' ||
      cleanPath === '/programs' ||
      cleanPath === '/program/postgraduate' ||
      cleanPath === '/programs/postgraduate' ||
      cleanPath === '/program/undergraduate' ||
      cleanPath === '/programs/undergraduate'
    ) {
      let initialCat = 'All Programs';
      if (
        cleanPath.includes('postgraduate') ||
        queryParams.get('category') === 'pg' ||
        queryParams.get('level') === 'pg'
      ) {
        initialCat = 'Postgraduate Programs';
      } else if (
        cleanPath.includes('undergraduate') ||
        queryParams.get('category') === 'ug' ||
        queryParams.get('level') === 'ug'
      ) {
        initialCat = 'Undergraduate Programs';
      }
      return <ProgramsListingPage onNavigate={navigate} onOpenApply={openApply} initialCategory={initialCat} />;
    }

    // Program detail pages (both /program/:slug and /programs/:slug)
    if (cleanPath.startsWith('/program/') || cleanPath.startsWith('/programs/')) {
      const slug = cleanPath.replace(/^\/(program|programs)\//, '');
      if (isValidProgramSlug(slug)) {
        return (
          <ProgramDetailPage
            programSlug={slug}
            onNavigate={navigate}
            onOpenApply={openApply}
          />
        );
      }
      return <NotFoundPage onNavigate={navigate} />;
    }
    if (cleanPath === '/faculty') {
      return <FacultyPage />;
    }
    if (cleanPath === '/events' || cleanPath === '/news-events' || cleanPath.startsWith('/news-events')) {
      return <EventsPage onNavigate={navigate} />;
    }
    if (cleanPath === '/faq') {
      return <FaqPage onNavigate={navigate} />;
    }
    if (cleanPath === '/testimonials') {
      return <TestimonialsPage initialCategory="Students" />;
    }
    if (cleanPath === '/wall-of-distinction') {
      return <TestimonialsPage initialCategory="Alumni" />;
    }
    if (cleanPath === '/blog' || cleanPath === '/blogs') {
      return <BlogPage onNavigate={navigate} />;
    }
    if (cleanPath.startsWith('/blogs/category/')) {
      const catSlug = cleanPath.replace('/blogs/category/', '');
      return <BlogPage onNavigate={navigate} categorySlug={catSlug} />;
    }
    if (cleanPath.startsWith('/blogs/')) {
      const slug = cleanPath.replace('/blogs/', '');
      return <BlogPostPage slug={slug} onNavigate={navigate} />;
    }
    if (cleanPath.startsWith('/blog/')) {
      const slug = cleanPath.replace('/blog/', '');
      return <BlogPostPage slug={slug} onNavigate={navigate} />;
    }
    if (cleanPath === '/contact-us') {
      return <ContactUsPage />;
    }
    if (cleanPath === '/apply') {
      return <ApplyPage initialProgram={selectedProgramForApply} onNavigate={navigate} />;
    }
    if (cleanPath === '/student-login') {
      return <StudentLoginPage onNavigate={navigate} />;
    }
    if (cleanPath === '/admin-leads' || cleanPath === '/admin' || cleanPath.startsWith('/admin/')) {
      return <AdminPortalPage currentPath={currentPath} onNavigate={navigate} />;
    }
    if (cleanPath === '/terms-conditions') {
      return <LegalPages type="terms" />;
    }
    if (cleanPath === '/privacy-policy') {
      return <LegalPages type="privacy" />;
    }
    if (cleanPath === '/disclaimer') {
      return <LegalPages type="disclaimer" />;
    }
    if (cleanPath === '/mandatory-disclosure') {
      return <LegalPages type="mandatory" />;
    }

    // Unknown Route 404 Fallback
    return <NotFoundPage onNavigate={navigate} />;
  };

  const isAdminView = (() => {
    const clean = currentPath.split('?')[0].replace(/\/$/, '') || '/';
    return clean === '/admin' || clean.startsWith('/admin/') || clean === '/admin-leads';
  })();

  if (isAdminView) {
    return (
      <div className="min-h-screen bg-slate-50 text-gray-900 font-sans selection:bg-[#0e3820] selection:text-white">
        <Suspense fallback={<PageSuspenseFallback />}>
          {renderCurrentPage()}
        </Suspense>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-white text-gray-900 font-sans selection:bg-[#0e3820] selection:text-white">
      {/* Main Navbar matching official site and image.png */}
      <Navbar
        currentPath={currentPath}
        onNavigate={navigate}
        onToggleSearch={() => setIsSearchOpen(true)}
        onToggleMobileMenu={() => setIsMobileMenuOpen(true)}
        onOpenApply={() => openApply()}
      />

      {/* Mobile Drawer Menu */}
      <MobileMenu
        isOpen={isMobileMenuOpen}
        onClose={() => setIsMobileMenuOpen(false)}
        currentPath={currentPath}
        onNavigate={navigate}
        onOpenApply={() => openApply()}
      />

      {/* Page Content View */}
      <main className="flex-grow">
        <Suspense fallback={<PageSuspenseFallback />}>
          {renderCurrentPage()}
        </Suspense>
      </main>

      {/* Global Comprehensive Footer */}
      <Footer
        onNavigate={navigate}
        onOpenApply={() => openApply()}
      />

      {/* Interactive Global Search Modal (lazy-loaded only when opened) */}
      {isSearchOpen && (
        <Suspense fallback={null}>
          <SearchModal
            isOpen={isSearchOpen}
            onClose={() => setIsSearchOpen(false)}
            onNavigate={navigate}
          />
        </Suspense>
      )}

      {/* Timed & Triggered Lead Generation Admission Popup (lazy-loaded) */}
      <Suspense fallback={null}>
        <AdmissionPopup />
      </Suspense>

      {/* Floating Action Strip for inner pages */}
      {currentPath !== '/' && (
        <aside aria-label="Quick Actions" className="fixed right-0 top-1/2 -translate-y-1/2 z-40 hidden md:flex flex-col space-y-2">
          <button
            onClick={() => openApply()}
            className="bg-[#0e3820] hover:bg-[#092615] text-white py-3 px-1.5 rounded-l-xl text-xs font-black tracking-wider uppercase shadow-xl transition-all [writing-mode:vertical-lr] rotate-180 flex items-center justify-center cursor-pointer border-y border-l border-emerald-500/30"
            title="Apply for Admission"
          >
            <span className="py-1">Apply Now 2026</span>
          </button>
        </aside>
      )}

      {/* Floating WhatsApp & Calling Buttons - Compact, professional scale per official reference */}
      <aside
        aria-label="Contact Helpline and WhatsApp"
        className="fixed bottom-16 md:bottom-6 right-3 sm:right-5 z-40 flex flex-col items-center gap-2"
        id="floating-contact-buttons"
      >
        {/* Calling Button */}
        <a
          href={CONTACT_INFO.telLink || `tel:${CONTACT_INFO.phone}`}
          aria-label="Call GLA Online Helpline"
          className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[#FFC20E] hover:bg-[#e6ae0c] text-[#0F2344] flex items-center justify-center shadow-md hover:shadow-lg hover:scale-105 active:scale-95 transition-all duration-200 cursor-pointer group relative"
          title={`Call Helpline: ${CONTACT_INFO.phone}`}
        >
          <Phone className="w-4 h-4 sm:w-4.5 sm:h-4.5 fill-current" />
          <span className="absolute right-full mr-2.5 top-1/2 -translate-y-1/2 bg-[#013320] text-white text-[11px] font-semibold py-1 px-2.5 rounded shadow-lg whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none border border-emerald-700/50 hidden sm:block">
            Call Helpline: {CONTACT_INFO.phone}
          </span>
        </a>

        {/* WhatsApp Button */}
        <a
          href={getWhatsAppUrl(currentPath)}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat with GLA University Online on WhatsApp"
          className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[#25D366] hover:bg-[#20ba5a] text-white flex items-center justify-center shadow-md hover:shadow-lg hover:scale-105 active:scale-95 transition-all duration-200 cursor-pointer group relative"
          title="WhatsApp GLA University Online"
        >
          <MessageCircle className="w-4.5 h-4.5 sm:w-5 sm:h-5 fill-current" />
          <span className="absolute right-full mr-2.5 top-1/2 -translate-y-1/2 bg-[#013320] text-white text-[11px] font-semibold py-1 px-2.5 rounded shadow-lg whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none border border-emerald-700/50 hidden sm:block">
            WhatsApp GLA Online Desk
          </span>
        </a>
      </aside>

      {/* Sticky Bottom Action Bar for Mobile View */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-gray-200 p-2.5 flex items-center gap-2 shadow-2xl">
        <a
          href={CONTACT_INFO.telLink || `tel:${CONTACT_INFO.phone}`}
          className="flex-1 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-800 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5"
        >
          <Phone className="w-3.5 h-3.5 text-[#024b30]" />
          <span>Call Us</span>
        </a>

        <button
          onClick={() => openApply()}
          className="flex-[2] py-2.5 bg-[#024b30] hover:bg-[#013824] text-white rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 shadow cursor-pointer"
        >
          <GraduationCap className="w-4 h-4 text-[#f5b318]" />
          <span>Apply Online 2026</span>
        </button>
      </div>

      {/* Instant Apply Modal (when user clicks Apply Now buttons across pages) */}
      {isApplyModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-2.5 sm:p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-labelledby="fast-track-apply-title"
          onClick={() => setIsApplyModalOpen(false)}
        >
          <div
            className="relative w-full max-w-lg bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-8 shadow-2xl border border-gray-200 animate-in fade-in zoom-in-95 duration-200 max-h-[92vh] overflow-y-auto overscroll-contain"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setIsApplyModalOpen(false)}
              aria-label="Close application modal"
              className="absolute top-3.5 right-3.5 sm:top-4 sm:right-4 p-2 rounded-full hover:bg-gray-100 text-gray-400 hover:text-gray-700 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="text-center mb-5 sm:mb-6">
              <span className="text-[10px] font-black text-[#f5b318] bg-[#024b30] px-3 py-1 rounded-full uppercase tracking-wider">
                Admissions Open 2026-27
              </span>
              <h3 id="fast-track-apply-title" className="text-xl sm:text-2xl font-bold font-heading text-gray-900 mt-2">
                Fast-Track Application
              </h3>
              <p className="text-xs text-gray-500 mt-1">
                {selectedProgramForApply
                  ? `Applying for: ${selectedProgramForApply.title}`
                  : 'Get free eligibility counselling & instant fee breakdown'}
              </p>
            </div>

            {modalSuccessMsg ? (
              <div className="py-6 text-center space-y-3">
                <div className="w-12 h-12 rounded-full bg-[#024b30] text-[#f5b318] flex items-center justify-center mx-auto">
                  <GraduationCap className="w-6 h-6" />
                </div>
                <h4 className="text-xl font-bold text-gray-900">Application Received!</h4>
                <p className="text-xs text-gray-600 max-w-sm mx-auto leading-relaxed">
                  {modalSuccessMsg}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setIsApplyModalOpen(false);
                    setModalSuccessMsg('');
                  }}
                  className="px-4 py-2 bg-[#024b30] hover:bg-[#013824] text-white text-xs font-bold rounded-xl cursor-pointer"
                >
                  Close
                </button>
              </div>
            ) : (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  setIsModalSubmitting(true);
                  setModalErrorMsg('');
                  const formElement = e.currentTarget;
                  const data = new FormData(formElement);
                  try {
                    const res = await dispatchLeadSubmission({
                      name: data.get('fullName'),
                      email: data.get('email'),
                      phone: data.get('phone'),
                      whatsapp: data.get('phone'),
                      program: data.get('program') || selectedProgramForApply?.title || 'Master of Business Administration (MBA)',
                      source: 'Fast-Track Application Modal',
                      website: data.get('website') || ''
                    });
                    if (res && res.success === false) {
                      throw new Error(res.error || 'Submission failed');
                    }
                    setModalSuccessMsg(`Your fast-track application has been logged (Ref: ${res?.referenceId || 'GLA-FAST-TRACK'}). An admissions officer will contact you shortly.`);
                    setTimeout(() => {
                      setIsApplyModalOpen(false);
                      setModalSuccessMsg('');
                    }, 4000);
                  } catch (err: any) {
                    setModalErrorMsg(err?.message || 'Failed to submit fast-track application. Please try again.');
                  } finally {
                    setIsModalSubmitting(false);
                  }
                }}
                className="space-y-3.5 text-xs sm:text-sm"
              >
                <input
                  type="text"
                  name="website"
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden="true"
                  className="hidden"
                />
                {modalErrorMsg && (
                  <div className="p-2.5 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl font-medium text-center">
                    {modalErrorMsg}
                  </div>
                )}
                <div>
                  <label className="block font-semibold text-gray-700 text-xs mb-1">Full Name *</label>
                  <input
                    name="fullName"
                    type="text"
                    required
                    placeholder="Enter candidate name"
                    className="w-full px-3.5 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#024b30] outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-gray-700 text-xs mb-1">Email *</label>
                    <input
                      name="email"
                      type="email"
                      required
                      placeholder="email@example.com"
                      className="w-full px-3.5 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#024b30] outline-none"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-gray-700 text-xs mb-1">Mobile *</label>
                    <input
                      name="phone"
                      type="tel"
                      required
                      pattern="[0-9+\-\s()]{10,16}"
                      title="Please enter a valid 10-digit mobile number"
                      placeholder="10-digit number"
                      className="w-full px-3.5 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#024b30] outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-gray-700 text-xs mb-1">Select Program *</label>
                  <select
                    name="program"
                    defaultValue={selectedProgramForApply?.title || 'Master of Business Administration (MBA)'}
                    className="w-full px-3.5 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#024b30] outline-none bg-white font-medium"
                  >
                    <option value="Master of Business Administration (MBA)">Master of Business Administration (MBA)</option>
                    <option value="Master of Computer Applications (MCA)">Master of Computer Applications (MCA)</option>
                    <option value="Bachelor of Business Administration (BBA)">Bachelor of Business Administration (BBA)</option>
                    <option value="Bachelor of Computer Applications (BCA)">Bachelor of Computer Applications (BCA)</option>
                    <option value="Bachelor of Commerce (Hons.) [B.Com]">Bachelor of Commerce (Hons.) [B.Com]</option>
                  </select>
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={isModalSubmitting}
                    className="w-full py-3 bg-[#024b30] hover:bg-[#013824] disabled:opacity-75 text-white font-bold rounded-xl shadow transition-colors flex items-center justify-center gap-2 cursor-pointer"
                  >
                    {isModalSubmitting ? (
                      <span className="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <>
                        <GraduationCap className="w-4 h-4 text-[#f5b318]" />
                        <span>Submit Fast-Track Application</span>
                      </>
                    )}
                  </button>
                </div>

                <p className="text-[10px] text-gray-500 text-center">
                  By clicking submit, you authorize GLA Online to contact you via SMS, Email or Call.
                </p>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
