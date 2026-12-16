"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  Home,
  PackageCheck,
  UtensilsCrossed,
} from "lucide-react";
import { cn } from "@/lib/utils";

const MOBILE_TABS = [
  { href: "/", label: "Home", icon: Home, accent: "text-[#FC8019]" },
  { href: "/pool", label: "Pool-Drop", icon: PackageCheck, accent: "text-[#FC8019]" },
  { href: "/dineout", label: "Dineout", icon: UtensilsCrossed, accent: "text-[#6C47FF]" },
  { href: "/impact", label: "Impact", icon: Activity, accent: "text-[#1BA672]" },
];

export function MobileNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Mobile Bottom Navigation"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-[#ECE7E2] bg-white/95 backdrop-blur-md lg:hidden"
    >
      <div className="mx-auto grid max-w-md grid-cols-4 px-2 py-1.5">
        {MOBILE_TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = pathname === tab.href;

          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={cn(
                "flex flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 text-[11px] font-semibold transition",
                isActive ? tab.accent : "text-[#535665] hover:text-[#1B1E24]"
              )}
            >
              <div
                className={cn(
                  "flex h-7 w-11 items-center justify-center rounded-full transition",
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
