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
  Lock,
  MapPin,
  PackageCheck,
  Terminal,
  User,
  UserPlus,
  UtensilsCrossed,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useCampus } from "@/context/CampusContext";
import { useSwiggyMcp } from "@/context/McpTraceContext";
import { cn } from "@/lib/utils";
import { SwiggyBrandLockup } from "@/components/brand/SwiggyLogo";

const NAV_LINKS = [
  { href: "/", label: "Home", icon: Home, protectedRoute: false },
  { href: "/pool", label: "Pool-Drop", icon: PackageCheck, protectedRoute: true },
  { href: "/dineout", label: "Dineout", icon: UtensilsCrossed, protectedRoute: true },
  { href: "/impact", label: "Impact", icon: Activity, protectedRoute: true },
  { href: "/mcp", label: "MCP Lab", icon: Cpu, protectedRoute: true },
];

export function Navbar() {
  const pathname = usePathname();
  const { user, isAuthenticated, openAuthDrawer } = useAuth();
  const { selectedCampus, dropPointLabel, setGateModalOpen } = useCampus();
  const { traces, unreadCount, isInvoking, setDrawerOpen } = useSwiggyMcp();

  return (
    <header className="sticky top-0 z-50 bg-[#FF5200] border-b border-white/15 shadow-[0_6px_20px_-8px_rgba(255,82,0,0.45)]">
      <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        {/* Left: Custom Uploaded Swiggy Lockup + Gate Switcher (only when authenticated) */}
        <div className="flex items-center gap-3 min-w-0">
          <Link
            href="/"
            className="shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white rounded-xl"
          >
            <SwiggyBrandLockup theme="dark" />
          </Link>

          {isAuthenticated && (
            <>
              <div className="hidden h-6 w-px bg-white/25 md:block shrink-0" />
              <button
                type="button"
                onClick={() => setGateModalOpen(true)}
                aria-label={`Switch hostel drop, current: ${selectedCampus.name} ${dropPointLabel}`}
                className="hidden sm:flex items-center gap-2 rounded-xl border border-white/25 bg-white/15 px-2.5 py-1.5 text-left text-white transition hover:bg-white/25 min-w-0 cursor-pointer"
              >
                <MapPin className="h-3.5 w-3.5 shrink-0 text-white" />
                <div className="min-w-0">
                  <div className="flex items-center gap-1 whitespace-nowrap">
                    <span className="truncate text-xs font-bold max-w-[155px]">
                      {selectedCampus.shortName}
                    </span>
                    <ChevronDown className="h-3 w-3 shrink-0 opacity-85" />
                  </div>
                  <p className="truncate text-[10px] font-medium text-white/85 whitespace-nowrap max-w-[155px]">
                    {dropPointLabel}
                  </p>
                </div>
              </button>
            </>
          )}
        </div>

        {/* Center: Strictly Single-Line Navigation (subtle lock cues before login) */}
        <nav
          aria-label="Primary Navigation"
          className="hidden lg:flex items-center gap-1 rounded-2xl bg-black/12 border border-white/15 p-1 shrink-0"
        >
          {NAV_LINKS.map((item) => {
            const Icon = item.icon;
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            const isLocked = item.protectedRoute && !isAuthenticated;

            if (isLocked) {
              return (
                <button
                  key={item.href}
                  type="button"
                  onClick={() => openAuthDrawer("login", item.href)}
                  title={`Sign in to unlock ${item.label}`}
                  className="relative flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold text-white/80 hover:text-white hover:bg-white/10 whitespace-nowrap shrink-0 transition cursor-pointer"
                >
                  <Icon className="h-3.5 w-3.5 shrink-0 opacity-85" />
                  <span>{item.label}</span>
                  <Lock className="h-2.5 w-2.5 shrink-0 opacity-80" />
                </button>
              );
            }

            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "relative flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold whitespace-nowrap shrink-0 transition-colors",
                  isActive ? "text-[#FF5200]" : "text-white/95 hover:text-white"
                )}
              >
                {isActive && (
                  <motion.span
                    layoutId="activeNavPill"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                    className="absolute inset-0 rounded-xl bg-white shadow-xs"
                  />
                )}
                <Icon className="relative z-10 h-3.5 w-3.5 shrink-0" />
                <span className="relative z-10">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Right: Auth-aware CTAs (Landing mode vs Full workspace) */}
        <div className="flex items-center gap-2 shrink-0">
          {isAuthenticated && user ? (
            <>
              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                aria-label={`Open Swiggy MCP Protocol Inspector (${traces.length} traces)`}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/30 bg-white/15 px-3 py-2 text-xs font-bold text-white whitespace-nowrap shrink-0 transition hover:bg-white/25 cursor-pointer"
              >
                <Terminal
                  className={cn(
                    "h-3.5 w-3.5 shrink-0 text-white",
                    isInvoking && "animate-spin"
                  )}
                />
                <span className="hidden sm:inline">MCP</span>
                <span
                  className={cn(
                    "rounded-md px-1.5 py-0.5 font-mono text-[10px] font-extrabold",
                    unreadCount > 0
                      ? "bg-[#00A86B] text-white"
                      : "bg-white/20 text-white"
                  )}
                >
                  {traces.length}
                </span>
              </button>

              <button
                type="button"
                onClick={() => openAuthDrawer("login")}
                aria-label={`Account menu for ${user.name}`}
                className="inline-flex items-center gap-2 rounded-xl bg-[#1B0D0B] px-3.5 sm:px-4 py-2 text-xs font-extrabold text-white whitespace-nowrap shrink-0 shadow-md transition hover:bg-[#02060C] cursor-pointer"
              >
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#FF5200] text-[10px] font-extrabold text-white">
                  {user.name.slice(0, 1).toUpperCase()}
                </span>
                <span className="max-w-[92px] truncate">
                  {user.name.split(" ")[0]}
                </span>
                <span className="hidden sm:inline rounded-full bg-white/15 px-1.5 py-0.5 font-mono text-[9px] uppercase text-[#58DBB6]">
                  {user.role}
                </span>
              </button>
            </>
          ) : (
            <>
              <Link
                href="/register"
                className="hidden sm:inline-flex items-center gap-1.5 rounded-xl border border-white/35 bg-white/15 px-3.5 py-2 text-xs font-bold text-white whitespace-nowrap shrink-0 transition hover:bg-white/25"
              >
                <UserPlus className="h-3.5 w-3.5" />
                <span>Create Account</span>
              </Link>

              <Link
                href="/login"
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#1B0D0B] px-4 py-2 text-xs font-extrabold text-white whitespace-nowrap shrink-0 shadow-md transition hover:bg-[#02060C]"
              >
                <User className="h-3.5 w-3.5 text-[#FF7A1A]" />
                <span>Sign In</span>
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
