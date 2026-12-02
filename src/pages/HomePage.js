import React, { Suspense, lazy } from 'react';
import Hero from '../components/home/Hero.js';
import LegacyStats from '../components/home/LegacyStats.js';

const AccreditationSection = lazy(() => import('../components/home/AccreditationSection.js'));
const LeadershipSection = lazy(() => import('../components/home/LeadershipSection.js'));
const FeaturesSection = lazy(() => import('../components/home/FeaturesSection.js'));
const GharSeGlobal = lazy(() => import('../components/home/GharSeGlobal.js'));
const ProgramSection = lazy(() => import('../components/home/ProgramSection.js'));
const PlacementSection = lazy(() => import('../components/home/PlacementSection.js'));
const WallOfDistinction = lazy(() =>
  import('../components/home/PlacementSection.js').then((m) => ({ default: m.WallOfDistinction }))
);
const CorporateLearners = lazy(() =>
  import('../components/home/PlacementSection.js').then((m) => ({ default: m.CorporateLearners }))
);
const AlumniChapters = lazy(() =>
  import('../components/home/PlacementSection.js').then((m) => ({ default: m.AlumniChapters }))
);
const TopRecruiters = lazy(() =>
  import('../components/home/PlacementSection.js').then((m) => ({ default: m.TopRecruiters }))
);
const MeetOurFaculty = lazy(() =>
  import('../components/home/PlacementSection.js').then((m) => ({ default: m.MeetOurFaculty }))
);
const AlumniTestimonials = lazy(() =>
  import('../components/home/PlacementSection.js').then((m) => ({ default: m.AlumniTestimonials }))
);
const VideoSection = lazy(() => import('../components/home/VideoSection.js'));
const GlaEventsSection = lazy(() => import('../components/home/GlaEventsSection.js'));
const DirectorMessage = lazy(() => import('../components/home/DirectorMessage.js'));
const MeetMasters = lazy(() => import('../components/home/MeetMasters.js'));
const OurPresence = lazy(() =>
  import('../components/home/MeetMasters.js').then((m) => ({ default: m.OurPresence }))
);
const SuccessLooksLike = lazy(() => import('../components/home/SuccessLooksLike.js'));
const FAQSection = lazy(() => import('../components/home/FAQSection.js'));
const CTASection = lazy(() => import('../components/home/CTASection.js'));

export default function HomePage({ onNavigate, onOpenApply }) {
  return (
    <div className="min-h-screen">
      <Hero onApply={onOpenApply} onNavigate={onNavigate} />
      <LegacyStats />
      <Suspense fallback={<div className="min-h-[420px]" aria-hidden="true" />}>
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
      </Suspense>
    </div>
  );
}
