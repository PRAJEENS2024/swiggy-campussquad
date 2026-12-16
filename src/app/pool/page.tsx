import Link from "next/link";
import { ArrowLeft, Clock, PackageCheck, Users } from "lucide-react";
import { MOCK_POOLS } from "@/data/mock-pools";
import { formatINR } from "@/lib/utils";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

export default function PoolDropPage() {
  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Badge variant="orange">
            <PackageCheck className="h-3 w-3" />
            Hostel Pool-Drop Engine
          </Badge>
          <h1 className="mt-2 font-display text-3xl font-extrabold text-[#1B1E24]">
            Live Hostel Gate Drop Windows
          </h1>
          <p className="mt-1 text-sm text-[#535665]">
            Join an active hostel gate batch or launch a new pool window powered
            by Swiggy Food MCP.
          </p>
        </div>
        <Link href="/">
          <Button variant="outline" size="sm">
            <ArrowLeft className="h-4 w-4" />
            Back to Mode Selector
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
        {MOCK_POOLS.map((pool) => (
          <Card key={pool.id} warm hoverable className="p-5 space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="font-display text-lg font-bold text-[#1B1E24]">
                  {pool.title}
                </h2>
                <p className="text-xs text-[#535665]">{pool.restaurantName}</p>
              </div>
              <Badge variant="orange">
                <Clock className="h-3 w-3" />
                {Math.round(pool.countdownSeconds / 60)}m left
              </Badge>
            </div>
            <p className="text-xs leading-relaxed text-[#535665]">
              {pool.subtitle}
            </p>
            <div className="flex items-center justify-between border-t border-[#ECE7E2] pt-3 text-xs">
              <span className="inline-flex items-center gap-1 font-semibold text-[#1B1E24]">
                <Users className="h-3.5 w-3.5 text-[#FC8019]" />
                {pool.participants.length}/{pool.targetParticipants} students
              </span>
              <span className="font-bold text-[#1BA672]">
                Save {formatINR(pool.estimatedSavingsPerStudentINR)}/head
              </span>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
