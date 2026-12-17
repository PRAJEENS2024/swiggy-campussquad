import React from "react";
import { cn } from "@/lib/utils";

interface SwiggyPinMarkProps {
  size?: number;
  className?: string;
  tone?: "orange" | "white" | "violet";
}

/**
 * Official Swiggy teardrop location pin emblem with crisp stylized 'S' ribbon swirl.
 */
export function SwiggyPinMark({
  size = 36,
  className,
  tone = "orange",
}: SwiggyPinMarkProps) {
  const gradId = React.useId();
  const fillStyle =
    tone === "white"
      ? "#FFFFFF"
      : tone === "violet"
      ? "#5B3DF5"
      : `url(#${gradId})`;
  const cutoutFill = tone === "white" ? "#FF5200" : "#FFFFFF";

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("shrink-0", className)}
      aria-hidden="true"
    >
      <defs>
        <linearGradient
          id={gradId}
          x1="10"
          y1="6"
          x2="54"
          y2="60"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#FF7A1A" />
          <stop offset="55%" stopColor="#FF5200" />
          <stop offset="100%" stopColor="#E64500" />
        </linearGradient>
      </defs>

      {/* Teardrop Pin Silhouette */}
      <path
        d="M32 4C18.745 4 8 14.745 8 28C8 43.2 26.8 57.6 30.65 60.35C31.46 60.93 32.54 60.93 33.35 60.35C37.2 57.6 56 43.2 56 28C56 14.745 45.255 4 32 4Z"
        fill={fillStyle}
      />

      {/* Crisp Swiggy Stylized 'S' Ribbon Cutout */}
      <path
        d="M34.2 15.2C27.2 15.2 22.1 19.3 22.1 24.4C22.1 29.4 26.6 31.6 31.8 32.4C35.2 32.9 37.3 33.9 37.3 35.9C37.3 38.2 34.8 39.7 31.4 39.7C28.3 39.7 25.5 38.6 23.4 36.8L20.4 41.3C23.2 43.8 27.1 45.2 31.6 45.2C38.8 45.2 43.8 41.1 43.8 35.5C43.8 30.1 39.3 27.9 33.6 27C30.4 26.5 28.6 25.6 28.6 23.9C28.6 21.8 30.9 20.5 34.1 20.5C36.8 20.5 39.2 21.3 41.1 22.7L43.8 18.1C41.2 16.2 37.9 15.2 34.2 15.2Z"
        fill={cutoutFill}
      />

      {/* Top Pin Accent Highlight */}
      <circle cx="32" cy="12.2" r="2.1" fill={cutoutFill} opacity="0.9" />
    </svg>
  );
}

interface SwiggyBrandLockupProps {
  theme?: "light" | "dark";
  compact?: boolean;
  className?: string;
}

/**
 * Official Swiggy + CampusSquad horizontal lockup.
 */
export function SwiggyBrandLockup({
  theme = "light",
  compact = false,
  className,
}: SwiggyBrandLockupProps) {
  const isDark = theme === "dark";

  return (
    <div className={cn("inline-flex items-center gap-2.5 shrink-0", className)}>
      <SwiggyPinMark size={compact ? 30 : 36} />
      <div className="leading-none">
        <div className="flex items-center gap-1.5 whitespace-nowrap">
          <span
            className={cn(
              "font-display text-lg font-extrabold tracking-tight",
              isDark ? "text-white" : "text-[#0F1117]"
            )}
          >
            Swiggy
          </span>
          <span
            className={cn(
              "rounded-md px-1.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider",
              isDark
                ? "bg-[#FF5200]/20 text-[#FF7A1A] border border-[#FF5200]/35"
                : "bg-[#FFF0E8] text-[#FF5200] border border-[#FF5200]/20"
            )}
          >
            CampusSquad
          </span>
        </div>
        {!compact && (
          <p
            className={cn(
              "mt-0.5 text-[10px] font-semibold tracking-wide whitespace-nowrap",
              isDark ? "text-white/60" : "text-[#535665]"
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
 * Official Swiggy | Dineout vertical-divider lockup.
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
      <SwiggyPinMark size={26} />
      <span
        className={cn(
          "font-display text-base font-extrabold tracking-tight",
          isDark ? "text-white" : "text-[#0F1117]"
        )}
      >
        Swiggy
      </span>
      <span
        aria-hidden="true"
        className={cn(
          "h-4 w-px",
          isDark ? "bg-white/25" : "bg-[#0F1117]/20"
        )}
      />
      <span
        className={cn(
          "font-display text-sm font-extrabold tracking-wide uppercase",
          isDark ? "text-[#C4B5FD]" : "text-[#5B3DF5]"
        )}
      >
        Dineout
      </span>
    </div>
  );
}
