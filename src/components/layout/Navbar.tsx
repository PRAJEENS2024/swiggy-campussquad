"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import {
  Activity,
  ChevronDown,
  Cpu,
  Home,
  MapPin,
  PackageCheck,
  Play,
  Terminal,
  UtensilsCrossed,
} from "lucide-react";
import { useCampus } from "@/context/CampusContext";
import { useDemoTour } from "@/context/DemoTourContext";
import { useSwiggyMcp } from "@/context/McpTraceContext";
import { cn } from "@/lib/utils";
import { SwiggyBrandLockup } from "@/components/brand/SwiggyLogo";
import { DemoResetButton } from "@/components/demo/DemoResetButton";

const NAV_LINKS = [
  { href: "/", label: "Home", icon: Home },
  { href: "/pool", label: "Pool-Drop", icon: PackageCheck },
  { href: "/dineout", label: "Dineout", icon: UtensilsCrossed },
  { href: "/impact", label: "Impact", icon: Activity },
  { href: "/mcp", label: "MCP Lab", icon: Cpu },
];

export function Navbar() {
  const pathname = usePathname();
  const { selectedCampus, selectedGate, setGateModalOpen } = useCampus();
  const { startTour } = useDemoTour();
  const {
    traces,
    unreadCount,
    mode,
    authStatus,
    isInvoking,
    setDrawerOpen,
  } = useSwiggyMcp();

  return (
    <header className="sticky top-0 z-40 border-b border-[#0F1117]/8 bg-white/88 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        {/* Left: Official Swiggy Lockup + Compact Campus Gate Selector */}
        <div className="flex items-center gap-3 min-w-0">
          <Link
            href="/"
            className="shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5200] rounded-xl"
          >
            <SwiggyBrandLockup />
          </Link>

          <div className="hidden h-6 w-px bg-[#0F1117]/10 md:block shrink-0" />

          <button
            type="button"
            onClick={() => setGateModalOpen(true)}
            aria-label={`Switch campus gate, current: ${selectedCampus.shortName} ${selectedGate.name}`}
            className="flex items-center gap-2 rounded-xl border border-[#0F1117]/10 bg-[#FAF9F6] px-2.5 py-1.5 text-left transition hover:border-[#FF5200]/45 hover:bg-[#FFF1E8]/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5200] min-w-0 cursor-pointer"
          >
            <MapPin className="h-3.5 w-3.5 shrink-0 text-[#FF5200]" />
            <div className="min-w-0">
              <div className="flex items-center gap-1 whitespace-nowrap">
                <span className="truncate text-xs font-bold text-[#0F1117] max-w-[100px] sm:max-w-[130px]">
                  {selectedCampus.shortName}
                </span>
                <ChevronDown className="h-3 w-3 shrink-0 text-[#535665]" />
              </div>
              <p className="hidden sm:block truncate text-[10px] font-medium text-[#535665] max-w-[155px]">
                {selectedGate.name}
              </p>
            </div>
          </button>
        </div>

        {/* Center: Strictly Single-Line Navigation with Framer Motion Sliding Pill */}
        <nav
          aria-label="Primary Navigation"
          className="hidden lg:flex items-center gap-1 rounded-2xl border border-[#0F1117]/8 bg-[#FAF9F6] p-1 shrink-0"
        >
          {NAV_LINKS.map((item) => {
            const Icon = item.icon;
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "relative flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5200]",
                  isActive
                    ? item.href === "/dineout"
                      ? "text-[#5B3DF5]"
                      : item.href === "/impact"
                      ? "text-[#008756]"
                      : "text-[#FF5200]"
                    : "text-[#535665] hover:text-[#0F1117]"
                )}
              >
                {isActive && (
                  <motion.span
                    layoutId="activeNavPill"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                    className="absolute inset-0 rounded-xl bg-white shadow-[0_2px_8px_rgba(15,17,23,0.08)] border border-[#0F1117]/6"
                  />
                )}
                <Icon className="relative z-10 h-3.5 w-3.5 shrink-0" />
                <span className="relative z-10">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Right: Demo Tour, Reset & Sleek Obsidian MCP Trace Pill */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={startTour}
            className="hidden xl:inline-flex items-center gap-1.5 rounded-xl border border-[#FF5200]/25 bg-[#FFF1E8] px-3 py-1.5 text-xs font-bold text-[#E64500] whitespace-nowrap shrink-0 transition hover:bg-[#ffe3d1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5200] cursor-pointer"
            title="Start 6-beat Judge Demo Tour"
          >
            <Play className="h-3 w-3 fill-current" />
            <span>Demo Tour</span>
          </button>

          <DemoResetButton compact className="hidden sm:inline-flex shrink-0" />

          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label={`Open Swiggy MCP Protocol Inspector (${traces.length} traces)`}
            className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-[#0F1117] px-3 py-1.5 text-xs font-semibold text-white whitespace-nowrap shrink-0 shadow-sm transition hover:bg-[#1B1F2A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5200] cursor-pointer"
          >
            <Terminal
              className={cn(
                "h-3.5 w-3.5 text-[#FF7A1A] shrink-0",
                isInvoking && "animate-spin"
              )}
            />
            <span className="hidden sm:inline">MCP Trace</span>
            <span
              className={cn(
                "rounded-full px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider",
                mode === "live" && authStatus.connected
                  ? "bg-[#00A86B]/20 text-[#34D399]"
                  : "bg-[#5B3DF5]/30 text-[#C4B5FD]"
              )}
            >
              {mode === "live" && authStatus.connected ? "LIVE" : "SANDBOX"}
            </span>
            <span
              className={cn(
                "rounded-md px-1.5 py-0.5 font-mono text-[10px] font-bold transition",
                unreadCount > 0
                  ? "bg-[#FF5200] text-white animate-pulse-soft"
                  : "bg-white/12 text-white"
              )}
            >
              {traces.length}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
