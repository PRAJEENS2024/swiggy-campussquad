import { EcosystemStrip } from "@/components/home/EcosystemStrip";
import { HeroBanner } from "@/components/home/HeroBanner";
import { LiveGateTicker } from "@/components/home/LiveGateTicker";
import { ModeCards } from "@/components/home/ModeCards";

export default function HomePage() {
  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <HeroBanner />
      <LiveGateTicker />
      <ModeCards />
      <EcosystemStrip />
    </div>
  );
}
