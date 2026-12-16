import Link from "next/link";
import { Activity, ArrowLeft, Bike, Clock, TrendingUp } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { StatCard } from "@/components/ui/Card";

export default function ImpactPage() {
  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Badge variant="savings">
            <Activity className="h-3 w-3" />
            Unit Economics & Rider Efficiency
          </Badge>
          <h1 className="mt-2 font-display text-3xl font-extrabold text-[#1B1E24]">
            Campus Batching Impact Telemetry
          </h1>
          <p className="mt-1 text-sm text-[#535665]">
            Quantifying AOV expansion, gate wait-time compression, and rider trip
            consolidation across campus gates.
          </p>
        </div>
        <Link href="/">
          <Button variant="outline" size="sm">
            <ArrowLeft className="h-4 w-4" />
            Back to Mode Selector
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          label="Avg Pool Basket AOV"
          value="₹845"
          helperText="vs ₹215 solo student order"
          trendLabel="3.9x AOV lift"
          icon={<TrendingUp className="h-5 w-5" />}
          accent="orange"
        />
        <StatCard
          label="Gate Wait Compression"
          value="3 mins"
          helperText="Down from 13m solo handoff"
          trendLabel="-77% wait"
          icon={<Clock className="h-5 w-5" />}
          accent="green"
        />
        <StatCard
          label="Rider Trips Saved"
          value="68%"
          helperText="Per hostel gate drop window"
          trendLabel="Zero gate pileup"
          icon={<Bike className="h-5 w-5" />}
          accent="violet"
        />
      </div>
    </div>
  );
}
