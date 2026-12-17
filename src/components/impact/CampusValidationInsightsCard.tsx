"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, ClipboardCheck } from "lucide-react";
import { CAMPUS_RESEARCH_INSIGHTS } from "@/data/impact-data";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";

export function CampusValidationInsightsCard() {
  return (
    <Card className="p-5 sm:p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <ClipboardCheck className="h-4 w-4 text-[#FC8019]" />
          <div>
            <h2 className="font-display text-lg font-extrabold text-[#1B1E24]">
              Primary Campus Validation &amp; Feature Mapping
            </h2>
            <p className="text-xs text-[#535665]">
              Structured campus survey benchmarks directly driving product
              architecture (customizable with live cohort stats).
            </p>
          </div>
        </div>
        <Badge variant="orange">Primary Research Template</Badge>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {CAMPUS_RESEARCH_INSIGHTS.map((item) => (
          <div
            key={item.id}
            className="surface-warm-card rounded-2xl p-4 flex flex-col justify-between gap-3"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="font-display text-2xl font-extrabold text-[#FC8019]">
                  {item.headlineStat}
                </span>
                <span className="rounded-full border border-[#ECE7E2] bg-white px-2.5 py-0.5 text-[10px] font-semibold text-[#535665]">
                  {item.sampleNote}
                </span>
              </div>
              <h3 className="font-display text-sm font-bold text-[#1B1E24]">
                {item.title}
              </h3>
              <p className="text-xs leading-relaxed text-[#535665]">
                {item.finding}
              </p>
            </div>

            <div className="flex items-center justify-between gap-2 border-t border-[#ECE7E2] pt-2.5 text-xs">
              <span className="font-semibold text-[#147A53]">
                → {item.mappedFeature}
              </span>
              <Link
                href={item.routeHref}
                className="inline-flex shrink-0 items-center gap-1 font-bold text-[#FC8019] hover:underline"
              >
                Try
                <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}
