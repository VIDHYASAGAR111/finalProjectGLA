import React from 'react';

export default function LegalPages({ type = 'terms' }) {
  const contentMap = {
    terms: {
      title: 'Terms & Conditions',
      subtitle: 'Guidelines and conditions governing the use of GLA Online educational services and portals.',
      body: [
        {
          heading: '1. Acceptance of Terms',
          text: 'By accessing or enrolling into any academic course or degree program offered by the Centre for Distance and Online Education (CDOE), GLA University Mathura, you signify your agreement to abide by these Terms and Regulations.'
        },
        {
          heading: '2. Eligibility & Admission Confirmation',
          text: 'Admission to any online degree program remains provisional until original or self-attested academic transcripts and identity credentials are authenticated by the university verification board.'
        },
        {
          heading: '3. Examination & Integrity Policy',
          text: 'Learners must appear for term-end examinations strictly under proctored digital conditions. Any violation of online exam protocols or impersonation leads to disciplinary cancellation of results.'
        },
        {
          heading: '4. Refund & Cancellation Rules',
          text: 'Fee refund requests adhere strictly to the guidelines mandated by the University Grants Commission (UGC) for higher education institutions.'
        }
      ]
    },
    privacy: {
      title: 'Privacy Policy',
      subtitle: 'How GLA Online handles, secures, and maintains user data.',
      body: [
        {
          heading: '1. Information We Collect',
          text: 'We collect personal identification details (name, email, phone number, academic records, government identity proof) solely for the purposes of university enrollment and educational communication.'
        },
        {
          heading: '2. Use of Information',
          text: 'Information is utilized to issue enrollment IDs, provide LMS access, facilitate examination booking, deliver SMS/WhatsApp alerts regarding admissions, and process scholarship eligibility.'
        },
        {
          heading: '3. Data Security',
          text: 'We employ enterprise-grade SSL encryption and ISO-compliant cloud servers to safeguard all learner academic records and transaction data.'
        }
      ]
    },
    disclaimer: {
      title: 'Disclaimer',
      subtitle: 'Official legal disclaimer regarding degree recognitions and university communications.',
      body: [
        {
          heading: 'Official Communications',
          text: 'All admissions and academic communications are issued solely through official verified channels and onlineadmissionguide@gmail.com. The university bears no responsibility for unauthorized third-party agencies.'
        },
        {
          heading: 'Equivalence & Statutory Compliance',
          text: 'All online degree programs are offered under the entitlement granted by the University Grants Commission (UGC-DEB) in accordance with the UGC (Open and Distance Learning Programmes and Online Programmes) Regulations.'
        }
      ]
    },
    mandatory: {
      title: 'Mandatory Disclosure',
      subtitle: 'Centre for Distance and Online Education (CDOE) - Statutory Regulatory Disclosures.',
      body: [
        {
          heading: 'Centre for Internal Quality Assurance (CIQA)',
          text: 'In compliance with UGC (ODL & OL) Regulations, CDOE operates a dedicated Centre for Internal Quality Assurance to maintain curriculum rigor and examination integrity.'
        },
        {
          heading: 'Statutory Approvals',
          text: 'NAAC A+ Accredited (Cycle II with 3.46 CGPA) • UGC 2(f) and 12(B) recognized • AICTE Approval for MBA & MCA online programs.'
        },
        {
          heading: 'Grievance Redressal Committee',
          text: 'Students can directly submit academic or administrative grievances to the university Ombudsman and Grievance Cell via online submission or email to onlineadmissionguide@gmail.com.'
        }
      ]
    }
  };

  const current = contentMap[type] || contentMap.terms;

  return (
    <div className="py-12 sm:py-16 bg-white min-h-screen">
      <div className="bg-gradient-to-r from-[#013320] via-[#024b30] to-[#046c45] text-white py-14 sm:py-20 mb-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold font-heading text-white tracking-tight">
            {current.title}
          </h1>
          <p className="mt-3 text-sm sm:text-base text-emerald-100 max-w-2xl mx-auto">
            {current.subtitle}
          </p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 text-sm sm:text-base text-gray-700 leading-relaxed mb-16">
        {current.body.map((item, idx) => (
          <div key={idx} className="bg-gray-50 p-6 rounded-2xl border border-gray-200 space-y-2">
            <h2 className="text-lg font-bold font-heading text-gray-900">
              {item.heading}
            </h2>
            <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
              {item.text}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
