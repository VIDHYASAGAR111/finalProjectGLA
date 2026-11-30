// Programs data structure with comprehensive curriculum, fees, and career outcomes

export const programsData = [
  {
    id: 'online-mba',
    slug: 'online-mba',
    title: 'Master of Business Administration',
    prefix: 'Master of',
    coreTitle: 'Business Administration',
    shortName: 'Online MBA',
    level: 'PG',
    category: 'Postgraduate Programs',
    duration: '2 Years',
    semesters: 4,
    tagline: 'Where Leadership Minds Are Born',
    heroHeadline: 'Upgrade Your Future with Specialization in Industry-Ready Management',
    eligibility: "Bachelor's Degree in any discipline from a recognized university or institute. Final-year undergraduate students awaiting their results are also eligible to apply.",
    image: '/courses/mba.webp',
    bannerImage: '/courses/mba.webp',
    description: 'The Online MBA by GLA Online is designed for ambitious professionals seeking executive leadership roles without interrupting their careers. Covering key pillars including strategic finance, consumer marketing, people management, data analytics, and global operations, this program is recognized worldwide and accredited with NAAC A+.',
    fees: {
      perSemester: 24250,
      perYear: 48500,
      totalCourseFee: 97000,
      totalFee: 97000,
      registrationFee: 500,
      alumniFee: 1800,
      tuitionFeePerSem: 21950,
      examFeePerSem: 1500,
      emiStartsAt: '₹ 4,042 / month',
      note: '*A benefit of ₹ 1,000 on annual fee (Applicable on first-year fee). A scholarship benefit of ₹ 3,000 on total program fee upfront payment.'
    },
    specializations: [
      {
        name: 'Banking and Financial Services',
        slug: 'banking-financial-services',
        description: 'Advanced financial risk management, retail & corporate banking dynamics, fintech solutions, investment analysis, and algorithmic trading.'
      },
      {
        name: 'Business Analytics',
        slug: 'business-analytics',
        description: 'Data-driven managerial decision making, predictive modeling with Python/R, dashboarding in PowerBI/Tableau, and big data management.'
      },
      {
        name: 'Operations Management',
        slug: 'operations-management',
        description: 'Lean manufacturing concepts, Six Sigma methodologies, quality control, ERP systems, and modern project lifecycle management.'
      },
      {
        name: 'Supply Chain Management',
        slug: 'supply-chain-management',
        description: 'Global logistics optimization, inventory control, warehousing architectures, and sustainable supply chains.'
      },
      {
        name: 'Marketing Management',
        slug: 'marketing-management',
        description: 'Brand equity, consumer behavior psychology, digital marketing funnels, omnichannel retail, and growth hacking techniques.'
      },
      {
        name: 'Human Resource Management',
        slug: 'human-resource-management',
        description: 'Strategic talent acquisition, labor laws & compliance, workplace psychology, performance reward systems, and HR analytics.'
      },
      {
        name: 'Information Technology Management',
        slug: 'information-technology-management',
        description: 'IT governance, cloud strategy, enterprise software architectures, cyber risk mitigation, and digital transformation management.'
      }
    ],
    pillars: [
      { title: 'Co-Creation', desc: 'Collaborative curriculum co-designed with Fortune 500 corporate executives.' },
      { title: 'Innovation', desc: 'Harvard & IIM case study methodology simulating real-world operational challenges.' },
      { title: 'Strong Foundation', desc: 'Comprehensive coverage of core quantitative and qualitative leadership disciplines.' },
      { title: 'Career-Driven Focus', desc: 'Resume workshops, mock interviews, and direct access to 3K+ recruitment partners.' },
      { title: 'Beyond Classroom', desc: 'Live webinars, masterclasses by industry stalwarts, and student forums.' },
      { title: 'Authentic Certification', desc: 'UGC-entitled, NAAC A+ accredited degree identical in recognition to on-campus degree.' }
    ],
    highlights: [
      '100% Placement Assistance with 3,000+ Corporate Partners',
      'Flexible No-Cost EMI Options Starting at ₹4,042/month',
      'Taught by 50+ Experienced Industry Faculty & Academicians',
      'UGC Entitled & Fully Equivalent to Regular On-Campus Degree',
      'State-of-the-Art LMS with 24/7 Access to Recorded & Live Lectures',
      'Networking with Alumni Working in Top Global MNCs'
    ],
    syllabus: [
      {
        semester: 'Semester 1',
        courses: [
          'Management Concepts & Organizational Behavior',
          'Managerial Economics & Decision Sciences',
          'Accounting for Managers & Financial Reporting',
          'Marketing Management & Consumer Insights',
          'Business Statistics & Quantitative Techniques',
          'Executive Business Communication & Soft Skills'
        ]
      },
      {
        semester: 'Semester 2',
        courses: [
          'Corporate Financial Management',
          'Human Resource Management & Talent Strategy',
          'Operations & Supply Chain Management',
          'Business Research Methods & Analytics',
          'Management Information Systems (MIS) & Cloud ERP',
          'Business Ethics, CSR & Corporate Governance'
        ]
      },
      {
        semester: 'Semester 3',
        courses: [
          'Strategic Management & Business Policy',
          'Legal Framework of Business & Compliance',
          'Specialization Track Core Course 1',
          'Specialization Track Core Course 2',
          'Elective Course 1 (Cross-Functional)',
          'Summer Internship Project & Presentation'
        ]
      },
      {
        semester: 'Semester 4',
        courses: [
          'International Business & Global Strategy',
          'Entrepreneurship & Venture Creation',
          'Specialization Track Core Course 3',
          'Specialization Track Core Course 4',
          'Master’s Industry Capstone Dissertation / Project',
          'Comprehensive Viva-Voce'
        ]
      }
    ],
    careerRoles: [
      'Business Consultant & Strategy Analyst',
      'Senior Marketing & Brand Manager',
      'Corporate Financial Analyst',
      'Operations Head & Supply Chain Lead',
      'HR Business Partner (HRBP)',
      'Product Manager / Associate Director'
    ],
    topRecruiters: ['TCS', 'Infosys', 'Accenture', 'Deloitte', 'HDFC Bank', 'Amazon', 'KPMG', 'Wipro'],
    faqs: [
      {
        title: 'Is GLA Online MBA degree recognized by UGC and employer organizations?',
        content: 'Yes, the Online MBA from GLA University is fully entitled by the University Grants Commission (UGC) under the Distance Education Bureau (DEB) regulations. It holds equal legal standing, validity, and recognition as a conventional on-campus degree for corporate employment, government jobs, and higher doctoral research.'
      },
      {
        title: 'What is the examination pattern and schedule for this program?',
        content: 'Examinations are conducted 100% online through an AI-proctored secure examination system. Students can take assessments from the comfort of their home or office on weekends, with continuous internal assessments (quizzes, assignments) carrying 30% weightage and term-end exams carrying 70%.'
      },
      {
        title: 'Can working professionals balance this program with their work schedules?',
        content: 'Absolutely. The program is specifically designed with working professionals in mind. Lectures are delivered asynchronously with 24/7 LMS access, complemented by live interactive weekend sessions with faculty and recorded archives for review anytime.'
      },
      {
        title: 'What placement and career support services are offered to students?',
        content: 'GLA Online provides dedicated career services including professional resume reviews, mock technical and HR interviews, personal career coaching, and exclusive access to GLA’s corporate recruitment drives featuring 3,000+ hiring partners.'
      }
    ]
  },
  {
    id: 'online-mca',
    slug: 'online-mca',
    title: 'Master of Computer Applications',
    prefix: 'Master of',
    coreTitle: 'Computer Applications',
    shortName: 'Online MCA',
    level: 'PG',
    category: 'Postgraduate Programs',
    duration: '2 Years',
    semesters: 4,
    tagline: 'Empowering Next-Gen Software Architects & Data Engineers',
    heroHeadline: 'Accelerate Your Tech Career with an Advanced UGC-Entitled MCA',
    eligibility: "Bachelor's Degree in BCA / B.Sc. (Computer Science / IT) or Bachelor's Degree in any discipline with Mathematics at 10+2 level or Graduation level, from a recognized university.",
    image: '/courses/mca.webp',
    bannerImage: '/courses/mca.webp',
    description: 'The Online MCA program provides cutting-edge computer science training encompassing cloud architecture, AI & Machine Learning, data structures, and enterprise full-stack development, tailored for the high-demand digital economy.',
    fees: {
      perSemester: 21500,
      perYear: 43000,
      totalCourseFee: 86000,
      totalFee: 86000,
      registrationFee: 500,
      alumniFee: 1800,
      tuitionFeePerSem: 19200,
      examFeePerSem: 1500,
      emiStartsAt: '₹ 3,583 / month',
      note: '*A benefit of ₹ 1,000 on annual fee payment. ₹ 3,000 scholarship benefit on one-time total program payment.'
    },
    specializations: [
      {
        name: 'Cloud Computing & DevOps',
        slug: 'cloud-computing',
        description: 'Microservices architecture, Kubernetes, Docker, CI/CD pipelines, Terraform, and cloud deployments on AWS and Google Cloud.'
      },
      {
        name: 'Data Science & Artificial Intelligence',
        slug: 'data-science-ai',
        description: 'Deep Learning, Natural Language Processing, computer vision, TensorFlow, PyTorch, predictive modeling, and agentic AI systems.'
      },
      {
        name: 'Full Stack Web Development',
        slug: 'full-stack',
        description: 'Modern frontend with React/Next.js, backend APIs with Node.js/Python FastAPI, database design with PostgreSQL & MongoDB.'
      },
      {
        name: 'Cyber Security & Network Defense',
        slug: 'cyber-security',
        description: 'Ethical hacking, threat intelligence, vulnerability assessment, cryptographic protocols, and cloud security compliance.'
      }
    ],
    pillars: [
      { title: 'Hands-on Labs', desc: 'Virtual cloud-based coding environments and GitHub classroom integration.' },
      { title: 'AI & Data Driven', desc: 'Modern curricula including Python, PyTorch, SQL, and AWS/GCP.' },
      { title: 'Project Capstones', desc: 'Real-world software engineering capstones evaluated by industry veterans.' },
      { title: 'Career Acceleration', desc: 'Technical mock interviews and portfolio enhancement.' },
      { title: 'Google Agentic AI Access', desc: 'Access to cutting-edge generative AI & agentic development workflows.' },
      { title: 'Global Recognition', desc: 'WES recognized credentials opening global tech career pathways.' }
    ],
    highlights: [
      'Hands-on Software Development & AI Cloud Labs',
      'WES Recognized in the USA & Canada for Higher Education',
      'Designed Specifically for Tech Professionals and Aspiring Developers',
      'Weekend Mentorship Sessions by Principal Engineers & Tech Leads',
      'Highest CTC in GLA Placements: ₹ 55 LPA'
    ],
    syllabus: [
      {
        semester: 'Semester 1',
        courses: [
          'Advanced Data Structures & Algorithms',
          'Object-Oriented Programming with Java',
          'Modern Computer System Architecture',
          'Operating Systems & Linux Kernel Concepts',
          'Mathematical Foundations & Discrete Mathematics',
          'Hands-on DSA Programming Lab'
        ]
      },
      {
        semester: 'Semester 2',
        courses: [
          'Database Management Systems & NoSQL Databases',
          'Advanced Web Technologies & RESTful Architecture',
          'Computer Networks & Distributed Systems',
          'Python Programming & Scientific Computing',
          'Software Engineering Principles & Agile Methodologies',
          'Full-Stack Web Development Lab'
        ]
      },
      {
        semester: 'Semester 3',
        courses: [
          'Cloud Computing (AWS/GCP) & DevOps Practices',
          'Machine Learning & Data Mining Foundations',
          'Mobile Application Development (Flutter/React Native)',
          'Specialization Elective Track Course 1',
          'Specialization Elective Track Course 2',
          'Minor Capstone Software Project'
        ]
      },
      {
        semester: 'Semester 4',
        courses: [
          'Information Security & Cryptography',
          'Big Data Analytics & Data Engineering',
          'Specialization Elective Track Course 3',
          'Enterprise Software Architecture & Design Patterns',
          'Major Industry Capstone Project & Dissertation',
          'Comprehensive Technical Viva-Voce'
        ]
      }
    ],
    careerRoles: [
      'Senior Software Engineer',
      'Data Scientist / AI Engineer',
      'Cloud Solution Architect',
      'DevOps Specialist & Site Reliability Engineer',
      'Full Stack Web Developer',
      'Cyber Security Analyst'
    ],
    topRecruiters: ['Microsoft', 'Amazon', 'Google', 'Oracle', 'Capgemini', 'Cognizant', 'L&T Infotech', 'TCS'],
    faqs: [
      {
        title: 'What programming languages are taught in the Online MCA?',
        content: 'The curriculum covers modern high-demand languages and stacks including Python, Java, C++, JavaScript/TypeScript, SQL/NoSQL, and tools like Docker, Git, and Linux.'
      },
      {
        title: 'Is this MCA recognized for government examinations and jobs?',
        content: 'Yes, GLA Online MCA is a UGC-entitled degree from an accredited university, making you fully eligible for UPSC, SSC, Banking, State PSC, and PSU technical positions.'
      },
      {
        title: 'Can non-CS background graduates enroll in this MCA?',
        content: 'Yes! Graduates from any stream with Mathematics at 10+2 or graduation level are eligible. Foundational bridge modules are provided during the first semester to ensure smooth transitions.'
      }
    ]
  },
  {
    id: 'online-bba',
    slug: 'online-bba',
    title: 'Bachelor of Business Administration',
    prefix: 'Bachelor of',
    coreTitle: 'Business Administration',
    shortName: 'Online BBA',
    level: 'UG',
    category: 'Undergraduate Programs',
    duration: '3 Years',
    semesters: 6,
    tagline: 'Where Business Minds Are Born',
    heroHeadline: 'Learn Management, Marketing & Leadership Skills from India’s Top Faculty',
    eligibility: 'Applicants must have completed 10+2 or equivalent from any recognized state or central education board in any stream (Commerce, Science, Arts, or Vocational).',
    image: '/courses/bba.webp',
    bannerImage: '/courses/bba.webp',
    description: 'The Online BBA by GLA Online provides early-stage professionals and 10+2 school graduates with solid business acumen, modern marketing strategies, financial analysis, and strategic communication skills to kickstart thriving corporate careers.',
    fees: {
      perSemester: 16750,
      perYear: 33500,
      totalCourseFee: 100500,
      totalFee: 100500,
      registrationFee: 500,
      alumniFee: 1800,
      tuitionFeePerSem: 14750,
      examFeePerSem: 1500,
      emiStartsAt: '₹ 2,792 / month',
      note: '*A benefit of ₹ 1,000 on annual fee. ₹ 3,000 total scholarship on one-time complete fee settlement.'
    },
    specializations: [
      {
        name: 'Financial Management',
        slug: 'financial-management',
        description: 'Corporate finance principles, investment banking basics, financial statement analysis, and capital budgeting.'
      },
      {
        name: 'Human Resource Management',
        slug: 'human-resource-management',
        description: 'Workplace psychology, employee engagement, recruitment strategies, and organizational culture building.'
      },
      {
        name: 'Marketing Management',
        slug: 'marketing-management',
        description: 'Consumer insights, digital campaign execution, social media marketing, sales funnel optimization, and brand building.'
      },
      {
        name: 'Business Logistics & Supply Chain',
        slug: 'logistics-supply-chain',
        description: 'Logistics operations, freight forwarding, inventory distribution, and procurement strategies.'
      }
    ],
    pillars: [
      { title: 'Co-Creation', desc: 'Industry-mapped curriculum aligned with contemporary corporate hiring needs.' },
      { title: 'Innovation', desc: 'Practical simulations, startup analysis, and digital enterprise tools.' },
      { title: 'Strong Foundation', desc: 'Fundamental accounting, business law, microeconomics, and marketing.' },
      { title: 'Career-Driven Focus', desc: 'Internship assistance and dedicated career transition mentoring.' },
      { title: 'Beyond Classroom', desc: 'Student forums, live masterclasses, and interactive quizzes.' },
      { title: 'Authentic Certification', desc: 'Recognized by UGC and accredited by NAAC with an A+ grade.' }
    ],
    highlights: [
      'Affordable Monthly No-Cost EMI Starting at ₹2,792/month',
      'Flexible Self-Paced Schedule Compatible with Jobs or Studies',
      'UGC Entitled & Fully Equivalent to Regular On-Campus Degrees',
      'Comprehensive E-Library and 24/7 Digital Learning Portal',
      'Direct Career Placement Drives with Top Corporate Employers'
    ],
    syllabus: [
      {
        semester: 'Semester 1',
        courses: [
          'Principles & Practice of Management',
          'Business Communication & Corporate Etiquette',
          'Financial Accounting & Bookkeeping',
          'Microeconomics for Business Decisions',
          'Business Mathematics & Logic'
        ]
      },
      {
        semester: 'Semester 2',
        courses: [
          'Organizational Behavior & Human Relations',
          'Mercantile Law & Business Regulations',
          'Macroeconomics & Policy Frameworks',
          'Business Statistics & Analytics',
          'Fundamentals of Marketing'
        ]
      },
      {
        semester: 'Semester 3',
        courses: [
          'Corporate Financial Management',
          'Human Resource Management',
          'Production & Operations Management',
          'Cost & Management Accounting',
          'Environmental Studies & Sustainability'
        ]
      },
      {
        semester: 'Semester 4',
        courses: [
          'Business Research Methodology',
          'Consumer Behavior & Market Research',
          'Direct & Indirect Taxation Basics',
          'Entrepreneurship & Small Business Management',
          'Specialization Elective Course 1'
        ]
      },
      {
        semester: 'Semester 5',
        courses: [
          'Strategic Management & Business Policy',
          'International Business Dynamics',
          'Digital Marketing & Social Media Strategy',
          'Specialization Elective Course 2',
          'Summer Internship Project & Report'
        ]
      },
      {
        semester: 'Semester 6',
        courses: [
          'Corporate Governance, Ethics & Values',
          'Project Planning & Management',
          'E-Commerce & Digital Business Models',
          'Specialization Elective Course 3',
          'Major Research Project & Viva-Voce'
        ]
      }
    ],
    careerRoles: [
      'Business Development Associate',
      'Digital Marketing Executive',
      'HR Coordinator & Recruiter',
      'Supply Chain & Operations Executive',
      'Financial Services Consultant',
      'Client Relationship Manager'
    ],
    topRecruiters: ['Amazon', 'Flipkart', 'ICICI Bank', 'HDFC Bank', 'Byjus', 'JustDial', 'Genpact'],
    faqs: [
      {
        title: 'Can I pursue Online BBA along with preparing for competitive exams?',
        content: 'Yes, the asynchronous nature of the course allows you to study at your own pace while preparing for exams like CAT, Civil Services, or Banking exams.'
      },
      {
        title: 'Does this program qualify me for pursuing an MBA in India or abroad?',
        content: 'Yes! The UGC-entitled BBA degree is widely accepted by premier institutions in India (IIMs, XLRI, etc.) and universities abroad (evaluated by WES) for postgraduate admissions.'
      }
    ]
  },
  {
    id: 'online-bca',
    slug: 'online-bca',
    title: 'Bachelor of Computer Applications',
    prefix: 'Bachelor of',
    coreTitle: 'Computer Applications',
    shortName: 'Online BCA',
    level: 'UG',
    category: 'Undergraduate Programs',
    duration: '3 Years',
    semesters: 6,
    tagline: 'Code Your Future with Industry 4.0 Technologies',
    heroHeadline: 'Launch a High-Growth Tech Career with an Industry-Focused Online BCA',
    eligibility: 'Applicants must have completed 10+2 or equivalent in any stream with Mathematics / Computer Science / IT preferred. No prior coding experience required.',
    image: '/courses/bca.webp',
    bannerImage: '/courses/bca.webp',
    description: 'Online BCA delivers foundational and intermediate skills in software engineering, database management, cloud basics, and modern web application development, preparing students for early corporate tech entry.',
    fees: {
      perSemester: 16750,
      perYear: 33500,
      totalCourseFee: 100500,
      totalFee: 100500,
      registrationFee: 500,
      alumniFee: 1800,
      tuitionFeePerSem: 14750,
      examFeePerSem: 1500,
      emiStartsAt: '₹ 2,792 / month',
      note: '*A benefit of ₹ 1,000 on annual fee. ₹ 3,000 scholarship benefit on one-time total payment.'
    },
    specializations: [
      {
        name: 'Software Development',
        slug: 'software-development',
        description: 'Object-oriented programming, design patterns, clean coding, agile sprints, and enterprise application lifecycle.'
      },
      {
        name: 'Web Technologies & Frameworks',
        slug: 'web-technologies',
        description: 'Modern frontend with React, backend services with Node.js/Express, and REST API development.'
      },
      {
        name: 'Database & Cloud Administration',
        slug: 'database-cloud',
        description: 'Relational databases (MySQL/PostgreSQL), NoSQL paradigms (MongoDB), and cloud deployment basics.'
      },
      {
        name: 'IT Infrastructure & Security',
        slug: 'it-security',
        description: 'Network architecture, operating system security, Linux administration, and security best practices.'
      }
    ],
    pillars: [
      { title: 'Core Programming', desc: 'C, C++, Java, Python, and modern JavaScript environments.' },
      { title: 'Project-Driven', desc: 'Build 10+ real-world software projects for your GitHub portfolio.' },
      { title: 'Industry Tools', desc: 'Hands-on practice with VS Code, MySQL, Git, Docker, and Linux.' },
      { title: '100% Placement Support', desc: 'Aptitude training, coding test preparation, and interview sessions.' },
      { title: 'Convenient Learning', desc: 'Recorded high-definition lectures plus live interactive mentor classes.' },
      { title: 'Recognized Degree', desc: 'Valid across government jobs, higher education, and private tech sectors.' }
    ],
    highlights: [
      'Zero Prior Coding Experience Required — Starts from Basics',
      'Curated Portfolio Projects on GitHub for Employer Showcases',
      'Affordable Fee Structure with Monthly Zero-Interest EMI',
      'Taught by Seasoned Computer Science Academicians and Engineers',
      'Top Hiring Partners like Infosys, Wipro, TCS, Amazon'
    ],
    syllabus: [
      {
        semester: 'Semester 1',
        courses: [
          'Problem Solving & C Programming',
          'Digital Computer Fundamentals & Architecture',
          'Mathematics for Computing & Logic',
          'Fundamentals of Information Technology',
          'Communication & Soft Skills for Techies'
        ]
      },
      {
        semester: 'Semester 2',
        courses: [
          'Data Structures & Algorithms using C++',
          'Object-Oriented Programming Principles',
          'Computer Organization & Microprocessors',
          'Discrete Mathematics & Graph Theory',
          'Web Designing with HTML5, CSS3 & JavaScript'
        ]
      },
      {
        semester: 'Semester 3',
        courses: [
          'Core Java & Object-Oriented Software',
          'Database Management Systems (RDBMS & MySQL)',
          'Operating System Concepts & Shell Scripting',
          'Software Engineering Principles',
          'Python Programming Foundations'
        ]
      },
      {
        semester: 'Semester 4',
        courses: [
          'Advanced Java & Enterprise Frameworks',
          'Computer Networks & Protocols',
          'Frontend Development with React.js',
          'Linux Administration & Networking',
          'Minor Software Project Development'
        ]
      },
      {
        semester: 'Semester 5',
        courses: [
          'Web Application Development with Node.js',
          'Mobile App Development Basics (Android)',
          'Cloud Computing Concepts & AWS Overview',
          'Information Security & Cyber Laws',
          'Specialization Elective Track 1'
        ]
      },
      {
        semester: 'Semester 6',
        courses: [
          'Artificial Intelligence & Machine Learning Basics',
          'Agile Software Development & Testing (QA)',
          'Big Data Overview & Cloud Analytics',
          'Specialization Elective Track 2',
          'Major Software Capstone Project & Viva'
        ]
      }
    ],
    careerRoles: [
      'Junior Software Engineer',
      'Frontend / Full Stack Web Developer',
      'Quality Assurance (QA) Analyst',
      'Database Administrator Assistant',
      'Technical Support Specialist',
      'Cloud Operations Associate'
    ],
    topRecruiters: ['TCS', 'Wipro', 'Infosys', 'HCL Tech', 'Tech Mahindra', 'Accenture'],
    faqs: [
      {
        title: 'Do I need prior coding or science background for BCA?',
        content: 'No, our BCA curriculum starts from the absolute fundamentals of programming and logic building. Anyone who has completed 10+2 with a desire to learn software development can enroll.'
      },
      {
        title: 'Can I pursue MCA or higher studies after this online BCA?',
        content: 'Yes! An online BCA degree from GLA University is fully recognized by UGC and entitles you to apply for MCA, M.Sc. IT, or MBA programs across India and abroad.'
      }
    ]
  },
  {
    id: 'online-bcom',
    slug: 'online-bcom-hons',
    aliases: ['online-bcom', 'online-bcom-hons'],
    title: 'Bachelor of Commerce (Hons.)',
    prefix: 'Bachelor of',
    coreTitle: 'Commerce (Hons.)',
    shortName: 'B.Com (Hons.)',
    level: 'UG',
    category: 'Undergraduate Programs',
    duration: '3 Years',
    semesters: 6,
    tagline: 'Explore accounting, finance & economics with flexibility & focus!',
    heroHeadline: 'Think Commerce Think B.COM (Hons.) with GLA Online!',
    eligibility: '10+2 (or equivalent) – Any stream',
    image: '/courses/online-bcom-hero.webp',
    bannerImage: '/courses/online-bcom-hero.webp',
    description: 'The B.Com (Hons.) program by GLA Online builds an authoritative foundation for careers in banking, corporate accounting, fintech, taxation, or preparation for professional qualifications like CA, CS, and CMA.',
    fees: {
      perSemester: 13500,
      perYear: 27000,
      totalCourseFee: 81000,
      totalFee: 81000,
      registrationFee: 500,
      alumniFee: 1800,
      tuitionFeePerSem: 11500,
      examFeePerSem: 1500,
      emiStartsAt: '₹ 2,250 / month',
      note: '*A benefit of ₹ 1,000 on annual fee. ₹ 3,000 scholarship on one-time total program payment.'
    },
    specializations: [
      {
        name: 'Banking & Insurance',
        slug: 'banking-insurance',
        description: 'Commercial banking operations, credit risk management, insurance underwriting, and retail financial products.'
      },
      {
        name: 'Accounting & Auditing',
        slug: 'accounting-auditing',
        description: 'Advanced financial statements, statutory auditing procedures, Indian Accounting Standards (Ind AS), and forensics.'
      },
      {
        name: 'International Business & Trade',
        slug: 'international-business',
        description: 'Export-import procedures, foreign exchange markets, trade logistics, and international commerce law.'
      },
      {
        name: 'Fintech & Digital Commerce',
        slug: 'fintech-digital-commerce',
        description: 'Digital payment gateways, blockchain in finance, algorithmic banking, and financial data modeling.'
      }
    ],
    pillars: [
      { title: 'Financial Modeling', desc: 'Real-world spreadsheet analysis, GST compliance, and taxation.' },
      { title: 'Corporate Governance', desc: 'Company law, business ethics, and financial markets.' },
      { title: 'Industry-Relevant LMS', desc: 'Case studies from Indian stock markets and international banking.' },
      { title: 'Placement Assistance', desc: 'Connect with top NBFCs, Big 4s, and leading private banks.' },
      { title: 'Flexible Schedule', desc: 'Study while working or preparing for competitive examinations.' },
      { title: 'NAAC A+ Accredited', desc: 'Nationally and internationally recognized credential.' }
    ],
    highlights: [
      'Ideal Complement for CA, CS, and Banking Aspirants',
      'Affordable Total Fee with Low Monthly EMI at ₹2,250/month',
      'Comprehensive E-Textbooks, Case Studies, and Faculty Masterclasses',
      'WES Recognised for Overseas Higher Studies & Credentials',
      '100% Online Assessments with Continuous Support'
    ],
    syllabus: [
      {
        semester: 'Semester 1',
        courses: [
          'Financial Accounting & Reporting',
          'Business Organization & Management',
          'Microeconomics & Market Structures',
          'Business Communication Skills',
          'Environmental Studies'
        ]
      },
      {
        semester: 'Semester 2',
        courses: [
          'Advanced Corporate Accounting',
          'Business Law & Legal Framework',
          'Macroeconomics & Monetary Policy',
          'Business Mathematics & Statistics',
          'Banking Theory & Practice'
        ]
      },
      {
        semester: 'Semester 3',
        courses: [
          'Cost Accounting Principles',
          'Company Law & Secretarial Practice',
          'Income Tax Law & Practice',
          'Principles of Modern Marketing',
          'Computer Applications in Business (Tally/Excel)'
        ]
      },
      {
        semester: 'Semester 4',
        courses: [
          'Management Accounting & Control',
          'Goods & Services Tax (GST) & Customs Law',
          'Financial Markets & Institutions',
          'Auditing & Corporate Governance',
          'Specialization Elective Track 1'
        ]
      },
      {
        semester: 'Semester 5',
        courses: [
          'Financial Management & Capital Structure',
          'International Business & Foreign Trade',
          'Corporate Tax Planning & Compliance',
          'Fundamentals of Investment & Stock Markets',
          'Internship Project & Seminar'
        ]
      },
      {
        semester: 'Semester 6',
        courses: [
          'Banking Operations & Insurance Products',
          'Forensic Accounting & Fraud Prevention',
          'Fintech & Digital Commerce Strategies',
          'Specialization Elective Track 2',
          'Comprehensive Research Project & Viva-Voce'
        ]
      }
    ],
    careerRoles: [
      'Financial Analyst & Accountant',
      'Tax Consultant / GST Practitioner',
      'Banking Operations Executive',
      'Audit Assistant',
      'Wealth Management Associate',
      'Corporate Credit Officer'
    ],
    topRecruiters: ['Deloitte', 'PwC', 'EY', 'KPMG', 'HDFC Bank', 'Axis Bank', 'Genpact', 'ICICI Securities'],
    faqs: [
      {
        title: 'Can I pursue CA or CS along with Online B.Com (Hons.)?',
        content: 'Yes! Many students enroll in GLA Online B.Com (Hons.) while preparing for CA Foundation/Inter or CS Executive because the subjects overlap significantly and the flexible online schedule permits rigorous test preparation.'
      },
      {
        title: 'Is this B.Com (Hons.) degree recognized for government exams?',
        content: 'Yes, this degree is fully UGC-entitled, making you eligible for UPSC, SSC CGL, RBI Grade B, SBI PO, and other state/central government competitive exams.'
      }
    ]
  }
];
