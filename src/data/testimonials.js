// GLA Online Testimonials Data (Self-hosted local assets, no direct external website links)
import officialData from './testimonials_official.json';

export const officialStudents = officialData.students.map((item, idx) => ({
  id: item.id || `student-${idx + 1}`,
  name: item.name,
  degree: item.degree || '(MBA, Pursuing)',
  quote: item.quote,
  category: 'Students',
  image: item.image,
  program: item.degree ? item.degree.replace(/[()]/g, '') : 'Online MBA',
  rating: 5
}));

export const officialAlumni = officialData.alumni.map((item, idx) => ({
  id: item.id || `alumni-${idx + 1}`,
  name: item.name,
  degree: item.degree || '(Alumni)',
  quote: item.quote,
  category: 'Alumni',
  image: item.image,
  program: item.degree ? item.degree.replace(/[()]/g, '') : 'Online MBA',
  rating: 5
}));

export const officialParents = [
  {
    id: 'parent-1',
    name: 'Rajesh Kumar Saxena',
    degree: 'Father of Ananya Saxena (Online MBA)',
    quote: 'As a parent, I was initially apprehensive about online degrees, but GLA University’s NAAC A+ accreditation, UGC-DEB approvals, and structured academic rigor convinced us. My daughter was able to prepare for corporate placements while completing her degree from home with great faculty mentorship.',
    category: 'Parents',
    image: '/testimonials/alumni-5-rajvikram_saxena.webp',
    program: 'Online MBA',
    rating: 5
  },
  {
    id: 'parent-2',
    name: 'Sunita Devi Sharma',
    degree: 'Mother of Vinay Sharma (Online MCA)',
    quote: 'GLA Online has provided our son the opportunity to gain world-class technical skills without having to relocate to a metro city. The LMS portal, live lectures on weekends, and regular faculty doubt-clearing sessions made his MCA journey truly empowering.',
    category: 'Parents',
    image: '/testimonials/student-8-vanshika_sharma.webp',
    program: 'Online MCA',
    rating: 5
  },
  {
    id: 'parent-3',
    name: 'Mahesh Chandra Gupta',
    degree: 'Father of Astha Gupta (Online B.Com)',
    quote: 'The flexibility of GLA Online allowed my daughter to pursue chartered accountancy preparation alongside her university degree. The teachers are always approachable and responsive. We are very proud of her progress at GLA Online.',
    category: 'Parents',
    image: '/testimonials/student-4-venkateswarlu_munagapati.webp',
    program: 'Online B.Com',
    rating: 5
  },
  {
    id: 'parent-4',
    name: 'Ramesh Narayan Das',
    degree: 'Father of Narayan Das (Online BCA)',
    quote: 'Watching our son build projects in cloud technologies and software development from home while studying under GLA University faculty gives us immense satisfaction. It is an affordable, accredited, and prestigious university choice.',
    category: 'Parents',
    image: '/testimonials/alumni-1-umesh_pratap_singh.jpg',
    program: 'Online BCA',
    rating: 5
  }
];

export const videoTestimonials = [
  {
    id: 'video-1',
    studentName: 'Somya Singh',
    program: 'Online MBA, Pursuing',
    role: 'Working Professional',
    thumbnail: '/testimonials/student-2-somya_singh.webp',
    duration: '2:45',
    title: 'How GLA Online MBA Helped Me Balance Work & Higher Education',
    highlights: 'Supportive faculty, recorded sessions, self-paced learning'
  },
  {
    id: 'video-2',
    studentName: 'Shubham Sharma',
    program: 'Online MBA (Business Analytics)',
    role: 'Business Analytics Aspirant',
    thumbnail: '/testimonials/student-5-shubham_sharma.webp',
    duration: '3:10',
    title: 'Transforming My Career Trajectory with Business Analytics at GLA Online',
    highlights: 'Hands-on practical curriculum and industry mentors'
  },
  {
    id: 'video-3',
    studentName: 'Elavarasi Kumar',
    program: 'Online MBA, Pursuing',
    role: 'Corporate Professional',
    thumbnail: '/testimonials/student-3-elavarasi_kumar.png',
    duration: '2:15',
    title: 'Postgraduate Experience & Industry-Led Masterclasses at GLA',
    highlights: 'Masterclass series, networking with peers across India'
  },
  {
    id: 'video-4',
    studentName: 'Umesh Pratap Singh',
    program: 'Online MBA Alumni (Zomato Hyperpure)',
    role: 'Senior Associate',
    thumbnail: '/testimonials/alumni-1-umesh_pratap_singh.jpg',
    duration: '3:30',
    title: 'Alumni Network & Career Growth Post GLA Online Degree',
    highlights: 'High-impact networking and career advancement'
  },
  {
    id: 'video-5',
    studentName: 'Vinay Sharma',
    program: 'Online MCA (Infosys)',
    role: 'Full-Stack Developer',
    thumbnail: '/testimonials/student-10-vinay_sharma.webp',
    duration: '2:50',
    title: 'Mastering Cloud & Enterprise Software with GLA Online MCA',
    highlights: 'Emerging tech labs and software development pedagogy'
  },
  {
    id: 'video-6',
    studentName: 'Yatika Thakur',
    program: 'Online MBA, Pursuing',
    role: 'First Year MBA Student',
    thumbnail: '/testimonials/student-1-yatika_thakur.webp',
    duration: '2:20',
    title: 'Teacher-Student Interaction and LMS Experience at GLA Online',
    highlights: 'Interactive classrooms and quality study materials'
  }
];

// Backward compatibility for components using studentTestimonials and alumniTestimonials
export const studentTestimonials = officialStudents;
export const alumniTestimonials = officialAlumni;
export const testimonialsList = [...officialStudents, ...officialAlumni];
