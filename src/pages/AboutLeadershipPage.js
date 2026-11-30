import React from 'react';
import { Award, Quote } from 'lucide-react';

export default function AboutLeadershipPage() {
  const leaders = [
    {
      name: 'Shri Narayan Das Agrawal',
      title: "Hon'ble Chancellor",
      institution: 'GLA University',
      image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=600&q=80',
      message: 'Education is the most powerful weapon which you can use to change the world. At GLA, our commitment has always been to make education accessible to every deserving mind. Through GLA Online, we bring this sacred mission right into your homes.'
    },
    {
      name: 'Prof. (Dr.) Phalguni Gupta',
      title: "Hon'ble Vice Chancellor",
      institution: 'GLA University',
      image: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=600&q=80',
      message: 'Quality in higher education requires academic discipline, progressive pedagogy, and research-driven mentorship. Our online degree programs are created with the exact same academic rigor and evaluation standards as on-campus offerings.'
    },
    {
      name: 'Prof. (Dr.) A. K. Sharma',
      title: 'Director, CDOE',
      institution: 'Centre for Distance and Online Education',
      image: 'https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=600&q=80',
      message: 'Under our #GharSeGlobal initiative, we have integrated AI tools, interactive video lectures, and live industry masterclasses so that our learners develop practical competence that sets them apart in global careers.'
    }
  ];

  return (
    <div className="py-12 sm:py-16 bg-white min-h-screen">
      {/* Banner */}
      <div className="bg-gradient-to-r from-[#013320] via-[#024b30] to-[#046c45] text-white py-14 sm:py-20 mb-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <span className="text-xs sm:text-sm font-black text-[#f5b318] uppercase tracking-wider block mb-2">
            Governance & Vision
          </span>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold font-heading text-white tracking-tight">
            Leadership & Chancellor’s Message
          </h1>
          <p className="mt-3 text-sm sm:text-base text-emerald-100 max-w-2xl mx-auto">
            Guided by visionary leaders committed to academic ethics, technological innovation, and student empowerment.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {leaders.map((leader, idx) => (
          <div
            key={idx}
            className="bg-gray-50 rounded-3xl p-6 sm:p-10 border border-gray-200 shadow-sm flex flex-col md:flex-row gap-8 items-center"
          >
            <div className="shrink-0 text-center">
              <img
                src={leader.image}
                alt={leader.name}
                className="w-36 h-36 sm:w-44 sm:h-44 rounded-2xl object-cover border-4 border-[#024b30]/20 shadow-md mx-auto"
                loading="lazy"
              />
              <span className="inline-block mt-3 text-xs font-bold text-[#024b30] bg-emerald-100 px-3 py-1 rounded-full">
                {leader.institution}
              </span>
            </div>

            <div className="space-y-3 flex-1 text-left">
              <Quote className="w-10 h-10 text-emerald-300 opacity-70" />
              <h2 className="text-2xl font-bold font-heading text-gray-900">
                {leader.name}
              </h2>
              <p className="text-xs sm:text-sm font-bold text-[#024b30] uppercase tracking-wider">
                {leader.title}
              </p>
              <p className="text-sm sm:text-base text-gray-700 leading-relaxed italic pt-2">
                &ldquo;{leader.message}&rdquo;
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
