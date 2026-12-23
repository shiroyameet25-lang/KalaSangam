import { TRUST_CLUSTERS } from '../data/dummyData';
import { HeroSection } from '../components/home/HeroSection';
import { ArtisanRealitySection } from '../components/home/ArtisanRealitySection';
import { SolutionJourneyBand } from '../components/home/SolutionJourneyBand';
import { AICapabilitiesSection } from '../components/home/AICapabilitiesSection';
import { CraftToMarketSection } from '../components/home/CraftToMarketSection';
import { ImpactOutcomesSection } from '../components/home/ImpactOutcomesSection';
import { HomeMarketplaceSection } from '../components/home/HomeMarketplaceSection';
import { FinalCTASection } from '../components/home/FinalCTASection';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

/**
 * KalaSangam Home Page editorial storytelling journey:
 * Hero → Artisan Reality → Solution Journey → 3 Editorial AI Capabilities →
 * Craft to Market (5 steps) → Artisan-First & Outcomes → Full Artisan Marketplace →
 * Dual-Path Final CTA (Artisan / Buyer)
 */
export function LandingPage() {
  useDocumentTitle('AI-Driven Market Linkage for Artisans');

  return (
    <div className="overflow-x-clip bg-[#FAF7F2]">
      <HeroSection clusters={TRUST_CLUSTERS} />
      <ArtisanRealitySection />
      <SolutionJourneyBand />
      <AICapabilitiesSection />
      <CraftToMarketSection />
      <ImpactOutcomesSection />
      <HomeMarketplaceSection />
      <FinalCTASection />
    </div>
  );
}
