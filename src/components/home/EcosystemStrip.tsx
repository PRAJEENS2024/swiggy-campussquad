"use client";

import React from "react";
import Link from "next/link";
import {
  Activity,
  ArrowRight,
  Cpu,
  GraduationCap,
  Play,
  ShoppingBag,
  UtensilsCrossed,
} from "lucide-react";
import { useCampus } from "@/context/CampusContext";
import { useDemoTour } from "@/context/DemoTourContext";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

const ECOSYSTEM_PILLARS = [
  {
    title: "Swiggy Food MCP",
    badge: "Batch Cart",
    badgeVariant: "orange" as const,
    description:
      "Calls get_addresses, search_restaurants, fetch_food_coupons & update_food_cart for hostel-gate drops.",
    icon: ShoppingBag,
    iconBg: "bg-[#FFF1E6] text-[#FC8019]",
  },
  {
    title: "Swiggy Dineout MCP",
    badge: "Group Tables",
    badgeVariant: "dineout" as const,
    description:
      "Matches multi-diet squads to group-capacity restaurants with live slots & up to 35% off.",
    icon: UtensilsCrossed,
    iconBg: "bg-[#F1EDFF] text-[#6C47FF]",
  },
  {
    title: "Student Rewards",
    badge: "Verified .ac.in",
    badgeVariant: "savings" as const,
    description:
      "Instant zero-fee batch threshold & exclusive student coupon tiers unlocked via college email.",
    icon: GraduationCap,
    iconBg: "bg-[#E8F8F1] text-[#1BA672]",
  },
  {
    title: "Live MCP Telemetry",
    badge: "JSON-RPC",
    badgeVariant: "mcp-sandbox" as const,
    description:
      "Inspect every MCP request, payload, latency, and sandbox fallback inside the floating trace drawer.",
    icon: Cpu,
    iconBg: "bg-[#1B1E24] text-[#FC8019]",
  },
];

export function EcosystemStrip() {
  const { setMcpDrawerOpen } = useCampus();
  const { startTour } = useDemoTour();

  return (
    <section
      aria-labelledby="ecosystem-strip-heading"
      className="rounded-3xl border border-[#ECE7E2] bg-white p-6 shadow-[0_2px_12px_-2px_rgba(27,30,36,0.06)] sm:p-8"
    >
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#535665]">
            Connected Swiggy Stack
          </p>
          <h2
            id="ecosystem-strip-heading"
            className="font-display text-xl font-extrabold text-[#1B1E24] sm:text-2xl"
          >
            Food + Dineout + Student Rewards + MCP
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="primary"
            size="sm"
            onClick={startTour}
          >
            <Play className="h-3.5 w-3.5 fill-current" />
            Launch Guided Demo
          </Button>
          <Link href="/mcp">
            <Button type="button" variant="outline" size="sm">
              <Cpu className="h-3.5 w-3.5 text-[#FC8019]" />
              MCP Playground
            </Button>
          </Link>
          <button
            type="button"
            onClick={() => setMcpDrawerOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl border border-[#ECE7E2] bg-[#FFF7F2] px-3 py-2 text-xs font-bold text-[#1B1E24] transition hover:border-[#FC8019]/50 hover:bg-[#FFF1E6] cursor-pointer"
          >
            Trace Drawer
          </button>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {ECOSYSTEM_PILLARS.map((pillar) => {
          const Icon = pillar.icon;
          return (
            <div
              key={pillar.title}
              className="surface-warm-card rounded-2xl p-4 transition hover:border-[#FC8019]/35"
            >
              <div className="flex items-center justify-between gap-2">
                <div
                  className={`flex h-9 w-9 items-center justify-center rounded-xl ${pillar.iconBg}`}
                >
                  <Icon className="h-4 w-4" />
                </div>
                <Badge variant={pillar.badgeVariant} className="text-[10px]">
                  {pillar.badge}
                </Badge>
              </div>
              <h3 className="mt-3 font-display text-sm font-bold text-[#1B1E24]">
                {pillar.title}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-[#535665]">
                {pillar.description}
              </p>
            </div>
          );
        })}
      </div>

      {/* Unit-Economics Teaser Strip */}
      <div className="mt-6 flex flex-col gap-3 rounded-2xl border border-[#1BA672]/25 bg-gradient-to-r from-[#E8F8F1]/75 via-white to-[#FFF7F2] p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#1BA672] text-white">
            <Activity className="h-5 w-5" />
          </div>
          <div>
            <p className="font-display text-sm font-extrabold text-[#1B1E24]">
              3.9x AOV Lift · -75% Gate Wait · +₹18/student Net Margin
            </p>
            <p className="text-xs text-[#535665]">
              Explore the interactive 1-to-300 campus P&amp;L simulator and 5→1
              rider batching diagram.
            </p>
          </div>
        </div>

        <Link href="/impact" className="shrink-0">
          <Button variant="savings" size="sm">
            Open Impact Simulator
            <ArrowRight className="h-3.5 w-3.5" />
          </Button>
        </Link>
      </div>
    </section>
  );
}
