"use client";

import React, { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { EASE_PREMIUM } from "@/lib/motion/springs";
import { FoodSticker3D, type FoodKind3D } from "./FoodIcons3D";

const SWEEP_FOODS: Array<{
  kind: FoodKind3D;
  topPercent: string;
  arcOffsetY: number;
  size: number;
  delay: number;
  spin: number;
}> = [
  { kind: "burger", topPercent: "22%", arcOffsetY: -24, size: 46, delay: 0, spin: 260 },
  { kind: "fries", topPercent: "38%", arcOffsetY: 18, size: 44, delay: 0.04, spin: -220 },
  { kind: "chocolate", topPercent: "52%", arcOffsetY: -22, size: 42, delay: 0.07, spin: 300 },
  { kind: "pizza", topPercent: "64%", arcOffsetY: 16, size: 48, delay: 0.1, spin: -260 },
  { kind: "donut", topPercent: "30%", arcOffsetY: 20, size: 44, delay: 0.13, spin: 340 },
];

export function PageTransitionWrapper({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const prefersReduced = useReducedMotion();
  const isFirstMountRef = useRef(true);
  const [sweepKey, setSweepKey] = useState<number | null>(null);

  useEffect(() => {
    if (isFirstMountRef.current) {
      isFirstMountRef.current = false;
      return;
    }
    if (prefersReduced) return;

    const id = Date.now();
    setSweepKey(id);

    const timer = window.setTimeout(() => {
      setSweepKey((prev) => (prev === id ? null : prev));
    }, 520);

    return () => window.clearTimeout(timer);
  }, [pathname, prefersReduced]);

  return (
    <>
      {/* Playful 3D Food Route Transition Swoosh */}
      <AnimatePresence>
        {sweepKey !== null && !prefersReduced && (
          <div
            key={sweepKey}
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 z-[65] overflow-hidden"
          >
            {/* Top Swiggy Flame Speed Streak */}
            <motion.div
              initial={{ scaleX: 0, opacity: 1 }}
              animate={{ scaleX: [0, 1, 1], opacity: [1, 1, 0] }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.44, times: [0, 0.72, 1], ease: "easeOut" }}
              style={{ transformOrigin: "0% 50%" }}
              className="fixed top-[72px] left-0 right-0 h-1 bg-gradient-to-r from-[#FF5200] via-[#FFD166] to-[#FF7A1A] shadow-[0_2px_10px_rgba(255,82,0,0.65)]"
            />

            {/* Arcing Wave of Glossy 3D Food Stickers */}
            {SWEEP_FOODS.map((item) => (
              <motion.div
                key={`${sweepKey}-${item.kind}`}
                initial={{
                  x: "-8vw",
                  y: 0,
                  scale: 0.65,
                  opacity: 0,
                  rotateZ: 0,
                }}
                animate={{
                  x: "108vw",
                  y: [0, item.arcOffsetY, 0],
                  scale: [0.65, 1.12, 0.8],
                  opacity: [0, 0.95, 0.95, 0],
                  rotateZ: item.spin,
                }}
                exit={{ opacity: 0 }}
                transition={{
                  duration: 0.46,
                  delay: item.delay,
                  ease: EASE_PREMIUM,
                }}
                style={{
                  position: "fixed",
                  top: item.topPercent,
                  left: 0,
                }}
                className="gpu-3d"
              >
                <FoodSticker3D kind={item.kind} size={item.size} />
              </motion.div>
            ))}
          </div>
        )}
      </AnimatePresence>

      {/* Smooth 3D Spring Lift Page Entrance */}
      <motion.div
        key={pathname}
        initial={
          prefersReduced ? { opacity: 0 } : { opacity: 0, y: 18, scale: 0.99 }
        }
        animate={
          prefersReduced ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }
        }
        transition={{ duration: 0.36, ease: EASE_PREMIUM }}
      >
        {children}
      </motion.div>
    </>
  );
}
