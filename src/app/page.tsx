import { LuminaStage } from '@/components/canvas/LuminaStage';
import { TopStudioNav } from '@/components/ui/TopStudioNav';
import { StudioPreloader } from '@/components/ui/StudioPreloader';
import { HeroSection } from '@/components/sections/HeroSection';
import { DisplayMaskSection } from '@/components/sections/DisplayMaskSection';
import { HorizontalStripSection } from '@/components/sections/HorizontalStripSection';
import { ThermalSiliconSection } from '@/components/sections/ThermalSiliconSection';
import { FinishStudioSection } from '@/components/sections/FinishStudioSection';
import { ConfiguratorFooter } from '@/components/sections/ConfiguratorFooter';

export default function HomePage() {
  return (
    <main className="relative min-h-screen bg-[#fafafc] text-[#111317]">
      <StudioPreloader />
      <TopStudioNav />
      <LuminaStage />

      <div className="relative z-20">
        <HeroSection />
        <DisplayMaskSection />
        <HorizontalStripSection />
        <ThermalSiliconSection />
        <FinishStudioSection />
        <ConfiguratorFooter />
      </div>
    </main>
  );
}
