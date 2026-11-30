import React, { useState } from 'react';
import { X, ZoomIn, ExternalLink } from 'lucide-react';

export default function SuccessLooksLike() {
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <section className="success_looks_like_sec" id="success-looks-like-section">
      <div className="w-full max-w-[1300px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Centered Heading */}
        <div className="heading text-center mb-8 sm:mb-10">
          <h2 className="text-xl xs:text-2xl sm:text-3xl md:text-[35px] font-bold text-[#085e34] tracking-tight">
            See What Your Success Looks Like:
          </h2>
        </div>

        {/* 2-Column Layout */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 lg:gap-8 items-center">
          {/* Left Column: Girl with Degree & Campus */}
          <div className="md:col-span-8">
            <figure className="m-0 overflow-hidden rounded-[20px] shadow-xs">
              <img
                src="/info/girl-with-degree.webp"
                alt="GLA University Convocation graduate holding degree"
                className="degree-girl w-full h-auto object-cover rounded-[20px]"
                loading="lazy"
              />
            </figure>
          </div>

          {/* Right Column: Sample Degree */}
          <div className="md:col-span-4 flex flex-col items-center">
            <div className="degree-card w-full max-w-[360px] mx-auto">
              <div
                onClick={() => setIsModalOpen(true)}
                className="group relative cursor-pointer block rounded-[20px]"
                title="Click to view full Sample Degree"
              >
                <img
                  src="/info/sample-of-degree-1.webp"
                  alt="GLA University Sample Degree Certificate"
                  className="degree w-full h-auto rounded-[20px] border-2 border-[#ccc] p-[5px] bg-white transition-all duration-300 group-hover:border-[#085e34] group-hover:shadow-md"
                  loading="lazy"
                />
                <div className="absolute inset-0 rounded-[20px] bg-black/0 group-hover:bg-black/10 transition-colors flex items-center justify-center pointer-events-none">
                  <span className="opacity-0 group-hover:opacity-100 bg-[#085e34] text-white text-xs font-semibold px-3 py-1.5 rounded-full flex items-center gap-1.5 shadow-md transition-opacity">
                    <ZoomIn className="w-3.5 h-3.5" />
                    <span>View Degree</span>
                  </span>
                </div>
              </div>
              <div className="sam-deg-txt text-center font-bold text-black text-lg sm:text-[20px] pt-3">
                Sample Degree
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* High-Resolution Sample Degree Modal */}
      {isModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6"
          onClick={() => setIsModalOpen(false)}
        >
          <div
            className="relative bg-white rounded-2xl overflow-hidden max-w-4xl w-full shadow-2xl animate-in fade-in zoom-in-95 duration-200 max-h-[95vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-gray-100 bg-gray-50/80">
              <div>
                <h3 className="font-bold text-gray-900 text-base sm:text-lg">
                  GLA University - Sample Degree Certificate
                </h3>
                <p className="text-xs text-gray-500">
                  UGC-recognized degree awarded on successful program completion
                </p>
              </div>
              <div className="flex items-center gap-2">
                <a
                  href="/info/sample-of-degree.webp"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md text-xs font-semibold text-[#085e34] hover:bg-emerald-50 transition-colors"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Open Full Size</span>
                </a>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="p-1.5 rounded-full hover:bg-gray-200 text-gray-500 hover:text-gray-900 transition-colors cursor-pointer"
                  aria-label="Close degree modal"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="p-4 sm:p-6 overflow-y-auto bg-gray-100 flex items-center justify-center">
              <img
                src="/info/sample-of-degree.webp"
                alt="GLA University Official Sample Degree"
                className="max-h-[75vh] w-auto rounded-lg shadow-lg border border-gray-200"
              />
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
