import { EcosystemStrip } from "@/components/home/EcosystemStrip";
import { HeroBanner } from "@/components/home/HeroBanner";
import { HostelCravingCarousel } from "@/components/home/HostelCravingCarousel";
import { LiveGateTicker } from "@/components/home/LiveGateTicker";
import { ModeCards } from "@/components/home/ModeCards";
import { FadeInUp } from "@/components/motion/MotionPrimitives";

export default function HomePage() {
  return (
    <div className="bg-white">
      {/* Full-Bleed Swiggy Orange Hero Canvas */}
      <HeroBanner />

      {/* Bright White swiggy.com Discovery Lanes */}
      <div className="relative z-10 mx-auto max-w-7xl space-y-12 px-4 pt-8 pb-12 sm:px-6 sm:pt-10 lg:px-8">
        <FadeInUp delay={0.04}>
          <HostelCravingCarousel />
        </FadeInUp>
        <FadeInUp delay={0.06}>
          <LiveGateTicker />
        </FadeInUp>
        <FadeInUp delay={0.08}>
          <ModeCards />
        </FadeInUp>
        <FadeInUp delay={0.1}>
          <EcosystemStrip />
        </FadeInUp>
      </div>
    </div>
  );
}
