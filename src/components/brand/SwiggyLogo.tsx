import React from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";

interface SwiggyPinMarkProps {
  size?: number;
  className?: string;
  tone?: "orange" | "white" | "violet";
}

/**
 * Custom uploaded Swiggy emblem served from /assets/swiggy-logo-primary.jpg.
 * Framed in a rounded badge with subtle shadow so edges blend seamlessly on
 * both #FF5200 orange and #FFFFFF white surfaces.
 */
export function SwiggyPinMark({
  size = 36,
  className,
  tone = "orange",
}: SwiggyPinMarkProps) {
  return (
    <span
      className={cn(
        "relative inline-flex shrink-0 overflow-hidden rounded-xl shadow-[0_4px_12px_rgba(2,6,12,0.16)]",
        tone === "white"
          ? "ring-2 ring-white/85"
          : tone === "violet"
          ? "ring-1 ring-[#00A86B]/50"
          : "ring-1 ring-white/30",
        className
      )}
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      <Image
        src="/assets/swiggy-logo-primary.jpg"
        alt="Swiggy"
        width={size}
        height={size}
        unoptimized
        className="h-full w-full object-cover"
      />
    </span>
  );
}

interface SwiggyBrandLockupProps {
  theme?: "light" | "dark";
  compact?: boolean;
  className?: string;
}

/**
 * Official Swiggy + CampusSquad horizontal lockup using the uploaded primary logo.
 */
export function SwiggyBrandLockup({
  theme = "light",
  compact = false,
  className,
}: SwiggyBrandLockupProps) {
  const isDark = theme === "dark";

  return (
    <div className={cn("inline-flex items-center gap-2.5 shrink-0", className)}>
      <SwiggyPinMark
        size={compact ? 30 : 38}
        tone={isDark ? "white" : "orange"}
      />
      <div className="leading-none">
        <div className="flex items-center gap-1.5 whitespace-nowrap">
          <span
            className={cn(
              "font-display text-lg font-extrabold tracking-tight",
              isDark ? "text-white" : "text-[#02060C]"
            )}
          >
            Swiggy
          </span>
          <span
            className={cn(
              "rounded-md px-1.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider",
              isDark
                ? "bg-white/20 text-white border border-white/35"
                : "bg-[#FFF1E8] text-[#FF5200] border border-[#FF5200]/25"
            )}
          >
            CampusSquad
          </span>
        </div>
        {!compact && (
          <p
            className={cn(
              "mt-0.5 text-[10px] font-semibold tracking-wide whitespace-nowrap",
              isDark ? "text-white/90" : "text-[#686B78]"
            )}
          >
            Food for Thought 2.0
          </p>
        )}
      </div>
    </div>
  );
}

interface SwiggyDineoutLockupProps {
  theme?: "light" | "dark";
  className?: string;
}

/**
 * Official Swiggy | Dineout vertical-divider lockup using the uploaded primary logo.
 */
export function SwiggyDineoutLockup({
  theme = "dark",
  className,
}: SwiggyDineoutLockupProps) {
  const isDark = theme === "dark";

  return (
    <div
      className={cn(
        "inline-flex items-center gap-2.5 whitespace-nowrap",
        className
      )}
    >
      <SwiggyPinMark size={28} tone={isDark ? "white" : "orange"} />
      <span
        className={cn(
          "font-display text-base font-extrabold tracking-tight",
          isDark ? "text-white" : "text-[#02060C]"
        )}
      >
        Swiggy
      </span>
      <span
        aria-hidden="true"
        className={cn(
          "h-4 w-px",
          isDark ? "bg-white/35" : "bg-[#02060C]/20"
        )}
      />
      <span
        className={cn(
          "font-display text-sm font-extrabold tracking-wide uppercase",
          isDark ? "text-white" : "text-[#FF5200]"
        )}
      >
        Dineout
      </span>
    </div>
  );
}

/**
 * Wide promotional Swiggy wordmark logo card using /assets/swiggy-logo-alt.jpg.
 */
export function SwiggyBannerLogo({
  className,
}: {
  className?: string;
}) {
  return (
    <div
      className={cn(
        "relative inline-flex overflow-hidden rounded-2xl border border-white/25 bg-[#FF5200] shadow-md",
        className
      )}
    >
      <Image
        src="/assets/swiggy-logo-alt.jpg"
        alt="Swiggy Official Logo"
        width={180}
        height={64}
        unoptimized
        className="h-12 w-auto object-cover"
      />
    </div>
  );
}
