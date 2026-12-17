"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  ChevronDown,
  Cpu,
  Flame,
  GraduationCap,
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
import { Badge } from "@/components/ui/Badge";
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
  const { selectedCampus, selectedGate, student, setGateModalOpen } =
    useCampus();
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
    <header className="sticky top-0 z-40 border-b border-[#ECE7E2] bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        {/* Left: Brand + Campus Gate Selector */}
        <div className="flex items-center gap-3 min-w-0">
          <Link href="/" className="flex items-center gap-2.5 shrink-0 group">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FC8019] text-white shadow-[0_6px_16px_-4px_rgba(252,128,25,0.45)] transition-transform group-hover:scale-105">
              <Flame className="h-5 w-5 fill-current" />
            </div>
            <div className="hidden sm:block">
              <div className="flex items-center gap-1.5">
                <span className="font-display text-base font-extrabold tracking-tight text-[#1B1E24]">
                  Swiggy
                </span>
                <span className="rounded-md bg-[#FFF1E6] px-1.5 py-0.5 text-[11px] font-bold text-[#FC8019]">
                  CampusSquad
                </span>
              </div>
              <p className="text-[11px] font-medium text-[#535665]">
                Food for Thought 2.0
              </p>
            </div>
          </Link>

          <div className="hidden h-6 w-px bg-[#ECE7E2] md:block" />

          {/* Campus Gate Selector Button */}
          <button
            type="button"
            onClick={() => setGateModalOpen(true)}
            aria-label={`Switch campus gate, current: ${selectedCampus.shortName} ${selectedGate.name}`}
            className="flex items-center gap-2 rounded-xl border border-[#ECE7E2] bg-[#FFF7F2] px-2.5 py-1.5 text-left transition hover:border-[#FC8019]/50 hover:bg-[#FFF1E6]/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FC8019] min-w-0 cursor-pointer"
          >
            <MapPin className="h-4 w-4 shrink-0 text-[#FC8019]" />
            <div className="min-w-0">
              <div className="flex items-center gap-1">
                <span className="truncate text-xs font-bold text-[#1B1E24] max-w-[115px] sm:max-w-[155px]">
                  {selectedCampus.shortName}
                </span>
                <ChevronDown className="h-3.5 w-3.5 shrink-0 text-[#535665]" />
              </div>
              <p className="truncate text-[11px] text-[#535665] max-w-[130px] sm:max-w-[175px]">
                {selectedGate.name}
              </p>
            </div>
          </button>
        </div>

        {/* Center: Desktop Navigation */}
        <nav
          aria-label="Primary Navigation"
          className="hidden lg:flex items-center gap-1"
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
                  "flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FC8019]",
                  isActive
                    ? item.href === "/dineout"
                      ? "bg-[#F1EDFF] text-[#6C47FF]"
                      : "bg-[#FFF1E6] text-[#FC8019]"
                    : "text-[#535665] hover:bg-[#1B1E24]/5 hover:text-[#1B1E24]"
                )}
              >
                <Icon className="h-4 w-4" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Right: Demo Tour, Reset, Student Rewards & Live MCP Trace Toggle */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={startTour}
            className="hidden md:inline-flex items-center gap-1.5 rounded-xl border border-[#FC8019]/30 bg-[#FFF1E6] px-2.5 py-1.5 text-xs font-bold text-[#D86304] transition hover:bg-[#ffe4cf] cursor-pointer"
            title="Start 6-beat Judge Demo Tour"
          >
            <Play className="h-3 w-3 fill-current" />
            <span>Demo Tour</span>
          </button>

          <DemoResetButton compact className="hidden sm:inline-flex" />

          <button
            type="button"
            onClick={() => setGateModalOpen(true)}
            className="hidden 2xl:inline-flex items-center gap-1.5 rounded-full border border-[#1BA672]/25 bg-[#E8F8F1] px-3 py-1.5 text-xs font-bold text-[#147A53] transition hover:bg-[#d8f3e7] cursor-pointer"
            title="Manage Student Rewards & Campus Verification"
          >
            <GraduationCap className="h-3.5 w-3.5 text-[#1BA672]" />
            <span>
              {student.isVerified ? "Student Rewards" : "Verify ID"}
            </span>
          </button>

          <Link
            href="/mcp"
            className="hidden sm:inline-flex lg:hidden items-center gap-1 rounded-xl border border-[#ECE7E2] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#1B1E24] hover:border-[#FC8019]/50"
          >
            <Cpu className="h-3.5 w-3.5 text-[#FC8019]" />
            <span>MCP</span>
          </Link>

          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label={`Open Swiggy MCP Protocol Inspector (${traces.length} traces)`}
            className="relative inline-flex items-center gap-2 rounded-xl border border-[#ECE7E2] bg-[#1B1E24] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#2B303A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FC8019] cursor-pointer"
          >
            <Terminal
              className={cn(
                "h-3.5 w-3.5 text-[#FC8019]",
                isInvoking && "animate-spin"
              )}
            />
            <span className="hidden sm:inline">MCP Trace</span>
            <Badge
              variant={
                mode === "live" && authStatus.connected
                  ? "mcp-live"
                  : "mcp-sandbox"
              }
              className="border-0 px-1.5 py-0 text-[10px]"
            >
              {mode === "live" && authStatus.connected ? "LIVE" : "SANDBOX"}
            </Badge>
            <span
              className={cn(
                "rounded-md px-1.5 py-0.5 text-[10px] font-bold transition",
                unreadCount > 0
                  ? "bg-[#FC8019] text-white animate-pulse-soft"
                  : "bg-white/15 text-white"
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
