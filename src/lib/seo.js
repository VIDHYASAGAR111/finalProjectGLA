// SEO configuration and Schema.org generators
import { CONTACT_INFO } from './constants.js';

export const defaultSEO = {
  title: 'GLA Online University | UGC Entitled Online Degree Programs',
  description: 'Official online education portal of GLA Online University offering UGC-entitled and NAAC A+ accredited MBA, MCA, BBA, BCA, and B.Com (Hons.) programs with 100% placement assistance and no-cost EMI.',
  url: '/',
  siteName: 'GLA Online University',
  image: 'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&w=1200&q=80',
};

export const pageSEO = {
  home: {
    title: 'GLA Online University | UGC Entitled Online Degree Programs',
    description: "Upgrade your skills with India's most affordable education hub. NAAC A+ Accredited 3.46 Score. 100% Placement Assistance with 3K+ Hiring Partners.",
  },
  aboutOverview: {
    title: 'Overview & Legacy | GLA Online University',
    description: '28+ years of academic excellence and 46,000+ GLAdiators. Learn about the legacy, journey, and vision of GLA Online University.',
  },
  leadership: {
    title: 'Leadership That Shapes Learning | GLA Online University',
    description: 'Meet the visionary leadership of GLA Online University including Chancellor Shri Narayan Das Agrawal, VC, CEO and Directors.',
  },
  recognitions: {
    title: 'Recognitions & Accreditations | GLA Online University',
    description: 'UGC-DEB Entitled, NAAC A+ Accredited (3.46), AICTE approved, NIRF ranked, WES recognized online degrees from GLA Online.',
  },
  admissionProcedure: {
    title: 'Admission Procedure | Step-by-Step Guide | GLA Online University',
    description: 'Applying to GLA Online is quick, easy, and entirely online in 6 simple steps with instant document verification.',
  },
  eligibility: {
    title: 'Eligibility Criteria for Online Programs | GLA Online University',
    description: 'Check eligibility criteria for online MBA, MCA, BBA, BCA, and B.Com (Hons.) programs designed for learners and professionals.',
  },
  feeStructure: {
    title: 'Transparent Fee Structure & No-Cost EMI | GLA Online University',
    description: 'Explore course-wise affordable fee structures with flexible per-semester or yearly payments and No-Cost EMI options.',
  },
  evaluationSystem: {
    title: 'Evaluation System & Grading Scheme | GLA Online University',
    description: 'Clear, transparent & outcome-driven 10-point relative grading system with 70% term-end examination and 30% internal assessment.',
  },
  academicCalendar: {
    title: 'Academic Calendars | Download Schedules | GLA Online University',
    description: 'Official timelines and academic schedules for Jan and July admission batches across all online degree programs.',
  },
  programs: {
    title: 'Online Degree Programs | MBA, MCA, BBA, BCA, B.Com | GLA Online',
    description: 'Explore UGC-entitled online undergraduate and postgraduate degree programs with future-ready industry specializations.',
  },
  faculty: {
    title: 'Meet Our Faculty | Academic Mentors | GLA Online University',
    description: 'Learn from distinguished academicians and experienced industry veterans dedicated to personalized online mentoring.',
  },
  events: {
    title: 'Events @ GLA | News, Convocations, Bootcamps | GLA Online',
    description: 'Stay updated with latest webinars, industrial workshops, guest lectures, hackathons, and cultural activities at GLA Online.',
  },
  faq: {
    title: 'Frequently Asked Questions (FAQs) | GLA Online University',
    description: 'Get verified answers regarding UGC recognition, exams, fee payment, LMS access, degrees, and placement support.',
  },
  testimonials: {
    title: 'Student & Alumni Testimonials | Success Stories | GLA Online',
    description: 'Read how thousands of working professionals and students accelerated their career growth with GLA Online degrees.',
  },
  blog: {
    title: 'Education & Career Blog | Insights & Guides | GLA Online',
    description: 'Expert career guides, MBA/MCA syllabus breakdowns, industry trends, and online education advantages.',
  },
  contact: {
    title: 'Contact Us | Mathura & Greater Noida Campuses | GLA Online',
    description: 'Get in touch with GLA Online admissions team via phone, email, or visit our Mathura and Greater Noida campuses.',
  },
};

export function generateOrganizationSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'EducationalOrganization',
    name: 'GLA Online University',
    url: '/',
    logo: '/logo.png',
    email: CONTACT_INFO.email,
    telephone: CONTACT_INFO.phone,
    address: {
      '@type': 'PostalAddress',
      streetAddress: '17km Stone, NH-19, Mathura-Delhi Road, P.O. Chaumuhan',
      addressLocality: 'Mathura',
      addressRegion: 'Uttar Pradesh',
      postalCode: '281406',
      addressCountry: 'IN',
    },
    sameAs: []
  };
}
