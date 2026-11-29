import React, { useState } from 'react';
import { Navbar } from './components/layout/Navbar';
import { HeroBanner } from './components/hero/HeroBanner';
import { DirectSegmentCards } from './components/registration/DirectSegmentCards';
import { CampusMascots } from './components/hero/CampusMascots';
import { MissionBriefings } from './components/missions/MissionBriefings';
import { RulebookModal } from './components/missions/RulebookModal';
import { CampusMapSchedule } from './components/schedule/CampusMapSchedule';
import { MemoriesGallery } from './components/gallery/MemoriesGallery';
import { IndividualRegistrationModal } from './components/registration/IndividualRegistrationModal';
import { RegistrationWizard } from './components/registration/RegistrationWizard';
import { LeaderboardFeed } from './components/leaderboard/LeaderboardFeed';
import { FAQSection } from './components/faq/FAQSection';
import { CampusRadar } from './components/hud/CampusRadar';
import { Footer } from './components/layout/Footer';
import { ParticipantLookup } from './components/dashboard/ParticipantLookup';

export function App() {
  const [isLookupModalOpen, setIsLookupModalOpen] = useState(false);
  const [selectedRulebookSegment, setSelectedRulebookSegment] = useState(null);
  const [isRegisterModalOpen, setIsRegisterModalOpen] = useState(false);
  const [registerModalSegment, setRegisterModalSegment] = useState('10k Run');

  const handleOpenRegisterModal = (segment = '10k Run') => {
    setRegisterModalSegment(segment);
    setIsRegisterModalOpen(true);
  };

  return (
    <div className="min-h-screen bg-[#0B0F19] text-slate-100 flex flex-col relative selection:bg-[#00E5FF] selection:text-[#0B0F19]">
      {/* Top Navbar */}
      <Navbar
        onOpenLookupModal={() => setIsLookupModalOpen(true)}
        onOpenRegisterModal={handleOpenRegisterModal}
      />

      {/* Main Content Sections */}
      <main className="flex-1">
        {/* 3D Wilderness Hero Section (Preserved Three.js Fox & Bird Splines) */}
        <HeroBanner onOpenRegisterModal={handleOpenRegisterModal} />

        {/* Direct Individual Registration Segment Cards (Immediately After Hero) */}
        <DirectSegmentCards onSelectSegment={handleOpenRegisterModal} />

        {/* Dual Campus Mascots: Golden Fox & Migratory Bird */}
        <CampusMascots />

        {/* Mission Briefing Cards & Official Running Pricing Matrix (21.1K & 10k Run) */}
        <MissionBriefings
          onOpenRulebook={(segment) => setSelectedRulebookSegment(segment)}
        />

        {/* 3-Day Campus Map & Event Schedule (28–30 Jan 2027) */}
        <CampusMapSchedule />

        {/* Memories & Legacy Gallery Section (JUAS Archive + Previous Sponsors) */}
        <MemoriesGallery />

        {/* Direct MongoDB 3-Step Registration Wizard with Automated Email Confirmation */}
        <RegistrationWizard />

        {/* Live Leaderboard & Announcements Feed */}
        <LeaderboardFeed />

        {/* Knowledge Base & FAQs */}
        <FAQSection />
      </main>

      {/* Interactive Bottom-Left Radar HUD Widget */}
      <CampusRadar />

      {/* Footer */}
      <Footer />

      {/* Participant Lookup Modal */}
      <ParticipantLookup
        isOpen={isLookupModalOpen}
        onClose={() => setIsLookupModalOpen(false)}
      />

      {/* Individual Direct Registration Modal */}
      <IndividualRegistrationModal
        isOpen={isRegisterModalOpen}
        onClose={() => setIsRegisterModalOpen(false)}
        initialSegment={registerModalSegment}
      />

      {/* Rulebook Modal */}
      <RulebookModal
        segment={selectedRulebookSegment}
        onClose={() => setSelectedRulebookSegment(null)}
      />
    </div>
  );
}

export default App;
