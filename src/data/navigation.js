// Centralized navigation structure matching the official GLA University navigation
export const navItems = [
  {
    title: 'Home',
    path: '/',
  },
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
    title: 'Programs',
    path: '/program',
    isMegamenu: true,
    programs: [
      {
        id: 'mba',
        level: 'PG',
        title: 'Master of Business Administration',
        shortTitle: 'Online MBA',
        path: '/program/online-mba',
        image: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=600&q=80',
        specializations: [
          'Banking and Financial Services',
          'Business Analytics',
          'Operations Management',
          'Supply Chain Management',
          'Marketing Management',
          'Human Resource Management',
          'Information Technology Management'
        ]
      },
      {
        id: 'mca',
        level: 'PG',
        title: 'Master of Computer Applications',
        shortTitle: 'Online MCA',
        path: '/program/online-mca',
        image: 'https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=600&q=80',
        specializations: [
          'Cloud Computing',
          'Data Science & AI',
          'Full Stack Web Development',
          'Cyber Security'
        ]
      },
      {
        id: 'bba',
        level: 'UG',
        title: 'Bachelor of Business Administration',
        shortTitle: 'Online BBA',
        path: '/program/online-bba',
        image: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=600&q=80',
        specializations: [
          'Financial Management',
          'Human Resource Management',
          'Marketing Management',
          'Business Logistics & Supply Chain'
        ]
      },
      {
        id: 'bca',
        level: 'UG',
        title: 'Bachelor of Computer Applications',
        shortTitle: 'Online BCA',
        path: '/program/online-bca',
        image: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=600&q=80',
        specializations: [
          'Software Development',
          'Web Technologies',
          'Database Administration',
          'Network & Cloud Basics'
        ]
      },
      {
        id: 'bcom',
        level: 'UG',
        title: 'Bachelor of Commerce (Hons.)',
        shortTitle: 'Online B.Com (Hons.)',
        path: '/program/online-bcom',
        image: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&w=600&q=80',
        specializations: [
          'Banking & Insurance',
          'Accounting & Finance',
          'International Business',
          'Fintech & E-Commerce'
        ]
      }
    ]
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
    title: 'Student Support',
    path: '/faq',
    submenu: [
      { title: 'Student Portal & LMS', path: '/student-login' },
      { title: 'Academic Calendar', path: '/admission/academic-calendar' },
      { title: 'Evaluation System', path: '/admission/evaluation-system' },
      { title: 'FAQs & Helpdesk', path: '/faq' },
    ],
  },
  {
    title: 'Placements',
    path: '/testimonials',
  },
  {
    title: 'Contact Us',
    path: '/contact-us',
  },
  {
    title: 'Blog',
    path: '/blogs',
  },
];

export const drawerMenuItems = [
  { title: 'Home', path: '/' },
  { title: 'About Us', path: '/about-us/overview' },
  { title: 'Programs', path: '/program' },
  { title: 'Admissions', path: '/admission/admission-procedure' },
  { title: 'Student Support', path: '/faq' },
  { title: 'Placements', path: '/testimonials' },
  { title: 'Contact Us', path: '/contact-us' },
  { title: 'Blog', path: '/blogs' },
  { title: 'Meet Our Faculty', path: '/faculty' },
  {
    title: 'Events @ GLA',
    path: '/events',
    submenu: [
      { title: 'News and Events', path: '/events' },
      { title: 'Media Coverage', path: '/events?tab=media' },
      { title: 'CDOE Events', path: '/events?tab=cdoe' },
    ],
  },
  { title: 'Mandatory Disclosure', path: '/mandatory-disclosure' },
];

export const footerLinks = {
  primary: [
    { title: 'About Us', path: '/about-us/overview' },
    { title: 'Admissions', path: '/admission/admission-procedure' },
    { title: 'Programs', path: '/program' },
    { title: 'Events @ GLA', path: '/events' },
    { title: 'FAQs', path: '/faq' },
    { title: 'Testimonials', path: '/testimonials' },
    { title: 'Terms & Conditions', path: '/terms-conditions' },
    { title: 'Privacy Policy', path: '/privacy-policy' },
    { title: 'Disclaimer', path: '/disclaimer' },
    { title: 'Mandatory Disclosure', path: '/mandatory-disclosure' },
    { title: 'Contact Us', path: '/contact-us' },
  ]
};
