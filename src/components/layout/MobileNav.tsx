"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import {
  Activity,
  Cpu,
  Home,
  Lock,
  PackageCheck,
  UtensilsCrossed,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { cn } from "@/lib/utils";

const MOBILE_TABS = [
  { href: "/", label: "Home", icon: Home, protectedRoute: false },
  { href: "/pool", label: "Pool", icon: PackageCheck, protectedRoute: true },
  { href: "/dineout", label: "Dineout", icon: UtensilsCrossed, protectedRoute: true },
  { href: "/impact", label: "Impact", icon: Activity, protectedRoute: true },
  { href: "/mcp", label: "MCP", icon: Cpu, protectedRoute: true },
];

export function MobileNav() {
  const pathname = usePathname();
  const { isAuthenticated, openAuthDrawer } = useAuth();

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-2.5 z-40 px-3 pb-[env(safe-area-inset-bottom)] lg:hidden">
      <nav
        aria-label="Mobile Bottom Navigation"
        className="pointer-events-auto mx-auto grid max-w-md grid-cols-5 rounded-2xl border border-[#02060C]/10 bg-white/95 px-1.5 py-1.5 shadow-[0_12px_32px_-6px_rgba(2,6,12,0.18)] backdrop-blur-xl"
      >
        {MOBILE_TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive =
            tab.href === "/"
              ? pathname === "/"
              : pathname.startsWith(tab.href);
          const isLocked = tab.protectedRoute && !isAuthenticated;

          if (isLocked) {
            return (
              <button
                key={tab.href}
                type="button"
                onClick={() => openAuthDrawer("login", tab.href)}
                className="relative flex flex-col items-center justify-center gap-0.5 rounded-xl py-1 text-[10px] font-bold text-[#686B78] hover:text-[#FF5200] transition cursor-pointer"
              >
                <span className="relative">
                  <Icon className="h-4 w-4 opacity-75" />
                  <Lock className="absolute -right-1.5 -top-1 h-2.5 w-2.5 text-[#FF5200]" />
                </span>
                <span>{tab.label}</span>
              </button>
            );
          }

          return (
            <Link
              key={tab.href}
              href={tab.href}
              aria-current={isActive ? "page" : undefined}
              className={cn(
                "relative flex flex-col items-center justify-center gap-0.5 rounded-xl py-1 text-[10px] font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5200]",
                isActive ? "text-[#FF5200]" : "text-[#686B78] hover:text-[#02060C]"
              )}
            >
              {isActive && (
                <motion.span
                  layoutId="mobileNavDockPill"
                  transition={{ type: "spring", stiffness: 400, damping: 28 }}
                  className="absolute inset-0.5 rounded-xl bg-[#FFF1E8]"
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
