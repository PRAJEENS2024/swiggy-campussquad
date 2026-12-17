import { EcosystemStrip } from "@/components/home/EcosystemStrip";
import { HeroBanner } from "@/components/home/HeroBanner";
import { LiveGateTicker } from "@/components/home/LiveGateTicker";
import { ModeCards } from "@/components/home/ModeCards";
import { FadeInUp } from "@/components/motion/MotionPrimitives";

export default function HomePage() {
  return (
    <div className="mx-auto max-w-7xl space-y-9 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <HeroBanner />
      <FadeInUp delay={0.05}>
        <LiveGateTicker />
      </FadeInUp>
      <FadeInUp delay={0.08}>
        <ModeCards />
      </FadeInUp>
      <FadeInUp delay={0.1}>
        <EcosystemStrip />
      </FadeInUp>
    </div>
  );
}
