"use client";

import React, { useId } from "react";
import { cn } from "@/lib/utils";

export type FoodKind3D =
  | "burger"
  | "fries"
  | "chocolate"
  | "pizza"
  | "donut"
  | "icecream"
  | "taco"
  | "bowl";

export const FOOD_ITEMS_3D: FoodKind3D[] = [
  "burger",
  "fries",
  "chocolate",
  "pizza",
  "donut",
  "icecream",
  "taco",
  "bowl",
];

interface FoodSticker3DProps {
  kind: FoodKind3D;
  size?: number;
  className?: string;
}

export function Burger3D({ size = 48, className }: { size?: number; className?: string }) {
  const id = useId();
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" className={cn("food-sticker-3d", className)} aria-hidden="true">
      <defs>
        <radialGradient id={`${id}-bun`} cx="35%" cy="25%" r="75%">
          <stop offset="0%" stopColor="#FFD28A" />
          <stop offset="55%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#B45309" />
        </radialGradient>
        <linearGradient id={`${id}-patty`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#7C2D12" />
          <stop offset="100%" stopColor="#3B1508" />
        </linearGradient>
      </defs>
      {/* Bottom bun */}
      <rect x="10" y="42" width="44" height="12" rx="6" fill={`url(#${id}-bun)`} />
      {/* Patty */}
      <rect x="8" y="34" width="48" height="11" rx="5.5" fill={`url(#${id}-patty)`} />
      {/* Melted cheese */}
      <path d="M9 32H55V37L46 42L38 36L28 43L18 36L9 38V32Z" fill="#FDE047" />
      {/* Crisp lettuce */}
      <path d="M7 29C12 24 18 33 24 28C30 23 36 33 42 28C48 23 53 31 57 28C57 32 54 34 49 34H15C10 34 7 32 7 29Z" fill="#22C55E" />
      {/* Top glossy bun */}
      <path d="M10 29C10 15 20 9 32 9C44 9 54 15 54 29H10Z" fill={`url(#${id}-bun)`} />
      {/* Specular shine */}
      <ellipse cx="24" cy="17" rx="8" ry="3.2" fill="rgba(255,255,255,0.42)" transform="rotate(-14 24 17)" />
      {/* Sesame seeds */}
      <ellipse cx="22" cy="19" rx="1.8" ry="1.1" fill="#FEF3C7" transform="rotate(-20 22 19)" />
      <ellipse cx="32" cy="14" rx="1.8" ry="1.1" fill="#FEF3C7" transform="rotate(10 32 14)" />
      <ellipse cx="42" cy="19" rx="1.8" ry="1.1" fill="#FEF3C7" transform="rotate(25 42 19)" />
      <ellipse cx="36" cy="22" rx="1.7" ry="1" fill="#FEF3C7" />
    </svg>
  );
}

export function Fries3D({ size = 48, className }: { size?: number; className?: string }) {
  const id = useId();
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" className={cn("food-sticker-3d", className)} aria-hidden="true">
      <defs>
        <linearGradient id={`${id}-box`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FF5A1F" />
          <stop offset="100%" stopColor="#B91C1C" />
        </linearGradient>
        <linearGradient id={`${id}-fry`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FEF08A" />
          <stop offset="65%" stopColor="#FACC15" />
          <stop offset="100%" stopColor="#D97706" />
        </linearGradient>
      </defs>
      {/* Golden crispy fries */}
      <rect x="16" y="12" width="6" height="24" rx="2" fill={`url(#${id}-fry)`} transform="rotate(-12 19 24)" />
      <rect x="23" y="8" width="6" height="26" rx="2" fill={`url(#${id}-fry)`} transform="rotate(-4 26 21)" />
      <rect x="30" y="6" width="6.5" height="28" rx="2" fill={`url(#${id}-fry)`} />
      <rect x="37" y="10" width="6" height="25" rx="2" fill={`url(#${id}-fry)`} transform="rotate(6 40 22)" />
      <rect x="43" y="14" width="6" height="22" rx="2" fill={`url(#${id}-fry)`} transform="rotate(14 46 25)" />
      {/* Glossy red-orange carton */}
      <path d="M13 28C22 33 42 33 51 28L46 56C45.5 58 44 59 42 59H22C20 59 18.5 58 18 56L13 28Z" fill={`url(#${id}-box)`} />
      {/* Cartoon highlight & emblem */}
      <path d="M18 33L21 55" stroke="rgba(255,255,255,0.35)" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="32" cy="44" r="6" fill="#FDE047" />
      <path d="M29.5 44C29.5 42 34.5 42 34.5 44C34.5 46 29.5 46 29.5 48" stroke="#D93F00" strokeWidth="1.6" fill="none" strokeLinecap="round" />
    </svg>
  );
}

export function Chocolate3D({ size = 48, className }: { size?: number; className?: string }) {
  const id = useId();
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" className={cn("food-sticker-3d", className)} aria-hidden="true">
      <defs>
        <linearGradient id={`${id}-cocoa`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#854D27" />
          <stop offset="60%" stopColor="#4A2511" />
          <stop offset="100%" stopColor="#2D1508" />
        </linearGradient>
        <linearGradient id={`${id}-foil`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FF7A1A" />
          <stop offset="100%" stopColor="#C2410C" />
        </linearGradient>
      </defs>
      {/* Bar tilt wrapper */}
      <g transform="rotate(-12 32 32)">
        {/* Chocolate body */}
        <rect x="14" y="8" width="36" height="48" rx="6" fill={`url(#${id}-cocoa)`} />
        {/* Glossy 3D segments */}
        {[12, 24].map((y) =>
          [18, 34].map((x) => (
            <g key={`${x}-${y}`}>
              <rect x={x} y={y} width="12" height="9" rx="2" fill="#6F3C1E" />
              <path d={`M${x + 2} ${y + 2} H${x + 10}`} stroke="rgba(255,255,255,0.28)" strokeWidth="1.4" strokeLinecap="round" />
            </g>
          ))
        )}
        {/* Metallic foil peel */}
        <path d="M12 33L22 27L30 34L40 28L52 34V53C52 56 50 58 47 58H17C14 58 12 56 12 53V33Z" fill={`url(#${id}-foil)`} />
        <path d="M12 33L22 27L30 34L40 28L52 34L50 38L40 33L30 39L22 32L14 37Z" fill="#E5E7EB" />
        <rect x="18" y="42" width="28" height="4" rx="2" fill="rgba(255,255,255,0.3)" />
      </g>
    </svg>
  );
}

export function Pizza3D({ size = 48, className }: { size?: number; className?: string }) {
  const id = useId();
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" className={cn("food-sticker-3d", className)} aria-hidden="true">
      <defs>
        <linearGradient id={`${id}-cheese`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FEF08A" />
          <stop offset="65%" stopColor="#FBBF24" />
          <stop offset="100%" stopColor="#D97706" />
        </linearGradient>
        <linearGradient id={`${id}-crust`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#B45309" />
        </linearGradient>
      </defs>
      {/* Pizza triangle */}
      <path d="M32 6L56 48C48 54 16 54 8 48L32 6Z" fill={`url(#${id}-cheese)`} stroke="#D97706" strokeWidth="1.5" />
      {/* Golden crust */}
      <path d="M8 46C18 53 46 53 56 46C57.5 49 55 54 51 55C40 59 24 59 13 55C9 54 6.5 49 8 46Z" fill={`url(#${id}-crust)`} />
      {/* Pepperoni slices */}
      <circle cx="32" cy="24" r="4.5" fill="#DC2626" />
      <circle cx="31" cy="23" r="1.2" fill="rgba(255,255,255,0.45)" />
      <circle cx="23" cy="39" r="4.8" fill="#B91C1C" />
      <circle cx="40" cy="38" r="4.8" fill="#DC2626" />
      <circle cx="33" cy="43" r="3.4" fill="#B91C1C" />
      {/* Basil leaves */}
      <ellipse cx="26" cy="31" rx="3.5" ry="1.8" fill="#16A34A" transform="rotate(-28 26 31)" />
      <ellipse cx="38" cy="29" rx="3.2" ry="1.7" fill="#16A34A" transform="rotate(24 38 29)" />
    </svg>
  );
}

export function Donut3D({ size = 48, className }: { size?: number; className?: string }) {
  const id = useId();
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" className={cn("food-sticker-3d", className)} aria-hidden="true">
      <defs>
        <radialGradient id={`${id}-dough`} cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#FCD34D" />
          <stop offset="100%" stopColor="#B45309" />
        </radialGradient>
        <radialGradient id={`${id}-glaze`} cx="35%" cy="25%" r="72%">
          <stop offset="0%" stopColor="#FF85B3" />
          <stop offset="65%" stopColor="#FF5200" />
          <stop offset="100%" stopColor="#C2410C" />
        </radialGradient>
      </defs>
      {/* Dough ring */}
      <circle cx="32" cy="34" r="23" fill={`url(#${id}-dough)`} />
      {/* Glossy frosting */}
      <path d="M9 32C9 19 19 10 32 10C45 10 55 19 55 32C55 38 51 39 48 36C45 33 43 41 38 40C33 39 31 44 26 42C21 40 19 34 15 37C12 39 9 36 9 32Z" fill={`url(#${id}-glaze)`} />
      {/* Center hole */}
      <circle cx="32" cy="32" r="8" fill="#FFF7F2" stroke="#D97706" strokeWidth="1.5" />
      {/* Gloss highlight */}
      <path d="M18 22C21 17 26 15 32 15" stroke="rgba(255,255,255,0.5)" strokeWidth="2.8" strokeLinecap="round" fill="none" />
      {/* Sprinkles */}
      <rect x="20" y="21" width="5" height="2" rx="1" fill="#FEF08A" transform="rotate(-24 22 22)" />
      <rect x="38" y="17" width="5" height="2" rx="1" fill="#6EE7B7" transform="rotate(30 40 18)" />
      <rect x="44" y="28" width="5" height="2" rx="1" fill="#FFFFFF" transform="rotate(-12 46 29)" />
      <rect x="16" y="31" width="4.5" height="2" rx="1" fill="#60A5FA" transform="rotate(42 18 32)" />
      <rect x="31" y="14" width="4.5" height="2" rx="1" fill="#FDE047" transform="rotate(14 33 15)" />
    </svg>
  );
}

export function IceCream3D({ size = 48, className }: { size?: number; className?: string }) {
  const id = useId();
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" className={cn("food-sticker-3d", className)} aria-hidden="true">
      <defs>
        <linearGradient id={`${id}-cone`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#FBBF24" />
          <stop offset="100%" stopColor="#B45309" />
        </linearGradient>
        <radialGradient id={`${id}-cream`} cx="35%" cy="25%" r="75%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="65%" stopColor="#FFE4E6" />
          <stop offset="100%" stopColor="#FB7185" />
        </radialGradient>
      </defs>
      {/* Waffle cone */}
      <path d="M20 31H44L32 59L20 31Z" fill={`url(#${id}-cone)`} />
      <path d="M24 38L39 43M27 46L36 49M40 37L25 44" stroke="rgba(120,53,15,0.45)" strokeWidth="1.5" />
      {/* Creamy swirl */}
      <ellipse cx="32" cy="30" rx="15" ry="7" fill={`url(#${id}-cream)`} />
      <ellipse cx="32" cy="23" rx="11.5" ry="6" fill={`url(#${id}-cream)`} />
      <path d="M24 19C26 12 31 11 33 8C35 12 40 13 40 19Z" fill={`url(#${id}-cream)`} />
      {/* Glossy cherry */}
      <circle cx="32" cy="8" r="4.2" fill="#EF4444" />
      <circle cx="30.6" cy="6.8" r="1.3" fill="rgba(255,255,255,0.65)" />
    </svg>
  );
}

export function Taco3D({ size = 48, className }: { size?: number; className?: string }) {
  const id = useId();
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" className={cn("food-sticker-3d", className)} aria-hidden="true">
      <defs>
        <linearGradient id={`${id}-shell`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FDE047" />
          <stop offset="65%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#B45309" />
        </linearGradient>
      </defs>
      {/* Filling peek */}
      <circle cx="22" cy="29" r="8" fill="#16A34A" />
      <circle cx="33" cy="24" r="9" fill="#22C55E" />
      <circle cx="43" cy="29" r="8" fill="#15803D" />
      <circle cx="28" cy="25" r="3.5" fill="#EF4444" />
      <circle cx="39" cy="26" r="3.2" fill="#EF4444" />
      <path d="M20 27L26 23L31 28L38 22L44 27" stroke="#FDE047" strokeWidth="2.5" strokeLinecap="round" fill="none" />
      {/* Crunchy golden taco shell */}
      <path d="M8 46C8 30 19 26 32 26C45 26 56 30 56 46C56 49 54 51 51 51H13C10 51 8 49 8 46Z" fill={`url(#${id}-shell)`} />
      <path d="M16 34C21 30 43 30 48 34" stroke="rgba(255,255,255,0.45)" strokeWidth="2.5" strokeLinecap="round" fill="none" />
      <circle cx="22" cy="42" r="1.4" fill="#92400E" opacity="0.5" />
      <circle cx="35" cy="44" r="1.6" fill="#92400E" opacity="0.45" />
      <circle cx="45" cy="40" r="1.2" fill="#92400E" opacity="0.5" />
    </svg>
  );
}

export function BiryaniBowl3D({ size = 48, className }: { size?: number; className?: string }) {
  const id = useId();
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" className={cn("food-sticker-3d", className)} aria-hidden="true">
      <defs>
        <linearGradient id={`${id}-bowl`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FF7A1A" />
          <stop offset="100%" stopColor="#C2410C" />
        </linearGradient>
      </defs>
      {/* Steam curls */}
      <path d="M24 18C22 14 26 12 24 8" stroke="#FDBA74" strokeWidth="2.4" strokeLinecap="round" fill="none" />
      <path d="M32 16C30 12 34 10 32 6" stroke="#FF7A1A" strokeWidth="2.4" strokeLinecap="round" fill="none" />
      <path d="M40 18C38 14 42 12 40 8" stroke="#FDBA74" strokeWidth="2.4" strokeLinecap="round" fill="none" />
      {/* Saffron rice mound */}
      <ellipse cx="32" cy="30" rx="21" ry="9" fill="#FDE68A" />
      <ellipse cx="26" cy="28" rx="6" ry="3" fill="#F59E0B" opacity="0.8" />
      <ellipse cx="38" cy="29" rx="5" ry="2.5" fill="#F97316" opacity="0.7" />
      <ellipse cx="32" cy="26" rx="4.5" ry="2.2" fill="#16A34A" transform="rotate(-14 32 26)" />
      {/* Glossy bowl */}
      <path d="M9 30H55C54 46 44 54 32 54C20 54 10 46 9 30Z" fill={`url(#${id}-bowl)`} />
      <path d="M16 36C18 44 23 48 28 49" stroke="rgba(255,255,255,0.38)" strokeWidth="2.6" strokeLinecap="round" fill="none" />
      <rect x="23" y="53" width="18" height="4" rx="2" fill="#9A3412" />
    </svg>
  );
}

export function FoodSticker3D({ kind, size = 48, className }: FoodSticker3DProps) {
  const renderSticker = () => {
    switch (kind) {
      case "burger":
        return <Burger3D size={size} className={className} />;
      case "fries":
        return <Fries3D size={size} className={className} />;
      case "chocolate":
        return <Chocolate3D size={size} className={className} />;
      case "pizza":
        return <Pizza3D size={size} className={className} />;
      case "donut":
        return <Donut3D size={size} className={className} />;
      case "icecream":
        return <IceCream3D size={size} className={className} />;
      case "taco":
        return <Taco3D size={size} className={className} />;
      case "bowl":
        return <BiryaniBowl3D size={size} className={className} />;
    }
  };

  return (
    <span
      className="relative inline-flex items-center justify-center"
      style={{
        width: size,
        height: size,
        transformStyle: "preserve-3d",
      }}
    >
      {/* Ambient soft 3D contact halo giving sticker elevation */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-1 rounded-full bg-[radial-gradient(circle,rgba(255,214,153,0.45)_0%,rgba(255,82,0,0.14)_52%,rgba(255,82,0,0)_76%)] blur-[3px]"
      />
      <span className="relative" style={{ transform: "translateZ(6px)" }}>
        {renderSticker()}
      </span>
      {/* Subtle top-left specular rim glint */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute left-[18%] top-[14%] h-[22%] w-[26%] rounded-full bg-white/25 blur-[2px]"
      />
    </span>
  );
}
