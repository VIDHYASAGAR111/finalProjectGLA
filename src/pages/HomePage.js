import React from 'react';
import Hero from '../components/home/Hero.js';
import LegacyStats from '../components/home/LegacyStats.js';
import AccreditationSection from '../components/home/AccreditationSection.js';
import LeadershipSection from '../components/home/LeadershipSection.js';
import FeaturesSection from '../components/home/FeaturesSection.js';
import GharSeGlobal from '../components/home/GharSeGlobal.js';
import ProgramSection from '../components/home/ProgramSection.js';
import PlacementSection, {
  TopRecruiters,
  MeetOurFaculty,
  AlumniTestimonials,
  WallOfDistinction,
  AlumniChapters,
  CorporateLearners,
} from '../components/home/PlacementSection.js';
import DirectorMessage from '../components/home/DirectorMessage.js';
import VideoSection from '../components/home/VideoSection.js';
import GlaEventsSection from '../components/home/GlaEventsSection.js';
import MeetMasters, { OurPresence } from '../components/home/MeetMasters.js';
import SuccessLooksLike from '../components/home/SuccessLooksLike.js';
import FAQSection from '../components/home/FAQSection.js';
import CTASection from '../components/home/CTASection.js';

export default function HomePage({ onNavigate, onOpenApply }) {
  return (
    <div className="min-h-screen">
      <Hero onApply={onOpenApply} onNavigate={onNavigate} />
      <LegacyStats />
      <AccreditationSection onNavigate={onNavigate} />
      <LeadershipSection />
      <FeaturesSection onNavigate={onNavigate} />
      <GharSeGlobal onNavigate={onNavigate} onApply={onOpenApply} />
      <ProgramSection onNavigate={onNavigate} onApply={onOpenApply} />
      <PlacementSection onApply={onOpenApply} onNavigate={onNavigate} />
      <WallOfDistinction onNavigate={onNavigate} />
      <VideoSection />
      <GlaEventsSection onNavigate={onNavigate} />
      <CorporateLearners onNavigate={onNavigate} />
      <AlumniChapters onNavigate={onNavigate} />
      <TopRecruiters />
      <MeetOurFaculty onNavigate={onNavigate} />
      <AlumniTestimonials onNavigate={onNavigate} />
      <DirectorMessage />
      <MeetMasters onNavigate={onNavigate} />
      <OurPresence onNavigate={onNavigate} />
      <SuccessLooksLike />
      <FAQSection onNavigate={onNavigate} />
      <CTASection onApply={onOpenApply} onNavigate={onNavigate} />
    </div>
  );
}
