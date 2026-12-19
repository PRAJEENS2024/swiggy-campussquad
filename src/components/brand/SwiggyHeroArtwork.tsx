"use client";

import React from "react";
import { motion } from "framer-motion";

/**
 * Floating appetizing vector platter artwork flanking the authentic #FF5200 Swiggy hero.
 * Zero external image dependencies -> instant render, zero broken URLs.
 */
export function SwiggyHeroLeftArt() {
  return (
    <motion.div
      aria-hidden="true"
      initial={{ opacity: 0, x: -30 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.7, ease: "easeOut" }}
      className="pointer-events-none hidden xl:block absolute left-4 top-16 w-56 select-none"
    >
      <motion.div
        animate={{ y: [0, -8, 0], rotate: [-3, -1, -3] }}
        transition={{ duration: 5.5, repeat: Infinity, ease: "easeInOut" }}
      >
        <svg viewBox="0 0 240 220" className="w-full drop-shadow-[0_24px_30px_rgba(0,0,0,0.28)]">
          {/* Plate shadow & base */}
          <ellipse cx="118" cy="128" rx="96" ry="74" fill="rgba(0,0,0,0.16)" />
          <circle cx="112" cy="112" r="88" fill="#FFFDF8" />
          <circle cx="112" cy="112" r="76" fill="#FDE6C4" />
          {/* Fresh herb garnish */}
          <circle cx="72" cy="78" r="24" fill="#1BA672" opacity="0.9" />
          <circle cx="144" cy="76" r="20" fill="#F59E0B" opacity="0.9" />
          {/* Golden Biryani / Bowl mounds */}
          <circle cx="112" cy="116" r="52" fill="#E97A1F" />
          <circle cx="104" cy="108" r="40" fill="#F7B267" />
          <circle cx="126" cy="124" r="18" fill="#B91C1C" opacity="0.88" />
          <circle cx="88" cy="126" r="14" fill="#D97706" />
          <circle cx="128" cy="96" r="11" fill="#FEF3C7" />
          <circle cx="96" cy="92" r="9" fill="#FEF3C7" />
          <ellipse cx="116" cy="116" rx="18" ry="8" fill="#16A34A" transform="rotate(-24 116 116)" />
          {/* Floating accent slices */}
          <circle cx="196" cy="52" r="18" fill="#FACC15" />
          <circle cx="196" cy="52" r="12" fill="#FEF08A" />
          <circle cx="38" cy="48" r="10" fill="#22C55E" />
        </svg>
      </motion.div>
    </motion.div>
  );
}

export function SwiggyHeroRightArt() {
  return (
    <motion.div
      aria-hidden="true"
      initial={{ opacity: 0, x: 30 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.7, ease: "easeOut" }}
      className="pointer-events-none hidden xl:block absolute right-4 top-14 w-56 select-none"
    >
      <motion.div
        animate={{ y: [0, 9, 0], rotate: [3, 1, 3] }}
        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
      >
        <svg viewBox="0 0 240 220" className="w-full drop-shadow-[0_24px_30px_rgba(0,0,0,0.28)]">
          {/* Crate / Delivery Bag */}
          <rect x="44" y="42" width="152" height="148" rx="28" fill="#FFF7ED" />
          <rect x="54" y="54" width="132" height="126" rx="20" fill="#FFFFFF" />
          {/* Crisp Handle */}
          <path
            d="M 88 52 C 88 18, 152 18, 152 52"
            fill="none"
            stroke="#FFF7ED"
            strokeWidth="12"
            strokeLinecap="round"
          />
          {/* Fresh toppings peeking */}
          <circle cx="96" cy="96" r="24" fill="#DC2626" />
          <circle cx="144" cy="96" r="24" fill="#16A34A" />
          <circle cx="120" cy="112" r="28" fill="#F59E0B" />
          <rect x="76" y="122" width="88" height="44" rx="14" fill="#00A86B" />
          <text
            x="120"
            y="149"
            textAnchor="middle"
            fontSize="16"
            fontWeight="800"
            fill="#FFFFFF"
            fontFamily="system-ui, sans-serif"
          >
            ₹0 FEE
          </text>
          {/* Spark accents */}
          <circle cx="28" cy="84" r="10" fill="#FDE047" />
          <circle cx="212" cy="144" r="13" fill="#58DBB6" />
        </svg>
      </motion.div>
    </motion.div>
  );
}

export interface CravingCategory {
  id: string;
  label: string;
  query: string;
  gradient: string;
  ring: string;
  badge: string;
  glyph: string;
}

export const HOSTEL_CRAVINGS: CravingCategory[] = [
  {
    id: "biryani",
    label: "Biryani",
    query: "biryani",
    gradient: "from-[#FFF1E6] to-[#FFD8BA]",
    ring: "border-[#FF5200]/25",
    badge: "₹149",
    glyph: "🍚",
  },
  {
    id: "momos",
    label: "Momos",
    query: "momo",
    gradient: "from-[#FEE2E2] to-[#FECACA]",
    ring: "border-red-300/40",
    badge: "₹99",
    glyph: "🥟",
  },
  {
    id: "pizza",
    label: "Pizza",
    query: "pizza",
    gradient: "from-[#FEF3C7] to-[#FDE68A]",
    ring: "border-amber-300/45",
    badge: "₹179",
    glyph: "🍕",
  },
  {
    id: "rolls",
    label: "Rolls",
    query: "roll",
    gradient: "from-[#DCFCE7] to-[#BBF7D0]",
    ring: "border-[#00A86B]/30",
    badge: "₹119",
    glyph: "🌯",
  },
  {
    id: "maggi",
    label: "Maggi & Chai",
    query: "maggi",
    gradient: "from-[#FFEDD5] to-[#FED7AA]",
    ring: "border-orange-300/45",
    badge: "₹59",
    glyph: "🍜",
  },
  {
    id: "bowls",
    label: "Rice Bowls",
    query: "bowl",
    gradient: "from-[#E0F2FE] to-[#BAE6FD]",
    ring: "border-sky-300/40",
    badge: "₹139",
    glyph: "🥗",
  },
  {
    id: "burger",
    label: "Burgers",
    query: "burger",
    gradient: "from-[#FEF9C3] to-[#FDE047]",
    ring: "border-yellow-400/45",
    badge: "₹109",
    glyph: "🍔",
  },
  {
    id: "dineout",
    label: "Dineout Deals",
    query: "dineout",
    gradient: "from-[#D1FAE5] to-[#A7F3D0]",
    ring: "border-[#00A86B]/35",
    badge: "40% OFF",
    glyph: "🍽️",
  },
];
