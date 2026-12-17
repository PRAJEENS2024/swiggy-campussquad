"use client";

import React from "react";
import { Bike, Clock, ShieldCheck } from "lucide-react";
import type { FoodEconomicsResult } from "@/types/impact";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";

interface RiderGateBatchingVisualProps {
  food: FoodEconomicsResult;
  avgPoolSize: number;
}

export function RiderGateBatchingVisual({
  food,
  avgPoolSize,
}: RiderGateBatchingVisualProps) {
  const nightlyHoursUnlocked = Math.max(
    1,
    Math.round(food.monthlyRiderHoursSaved / 30)
  );

  return (
    <Card className="p-5 sm:p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Bike className="h-4 w-4 text-[#FC8019]" />
          <div>
            <h2 className="font-display text-lg font-extrabold text-[#1B1E24]">
              Rider Gate-Batching Architecture
            </h2>
            <p className="text-xs text-[#535665]">
              Visualizing how {Math.max(4, avgPoolSize)} solo gate pileups
              collapse into 1 labeled Squad Crate drop.
            </p>
          </div>
        </div>
        <Badge variant="savings">
          <Clock className="h-3 w-3" />
          {nightlyHoursUnlocked} rider-hrs unlocked / night
        </Badge>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {/* Before: 5 Solo Riders */}
        <div className="rounded-2xl border border-red-200 bg-[#FFF5F5] p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold uppercase tracking-wider text-red-700">
              Before: 5 Solo Orders
            </span>
            <span className="rounded-full bg-red-100 px-2 py-0.5 text-[11px] font-bold text-red-700">
              60 mins total gate wait
            </span>
          </div>

          <svg
            viewBox="0 0 360 150"
            className="w-full h-auto"
            role="img"
            aria-label="Diagram showing 5 separate solo riders converging and stalling at a hostel security gate"
          >
            {/* 5 Solo Kitchen Nodes */}
            {[18, 46, 74, 102, 130].map((y, idx) => (
              <g key={y}>
                <rect
                  x="10"
                  y={y - 10}
                  width="68"
                  height="20"
                  rx="6"
                  fill="#FFFFFF"
                  stroke="#FCA5A5"
                />
                <text
                  x="44"
                  y={y + 4}
                  textAnchor="middle"
                  fontSize="9"
                  fontWeight="700"
                  fill="#991B1B"
                >
                  Rider #{idx + 1}
                </text>
                <path
                  d={`M 78 ${y} C 150 ${y}, 180 75, 232 75`}
                  fill="none"
                  stroke="#EF4444"
                  strokeWidth="2"
                  strokeDasharray="4 3"
                />
              </g>
            ))}

            {/* Congested Gate Node */}
            <rect
              x="232"
              y="34"
              width="118"
              height="82"
              rx="14"
              fill="#FEE2E2"
              stroke="#EF4444"
              strokeWidth="2"
            />
            <text
              x="291"
              y="66"
              textAnchor="middle"
              fontSize="11"
              fontWeight="800"
              fill="#991B1B"
            >
              Hostel Gate
            </text>
            <text
              x="291"
              y="84"
              textAnchor="middle"
              fontSize="10"
              fontWeight="700"
              fill="#B91C1C"
            >
              5 Calls × 12m Wait
            </text>
            <text
              x="291"
              y="100"
              textAnchor="middle"
              fontSize="9"
              fontWeight="600"
              fill="#DC2626"
            >
              Low Rider Throughput
            </text>
          </svg>
        </div>

        {/* After: 1 Batched Swiggy Rider */}
        <div className="rounded-2xl border border-[#1BA672]/35 bg-[#E8F8F1]/65 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold uppercase tracking-wider text-[#147A53]">
              After: 1 Batched Pool-Drop
            </span>
            <span className="rounded-full bg-[#1BA672] px-2 py-0.5 text-[11px] font-bold text-white">
              3 mins single handoff
            </span>
          </div>

          <svg
            viewBox="0 0 360 150"
            className="w-full h-auto"
            role="img"
            aria-label="Diagram showing 1 batched Swiggy Squad Crate rider completing a single 3-minute hostel gate drop"
          >
            {/* Squad Crate Source */}
            <rect
              x="12"
              y="32"
              width="112"
              height="86"
              rx="14"
              fill="#FFFFFF"
              stroke="#FC8019"
              strokeWidth="2"
            />
            <text
              x="68"
              y="62"
              textAnchor="middle"
              fontSize="10"
              fontWeight="800"
              fill="#1B1E24"
            >
              1 Squad Crate
            </text>
            <text
              x="68"
              y="78"
              textAnchor="middle"
              fontSize="9"
              fontWeight="700"
              fill="#FC8019"
            >
              5 Labeled Room Bags
            </text>
            <text
              x="68"
              y="95"
              textAnchor="middle"
              fontSize="9"
              fontWeight="600"
              fill="#535665"
            >
              +₹12 Crate Bonus
            </text>

            {/* Express Line */}
            <path
              d="M 124 75 L 226 75"
              fill="none"
              stroke="#1BA672"
              strokeWidth="4"
              strokeLinecap="round"
            />
            <circle cx="175" cy="75" r="14" fill="#FC8019" />
            <text
              x="175"
              y="79"
              textAnchor="middle"
              fontSize="10"
              fontWeight="800"
              fill="#FFFFFF"
            >
              1×
            </text>

            {/* Clean Gate Handoff */}
            <rect
              x="228"
              y="32"
              width="120"
              height="86"
              rx="14"
              fill="#1B1E24"
              stroke="#1BA672"
              strokeWidth="2"
            />
            <text
              x="288"
              y="62"
              textAnchor="middle"
              fontSize="11"
              fontWeight="800"
              fill="#FFFFFF"
            >
              1 Gate OTP
            </text>
            <text
              x="288"
              y="80"
              textAnchor="middle"
              fontSize="10"
              fontWeight="700"
              fill="#1BA672"
            >
              3m Express Drop
            </text>
            <text
              x="288"
              y="98"
              textAnchor="middle"
              fontSize="9"
              fontWeight="600"
              fill="#FFF7F2"
            >
              4 Rider Trips Freed
            </text>
          </svg>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#ECE7E2] bg-[#FFF7F2] px-4 py-2.5 text-xs text-[#535665]">
        <span className="inline-flex items-center gap-1.5 font-semibold text-[#1B1E24]">
          <ShieldCheck className="h-4 w-4 text-[#1BA672]" />
          Every batched drop frees {Math.max(1, avgPoolSize - 1)} extra delivery
          slots during 8–11 PM peak hours.
        </span>
        <span className="font-bold text-[#FC8019]">
          {food.monthlyRiderTripsSaved.toLocaleString("en-IN")} trips saved / mo
        </span>
      </div>
    </Card>
  );
}
