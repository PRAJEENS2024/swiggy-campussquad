"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  Cpu,
  Home,
  PackageCheck,
  UtensilsCrossed,
} from "lucide-react";
import { cn } from "@/lib/utils";

const MOBILE_TABS = [
  { href: "/", label: "Home", icon: Home, accent: "text-[#FC8019]" },
  { href: "/pool", label: "Pool", icon: PackageCheck, accent: "text-[#FC8019]" },
  { href: "/dineout", label: "Dineout", icon: UtensilsCrossed, accent: "text-[#6C47FF]" },
  { href: "/impact", label: "Impact", icon: Activity, accent: "text-[#1BA672]" },
  { href: "/mcp", label: "MCP", icon: Cpu, accent: "text-[#FC8019]" },
];

export function MobileNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Mobile Bottom Navigation"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-[#ECE7E2] bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md lg:hidden"
    >
      <div className="mx-auto grid max-w-lg grid-cols-5 px-1.5 py-1.5">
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
                "relative flex flex-col items-center justify-center gap-0.5 rounded-xl py-1 text-[10px] font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FC8019]",
                isActive ? tab.accent : "text-[#535665] hover:text-[#1B1E24]"
              )}
            >
              {isActive && (
                <span
                  aria-hidden="true"
                  className={cn(
                    "absolute -top-1.5 h-0.5 w-7 rounded-full",
                    tab.href === "/dineout"
                      ? "bg-[#6C47FF]"
                      : tab.href === "/impact"
                      ? "bg-[#1BA672]"
                      : "bg-[#FC8019]"
                  )}
                />
              )}
              <div
                className={cn(
                  "flex h-7 w-10 items-center justify-center rounded-full transition",
                  isActive && tab.href === "/dineout" && "bg-[#F1EDFF]",
                  isActive && tab.href === "/impact" && "bg-[#E8F8F1]",
                  isActive &&
                    tab.href !== "/dineout" &&
                    tab.href !== "/impact" &&
                    "bg-[#FFF1E6]"
                )}
              >
                <Icon className="h-4 w-4" />
              </div>
              <span>{tab.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
