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
  Terminal,
  User,
  UtensilsCrossed,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useCampus } from "@/context/CampusContext";
import { useSwiggyMcp } from "@/context/McpTraceContext";
import { cn } from "@/lib/utils";
import { SwiggyBrandLockup } from "@/components/brand/SwiggyLogo";

const NAV_LINKS = [
  { href: "/", label: "Home", icon: Home },
  { href: "/pool", label: "Pool-Drop", icon: PackageCheck },
  { href: "/dineout", label: "Dineout", icon: UtensilsCrossed },
  { href: "/impact", label: "Impact", icon: Activity },
  { href: "/mcp", label: "MCP Lab", icon: Cpu },
];

export function Navbar() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const { user, isAuthenticated, openAuthDrawer } = useAuth();
  const { selectedCampus, selectedGate, setGateModalOpen } = useCampus();
  const { traces, unreadCount, isInvoking, setDrawerOpen } = useSwiggyMcp();

  return (
    <header
      className={cn(
        "sticky top-0 z-40 transition-colors duration-200",
        isHome
          ? "bg-[#FF5200] border-b border-white/10"
          : "bg-white/95 border-b border-[#02060C]/10 backdrop-blur-xl"
      )}
    >
      <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        {/* Left: Official Swiggy Lockup + Compact Gate Switcher */}
        <div className="flex items-center gap-3 min-w-0">
          <Link
            href="/"
            className="shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white rounded-xl"
          >
            <SwiggyBrandLockup theme={isHome ? "dark" : "light"} />
          </Link>

          <div
            className={cn(
              "hidden h-6 w-px md:block shrink-0",
              isHome ? "bg-white/25" : "bg-[#02060C]/12"
            )}
          />

          <button
            type="button"
            onClick={() => setGateModalOpen(true)}
            aria-label={`Switch campus gate, current: ${selectedCampus.shortName} ${selectedGate.name}`}
            className={cn(
              "hidden sm:flex items-center gap-2 rounded-xl border px-2.5 py-1.5 text-left transition min-w-0 cursor-pointer",
              isHome
                ? "border-white/25 bg-white/12 text-white hover:bg-white/20"
                : "border-[#02060C]/10 bg-[#F9F9FA] text-[#02060C] hover:border-[#FF5200]/50 hover:bg-[#FFF5EF]"
            )}
          >
            <MapPin
              className={cn(
                "h-3.5 w-3.5 shrink-0",
                isHome ? "text-white" : "text-[#FF5200]"
              )}
            />
            <div className="min-w-0">
              <div className="flex items-center gap-1 whitespace-nowrap">
                <span className="truncate text-xs font-bold max-w-[110px]">
                  {selectedCampus.shortName}
                </span>
                <ChevronDown className="h-3 w-3 shrink-0 opacity-80" />
              </div>
              <p
                className={cn(
                  "truncate text-[10px] font-medium max-w-[140px]",
                  isHome ? "text-white/85" : "text-[#686B78]"
                )}
              >
                {selectedGate.name}
              </p>
            </div>
          </button>
        </div>

        {/* Center: Strictly Single-Line Navigation with Framer Motion Sliding Pill */}
        <nav
          aria-label="Primary Navigation"
          className={cn(
            "hidden lg:flex items-center gap-1 rounded-2xl p-1 shrink-0",
            isHome
              ? "bg-black/12 border border-white/15"
              : "bg-[#F4F4F6] border border-[#02060C]/8"
          )}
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
                  "relative flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold whitespace-nowrap shrink-0 transition-colors",
                  isHome
                    ? isActive
                      ? "text-[#FF5200]"
                      : "text-white/95 hover:text-white"
                    : isActive
                    ? item.href === "/dineout"
                      ? "text-[#00A86B]"
                      : "text-[#FF5200]"
                    : "text-[#686B78] hover:text-[#02060C]"
                )}
              >
                {isActive && (
                  <motion.span
                    layoutId="activeNavPill"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                    className={cn(
                      "absolute inset-0 rounded-xl shadow-xs",
                      isHome
                        ? "bg-white"
                        : "bg-white border border-[#02060C]/8"
                    )}
                  />
                )}
                <Icon className="relative z-10 h-3.5 w-3.5 shrink-0" />
                <span className="relative z-10">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Right: MCP Trace Pill + Authentic Dark Charcoal Sign-In / Account Pill */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label={`Open Swiggy MCP Protocol Inspector (${traces.length} traces)`}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold whitespace-nowrap shrink-0 transition cursor-pointer",
              isHome
                ? "border-white/30 bg-white/15 text-white hover:bg-white/25"
                : "border-[#02060C]/12 bg-white text-[#02060C] hover:border-[#FF5200]/50"
            )}
          >
            <Terminal
              className={cn(
                "h-3.5 w-3.5 shrink-0",
                isHome ? "text-white" : "text-[#FF5200]",
                isInvoking && "animate-spin"
              )}
            />
            <span className="hidden sm:inline">MCP</span>
            <span
              className={cn(
                "rounded-md px-1.5 py-0.5 font-mono text-[10px] font-extrabold",
                unreadCount > 0
                  ? "bg-[#00A86B] text-white"
                  : isHome
                  ? "bg-white/20 text-white"
                  : "bg-[#F4F4F6] text-[#02060C]"
              )}
            >
              {traces.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => openAuthDrawer("login")}
            aria-label={
              isAuthenticated && user
                ? `Account menu for ${user.name}`
                : "Sign in to Swiggy CampusSquad"
            }
            className="inline-flex items-center gap-2 rounded-xl bg-[#1B0D0B] px-3.5 sm:px-4 py-2 text-xs font-extrabold text-white whitespace-nowrap shrink-0 shadow-md transition hover:bg-[#02060C] cursor-pointer"
          >
            {isAuthenticated && user ? (
              <>
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#FF5200] text-[10px] font-extrabold text-white">
                  {user.name.slice(0, 1).toUpperCase()}
                </span>
                <span className="max-w-[92px] truncate">{user.name.split(" ")[0]}</span>
                <span className="hidden sm:inline rounded-full bg-white/15 px-1.5 py-0.5 font-mono text-[9px] uppercase text-[#58DBB6]">
                  {user.role}
                </span>
              </>
            ) : (
              <>
                <User className="h-3.5 w-3.5 text-[#FF7A1A]" />
                <span>Sign In</span>
              </>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
