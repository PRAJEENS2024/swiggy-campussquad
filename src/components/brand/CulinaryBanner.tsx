import React from "react";
import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

export type CulinaryTheme =
  | "biryani"
  | "momos"
  | "chai"
  | "pizza"
  | "wraps"
  | "dineout";

interface CulinaryStyle {
  gradient: string;
  accentGlow: string;
  tagLabel: string;
  motif: "handi" | "steamer" | "kettle" | "slice" | "cloche";
}

const CULINARY_THEMES: Record<CulinaryTheme, CulinaryStyle> = {
  biryani: {
    gradient:
      "from-[#3B170B] via-[#7A290E] to-[#C84B13]",
    accentGlow: "bg-[#FFB020]/30",
    tagLabel: "Royal Dum Kitchen",
    motif: "handi",
  },
  momos: {
    gradient:
      "from-[#1B1D29] via-[#312E59] to-[#D9480F]",
    accentGlow: "bg-[#FF7A1A]/30",
    tagLabel: "Hot Steamer & Bowls",
    motif: "steamer",
  },
  chai: {
    gradient:
      "from-[#2C1810] via-[#6F381B] to-[#D96B27]",
    accentGlow: "bg-[#FBBF24]/30",
    tagLabel: "Midnight Study Fuel",
    motif: "kettle",
  },
  pizza: {
    gradient:
      "from-[#331010] via-[#8F2117] to-[#FF5200]",
    accentGlow: "bg-[#FF7A1A]/35",
    tagLabel: "Stone-Oven Squad Share",
    motif: "slice",
  },
  wraps: {
    gradient:
      "from-[#162620] via-[#1C4B3B] to-[#D86304]",
    accentGlow: "bg-[#00A86B]/30",
    tagLabel: "Chargrilled Rolls",
    motif: "slice",
  },
  dineout: {
    gradient:
      "from-[#0F1117] via-[#281C59] to-[#5B3DF5]",
    accentGlow: "bg-[#A78BFA]/30",
    tagLabel: "Swiggy Dineout Partner",
    motif: "cloche",
  },
};

export function inferCulinaryTheme(
  name: string,
  mode: "food" | "dineout" = "food"
): CulinaryTheme {
  const lower = name.toLowerCase();
  if (lower.includes("biryani") || lower.includes("behrouz")) return "biryani";
  if (lower.includes("momo") || lower.includes("bowl")) return "momos";
  if (lower.includes("chai") || lower.includes("maggi")) return "chai";
  if (lower.includes("pizza") || lower.includes("oven")) return "pizza";
  if (lower.includes("wrap") || lower.includes("roll") || lower.includes("faasos"))
    return "wraps";
  return mode === "dineout" ? "dineout" : "biryani";
}

function CulinaryMotifSvg({ motif }: { motif: CulinaryStyle["motif"] }) {
  if (motif === "handi") {
    return (
      <svg viewBox="0 0 120 90" className="h-20 w-24 opacity-90 drop-shadow-lg" aria-hidden="true">
        <defs>
          <linearGradient id="handiBody" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FF9E44" />
            <stop offset="100%" stopColor="#C84B13" />
          </linearGradient>
        </defs>
        <path d="M26 42 C26 68, 94 68, 94 42 Z" fill="url(#handiBody)" />
        <ellipse cx="60" cy="42" rx="34" ry="9" fill="#FFD394" />
        <ellipse cx="60" cy="41" rx="27" ry="6" fill="#FF7A1A" />
        <path d="M44 26 Q48 16 44 10" stroke="#FFF7F2" strokeWidth="2.5" strokeLinecap="round" fill="none" opacity="0.7" />
        <path d="M60 24 Q64 14 60 8" stroke="#FFF7F2" strokeWidth="2.5" strokeLinecap="round" fill="none" opacity="0.85" />
        <path d="M76 26 Q80 16 76 10" stroke="#FFF7F2" strokeWidth="2.5" strokeLinecap="round" fill="none" opacity="0.7" />
      </svg>
    );
  }

  if (motif === "kettle") {
    return (
      <svg viewBox="0 0 120 90" className="h-20 w-24 opacity-90 drop-shadow-lg" aria-hidden="true">
        <rect x="34" y="34" width="46" height="36" rx="14" fill="#FDE68A" />
        <rect x="34" y="34" width="46" height="12" rx="6" fill="#F59E0B" />
        <path d="M80 42 C96 42, 96 62, 80 62" stroke="#FDE68A" strokeWidth="5" fill="none" strokeLinecap="round" />
        <path d="M34 52 L20 42" stroke="#FBBF24" strokeWidth="6" strokeLinecap="round" />
        <path d="M49 24 Q53 15 49 9" stroke="#FFF7F2" strokeWidth="2.5" strokeLinecap="round" fill="none" opacity="0.8" />
        <path d="M63 24 Q67 15 63 9" stroke="#FFF7F2" strokeWidth="2.5" strokeLinecap="round" fill="none" opacity="0.8" />
      </svg>
    );
  }

  if (motif === "steamer") {
    return (
      <svg viewBox="0 0 120 90" className="h-20 w-24 opacity-90 drop-shadow-lg" aria-hidden="true">
        <ellipse cx="60" cy="64" rx="34" ry="9" fill="#FDBA74" />
        <rect x="26" y="44" width="68" height="20" rx="6" fill="#FB923C" />
        <ellipse cx="60" cy="44" rx="34" ry="9" fill="#FFEDD5" />
        <circle cx="48" cy="43" r="8" fill="#FFFFFF" />
        <circle cx="62" cy="41" r="8.5" fill="#FFF7ED" />
        <circle cx="74" cy="44" r="7.5" fill="#FFFFFF" />
      </svg>
    );
  }

  if (motif === "cloche") {
    return (
      <svg viewBox="0 0 120 90" className="h-20 w-24 opacity-95 drop-shadow-lg" aria-hidden="true">
        <defs>
          <linearGradient id="clocheSilver" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="60%" stopColor="#DDD6FE" />
            <stop offset="100%" stopColor="#8B5CF6" />
          </linearGradient>
        </defs>
        <circle cx="60" cy="24" r="5" fill="#FDE68A" />
        <path d="M24 60 C24 35, 96 35, 96 60 Z" fill="url(#clocheSilver)" />
        <rect x="18" y="60" width="84" height="7" rx="3.5" fill="#FFFFFF" />
        <circle cx="92" cy="26" r="3" fill="#FF7A1A" />
        <circle cx="28" cy="30" r="2.2" fill="#00A86B" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 120 90" className="h-20 w-24 opacity-90 drop-shadow-lg" aria-hidden="true">
      <path d="M22 26 L98 44 L40 76 Z" fill="#FDBA74" stroke="#FFF7F2" strokeWidth="2" />
      <path d="M22 26 C18 38, 28 60, 40 76" stroke="#FF5200" strokeWidth="7" strokeLinecap="round" fill="none" />
      <circle cx="52" cy="44" r="5" fill="#DC2626" />
      <circle cx="68" cy="49" r="4.5" fill="#DC2626" />
      <circle cx="48" cy="59" r="4" fill="#16A34A" />
    </svg>
  );
}

interface CulinaryBannerProps {
  restaurantName: string;
  rating?: number;
  mode?: "food" | "dineout";
  topLeftSlot?: React.ReactNode;
  topRightSlot?: React.ReactNode;
  bottomRightSlot?: React.ReactNode;
  className?: string;
}

export function CulinaryBanner({
  restaurantName,
  rating,
  mode = "food",
  topLeftSlot,
  topRightSlot,
  bottomRightSlot,
  className,
}: CulinaryBannerProps) {
  const themeKey = inferCulinaryTheme(restaurantName, mode);
  const style = CULINARY_THEMES[themeKey];

  return (
    <div
      className={cn(
        "relative h-32 w-full overflow-hidden rounded-2xl bg-gradient-to-br p-3.5 text-white",
        style.gradient,
        className
      )}
    >
      {/* Ambient Spotlight & Soft Grid */}
      <div
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute -right-8 -top-8 h-36 w-36 rounded-full blur-2xl",
          style.accentGlow
        )}
      />

      {/* Floating 3D-Shaded Motif */}
      <div className="pointer-events-none absolute right-2 bottom-1">
        <CulinaryMotifSvg motif={style.motif} />
      </div>

      {/* Foreground Glass Controls */}
      <div className="relative z-10 flex h-full flex-col justify-between">
        <div className="flex items-start justify-between gap-2">
          <div>{topLeftSlot}</div>
          <div>{topRightSlot}</div>
        </div>

        <div className="flex items-end justify-between gap-2">
          <div className="flex items-center gap-2">
            {rating !== undefined && (
              <span className="inline-flex items-center gap-1 rounded-full bg-black/45 px-2.5 py-0.5 text-[11px] font-bold text-white backdrop-blur-md border border-white/15">
                <Star className="h-3 w-3 fill-[#00A86B] text-[#00A86B]" />
                {rating}
              </span>
            )}
            <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-[10px] font-semibold tracking-wide text-white/95 backdrop-blur-md">
              {style.tagLabel}
            </span>
          </div>
          {bottomRightSlot}
        </div>
      </div>
    </div>
  );
}
