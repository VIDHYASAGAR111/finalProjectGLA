import React from 'react';

export default function VideoSection() {
  return (
    <section className="video_section w-full bg-[#F4F5F6] pb-14 sm:pb-16 lg:pb-20 pt-0 border-b border-gray-200" id="director-video-section">
      <div className="w-full max-w-[1260px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="video_wrapper shadow-lg">
          <iframe
            width="100%"
            height="100%"
            loading="lazy"
            title="Director’s Message – GLA University Online"
            id="alumniVideo"
            src="https://player.vimeo.com/video/1164234967?h=3c45c224cc&loop=1&playsinline=1&controls=1"
            frameBorder="0"
            allow="autoplay; fullscreen; picture-in-picture"
            allowFullScreen
          />
        </div>
      </div>
    </section>
  );
}
