"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import {
  Activity,
  Cpu,
  Home,
  PackageCheck,
  UtensilsCrossed,
} from "lucide-react";
import { cn } from "@/lib/utils";

const MOBILE_TABS = [
  { href: "/", label: "Home", icon: Home, accent: "text-[#FF5200]", pill: "bg-[#FFF1E8]" },
  { href: "/pool", label: "Pool", icon: PackageCheck, accent: "text-[#FF5200]", pill: "bg-[#FFF1E8]" },
  { href: "/dineout", label: "Dineout", icon: UtensilsCrossed, accent: "text-[#5B3DF5]", pill: "bg-[#EFEBFD]" },
  { href: "/impact", label: "Impact", icon: Activity, accent: "text-[#008756]", pill: "bg-[#E5F8F0]" },
  { href: "/mcp", label: "MCP", icon: Cpu, accent: "text-[#FF5200]", pill: "bg-[#FFF1E8]" },
];

export function MobileNav() {
  const pathname = usePathname();

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-2.5 z-40 px-3 pb-[env(safe-area-inset-bottom)] lg:hidden">
      <nav
        aria-label="Mobile Bottom Navigation"
        className="pointer-events-auto mx-auto grid max-w-md grid-cols-5 rounded-2xl border border-[#0F1117]/10 bg-white/90 px-1.5 py-1.5 shadow-[0_12px_32px_-6px_rgba(15,17,23,0.18)] backdrop-blur-xl"
      >
        {MOBILE_TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive =
            tab.href === "/"
              ? pathname === "/"
              : pathname.startsWith(tab.href);

          return (
            <Link
              key={tab.href}
              href={tab.href}
              aria-current={isActive ? "page" : undefined}
              className={cn(
                "relative flex flex-col items-center justify-center gap-0.5 rounded-xl py-1 text-[10px] font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5200]",
                isActive ? tab.accent : "text-[#535665] hover:text-[#0F1117]"
              )}
            >
              {isActive && (
                <motion.span
                  layoutId="mobileNavDockPill"
                  transition={{ type: "spring", stiffness: 400, damping: 28 }}
                  className={cn("absolute inset-0.5 rounded-xl", tab.pill)}
                />
              )}
              <Icon className="relative z-10 h-4 w-4" />
              <span className="relative z-10">{tab.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
