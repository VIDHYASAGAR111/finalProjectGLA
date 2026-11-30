// Application-wide University Identity & Centralized Lead/Contact Constants

export const UNIVERSITY_CONFIG = {
  name: 'GLA Online University',
  shortName: 'GLA University',
  slug: 'gla',
  tagline: 'UGC-Entitled & NAAC A+ Accredited Online Degree Programs',
  primaryColor: '#024b30',
  darkColor: '#013320',
  accentColor: '#f5b318',
  courses: [
    'Master of Business Administration (MBA)',
    'Master of Computer Applications (MCA)',
    'Bachelor of Business Administration (BBA)',
    'Bachelor of Computer Applications (BCA)',
    'Bachelor of Commerce (Hons.) [B.Com]',
  ],
};

export const POPUP_DELAY = 4000; // Initial delay (ms) before admission popup appears
export const POPUP_REPEAT_INTERVAL = 22000; // Recurring interval (20-22s) if user hasn't submitted yet

export const CONTACT_INFO = {
  email: 'onlineadmissionguide@gmail.com',
  phone: '+91 6388603391',
  rawPhone: '6388603391',
  telLink: 'tel:+916388603391',
  whatsappNumber: '+916388603391',
  whatsappLink:
    'https://api.whatsapp.com/send?phone=916388603391&text=' +
    encodeURIComponent(
      '[GLA University Online - Website Enquiry]\nHi, I am contacting from the GLA University Online website. Please share admission, eligibility & fee details.'
    ),
  mathuraCampus: {
    title: 'GLA Online Mathura Campus',
    address: '17km Stone, NH-19, Mathura-Delhi Road, P.O. Chaumuhan, Mathura-281 406 (U.P.) India',
  },
  noidaCampus: {
    title: 'GLA Online Greater Noida Campus',
    address: '15-A, ILM Road, Knowledge Park 2, Greater Noida - 201310 India',
  },
  applyPortalUrl: '/apply',
  studentLoginUrl: '/student-login',
  leadDestination: {
    primaryEmail: 'onlineadmissionguide@gmail.com',
    primaryPhone: '+91 6388603391',
    whatsapp: '+91 6388603391',
  },
};

const resolvePathLabel = (path = '') => {
  const clean = String(path || '/').split('?')[0].replace(/\/$/, '') || '/';
  const labels = {
    '/': 'Home Page',
    '/program/online-mba': 'Online MBA',
    '/program/online-mca': 'Online MCA',
    '/program/online-bba': 'Online BBA',
    '/program/online-bca': 'Online BCA',
    '/program/online-bcom-hons': 'Online B.Com (Hons.)',
    '/admission/fee-structure': 'Fee Structure',
    '/admission/eligibility': 'Eligibility Criteria',
    '/admission/admission-procedure': 'Admission Procedure',
    '/contact-us': 'Contact Us Page',
    '/apply': 'Apply Online Page',
    '/faq': 'FAQ Page',
  };
  if (labels[clean]) return labels[clean];
  if (clean.startsWith('/program/') || clean.startsWith('/programs/')) {
    return clean.replace(/^\/(program|programs)\//, '').replace(/-/g, ' ').toUpperCase();
  }
  if (clean.startsWith('/blog/') || clean.startsWith('/blogs/')) {
    return 'Blog Article';
  }
  return 'Official Website';
};

export const getWhatsAppUrl = (pagePath = '', customNote = '') => {
  const digits = CONTACT_INFO.whatsappNumber.replace(/\D/g, '');
  const contextLabel = customNote || resolvePathLabel(pagePath);
  const text = [
    '[GLA University Online - Website Enquiry]',
    `Hi Team, I am messaging from the GLA University Online website (${contextLabel}).`,
    'Please share program, admission & fee details.',
  ].join('\n');
  return `https://api.whatsapp.com/send?phone=${digits}&text=${encodeURIComponent(text)}`;
};

export const getMailtoUrl = (subjectSuffix = 'Admission & Program Enquiry', contextLabel = 'Website') => {
  const subject = `[GLA University Online] ${subjectSuffix}`;
  const body = [
    'Hello GLA University Online Admissions Team,',
    '',
    `I am contacting you from the GLA University Online website (${contextLabel}).`,
    'Please share the relevant details for my enquiry:',
    '',
    'Name: ',
    'Mobile / WhatsApp: ',
    'Program of Interest: ',
  ].join('\n');
  return `mailto:${CONTACT_INFO.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
};

// Configurable media host for faculty video stream archives
export const FACULTY_VIDEO_BASE_URL =
  (typeof import.meta !== 'undefined' && import.meta.env?.VITE_FACULTY_VIDEO_BASE_URL) ||
  'https://glaonline.com/uploads/faculty_images';

export const SOCIAL_LINKS = {
  facebook: '#',
  instagram: '#',
  youtube: '#',
  linkedin: '#',
  errorMessage:
    'Official social media channel is currently under maintenance. For immediate assistance, please call +91 6388603391 or email onlineadmissionguide@gmail.com.',
};

const inferSourceType = (pathname = '', explicitType = '') => {
  if (explicitType) return explicitType;
  const p = String(pathname || '').toLowerCase();
  if (p.startsWith('/blog')) return 'blog';
  if (p.startsWith('/admission') || p === '/apply') return 'admission_page';
  if (p === '/' || p === '') return 'landing_page';
  return 'website';
};

/**
 * Dispatches and records student admission leads to backend -> centralized Supabase `leads` table
 * with complete university, blog, page, and CTA attribution.
 */
export async function dispatchLeadSubmission(leadData) {
  const timestampIso = new Date().toISOString();
  const fallbackId = `GLA-2026-${Math.floor(100000 + Math.random() * 900000)}`;
  const winPath = typeof window !== 'undefined' ? window.location.pathname : '/';
  const winUrl = typeof window !== 'undefined' ? window.location.href : '';

  const sourceType = inferSourceType(winPath, leadData.sourceType);
  const sourcePage = String(leadData.sourcePage || resolvePathLabel(winPath) || 'Website').trim().slice(0, 140);
  const sourceUrl = String(leadData.sourceUrl || winUrl || '').trim().slice(0, 500);

  const payload = {
    name: String(leadData.name || leadData.fullName || leadData.studentName || '').trim().slice(0, 120),
    phone: String(leadData.phone || leadData.mobile || '').trim().slice(0, 20),
    whatsapp: String(
      leadData.whatsapp || leadData.whatsappNumber || leadData.altMobile || leadData.phone || leadData.mobile || ''
    )
      .trim()
      .slice(0, 20),
    email: String(leadData.email || '').trim().slice(0, 160),
    program: String(leadData.program || leadData.course || 'Online Degree Program').trim().slice(0, 150),
    city: String(leadData.city || '').trim().slice(0, 100),
    state: String(leadData.state || '').trim().slice(0, 100),
    qualification: String(leadData.qualification || '').trim().slice(0, 300),
    message: String(leadData.message || leadData.enquiry || leadData.query || '').trim().slice(0, 1000),
    paymentMethod: String(leadData.paymentMethod || '').trim().slice(0, 50),
    source: String(leadData.source || leadData.formName || leadData.page || 'GLA Online Portal').trim().slice(0, 150),
    formName: String(leadData.formName || leadData.source || 'Admission Enquiry Form').trim().slice(0, 120),
    universityName: String(leadData.universityName || UNIVERSITY_CONFIG.name).trim().slice(0, 120),
    universitySlug: String(leadData.universitySlug || UNIVERSITY_CONFIG.slug).trim().slice(0, 40),
    sourceType,
    sourcePage,
    sourceUrl,
    sourceBlogTitle: String(leadData.sourceBlogTitle || '').trim().slice(0, 200),
    sourceBlogSlug: String(leadData.sourceBlogSlug || '').trim().slice(0, 140),
    timestamp: timestampIso,
  };

  const response = await fetch('/api/leads', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify(payload),
  });

  let result = null;
  try {
    result = await response.json();
  } catch {
    // Non-JSON response
  }

  if (!response.ok) {
    const errorMsg = (result && result.error) || `Server returned error (${response.status})`;
    throw new Error(errorMsg);
  }

  const referenceId = (result && result.referenceId) || fallbackId;

  // Store only non-PII submission state so recurring admission popups pause once submitted
  try {
    sessionStorage.setItem('gla_lead_submitted', 'true');
    sessionStorage.setItem('gla_last_ref_id', referenceId);
  } catch {
    // Storage unavailable
  }

  return {
    success: true,
    referenceId,
    supabaseSynced: Boolean(result?.supabaseSynced),
    data: {
      ...payload,
      id: referenceId,
    },
  };
}
