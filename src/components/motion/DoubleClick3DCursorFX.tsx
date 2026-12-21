"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  FOOD_ITEMS_3D,
  FoodSticker3D,
  type FoodKind3D,
} from "./FoodIcons3D";

interface FoodParticle {
  key: string;
  kind: FoodKind3D;
  targetX: number;
  peakY: number;
  endY: number;
  spinX: number;
  spinY: number;
  spinZ: number;
  size: number;
  delay: number;
}

interface SparkleDroplet {
  key: string;
  dx: number;
  dy: number;
  isGold: boolean;
}

interface FoodBurst {
  id: number;
  x: number;
  y: number;
  items: FoodParticle[];
  droplets: SparkleDroplet[];
}

function isInteractiveElement(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return false;
  return Boolean(
    target.closest(
      'input, textarea, select, button, a, label, [contenteditable="true"], [role="button"]'
    )
  );
}

function buildFoodParticles(burstId: number): FoodParticle[] {
  // 11 glossy 3D food items: all 8 signatures + 3 bonus favorites
  const pool: FoodKind3D[] = [
    ...FOOD_ITEMS_3D,
    FOOD_ITEMS_3D[burstId % FOOD_ITEMS_3D.length],
    FOOD_ITEMS_3D[(burstId + 3) % FOOD_ITEMS_3D.length],
    FOOD_ITEMS_3D[(burstId + 5) % FOOD_ITEMS_3D.length],
  ];

  return pool.map((kind, idx) => {
    const baseAngle = (idx * 360) / pool.length;
    const jitterAngle = ((idx * 31) % 22) - 11;
    const rad = ((baseAngle + jitterAngle) * Math.PI) / 180;
    const distance = 92 + ((idx * 29) % 52);
    const targetX = Math.cos(rad) * distance;
    const upwardKick = -74 - ((idx * 19) % 44);
    const gravityDrop = Math.sin(rad) * 56 + 96;

    return {
      key: `${burstId}-${kind}-${idx}`,
      kind,
      targetX,
      peakY: upwardKick,
      endY: gravityDrop,
      spinX: (idx % 2 === 0 ? 1 : -1) * (240 + (idx % 3) * 110),
      spinY: (idx % 2 === 0 ? -1 : 1) * (260 + (idx % 2) * 150),
      spinZ: (idx % 2 === 0 ? 1 : -1) * (150 + idx * 22),
      size: 38 + (idx % 3) * 7,
      delay: idx * 0.014,
    };
  });
}

function buildDroplets(burstId: number): SparkleDroplet[] {
  return Array.from({ length: 8 }, (_, idx) => {
    const rad = ((idx * 45 + 22) * Math.PI) / 180;
    const radius = idx % 2 === 0 ? 66 : 48;
    return {
      key: `${burstId}-drop-${idx}`,
      dx: Math.cos(rad) * radius,
      dy: Math.sin(rad) * radius - 14,
      isGold: idx % 2 === 1,
    };
  });
}

/**
 * True 3D perspective Double-Click Food Explosion at exact cursor coordinates.
 * Renders dual angled 3D shockwave rings (rotateX 62deg), 11 tumbling 3D food items
 * with parabolic gravity arcs + Z-pop scaling, and 8 sparkle droplets.
 */
export function DoubleClick3DCursorFX() {
  const prefersReduced = useReducedMotion();
  const [bursts, setBursts] = useState<FoodBurst[]>([]);
  const timersRef = useRef<Set<number>>(new Set());

  useEffect(() => {
    if (prefersReduced) return;
    const activeTimers = timersRef.current;

    const handleDblClick = (event: MouseEvent) => {
      if (isInteractiveElement(event.target)) return;

      const id = Date.now() + Math.floor(Math.random() * 10000);
      const next: FoodBurst = {
        id,
        x: event.clientX,
        y: event.clientY,
        items: buildFoodParticles(id),
        droplets: buildDroplets(id),
      };

      // Cap concurrent bursts cleanly at 3 for locked 60fps
      setBursts((prev) => [...prev.slice(-2), next]);

      const timer = window.setTimeout(() => {
        setBursts((prev) => prev.filter((b) => b.id !== id));
        activeTimers.delete(timer);
      }, 1150);
      activeTimers.add(timer);
    };

    window.addEventListener("dblclick", handleDblClick, { passive: true });
    return () => {
      window.removeEventListener("dblclick", handleDblClick);
      for (const timer of activeTimers) {
        window.clearTimeout(timer);
      }
      activeTimers.clear();
    };
  }, [prefersReduced]);

  if (prefersReduced) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[70] overflow-hidden"
    >
      <AnimatePresence>
        {bursts.map((burst) => (
          <div
            key={burst.id}
            style={{
              position: "fixed",
              left: burst.x,
              top: burst.y,
              perspective: "900px",
              transformStyle: "preserve-3d",
              transform: "translate(-50%, -50%)",
            }}
            className="h-0 w-0"
          >
            {/* Dual Angled 3D Swiggy-Orange & Gold Shockwave Rings */}
            <motion.div
              initial={{ opacity: 0.92, scale: 0.2, rotateX: 62, rotateZ: 0 }}
              animate={{ opacity: 0, scale: 2.55, rotateX: 62, rotateZ: 80 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.72, ease: [0.16, 1, 0.3, 1] }}
              className="absolute -left-12 -top-12 h-24 w-24 rounded-full border-[3.5px] border-[#FF5200] shadow-[0_0_26px_rgba(255,82,0,0.65)]"
            />
            <motion.div
              initial={{ opacity: 0.85, scale: 0.14, rotateX: 62, rotateZ: 0 }}
              animate={{ opacity: 0, scale: 1.9, rotateX: 62, rotateZ: -65 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.58, ease: [0.22, 1, 0.36, 1] }}
              className="absolute -left-10 -top-10 h-20 w-20 rounded-full border-[2.5px] border-[#FFD166] shadow-[0_0_18px_rgba(255,209,102,0.55)]"
            />

            {/* 8 Subtle Swiggy Orange & Gold Sparkle Droplets */}
            {burst.droplets.map((drop) => (
              <motion.span
                key={drop.key}
                initial={{ opacity: 1, x: 0, y: 0, scale: 1 }}
                animate={{
                  opacity: [1, 0.95, 0],
                  x: drop.dx,
                  y: drop.dy,
                  scale: [1, 0.85, 0.15],
                }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.68, ease: [0.16, 1, 0.3, 1] }}
                className={
                  drop.isGold
                    ? "absolute -left-1 -top-1 h-2 w-2 rounded-full bg-[#FFD166] shadow-[0_0_10px_#FFD166]"
                    : "absolute -left-1.5 -top-1.5 h-2.5 w-2.5 rounded-full bg-[#FF5200] shadow-[0_0_12px_#FF5200]"
                }
              />
            ))}

            {/* 11 Tumbling 3D Food Items with Z-Pop + Parabolic Gravity Arc */}
            {burst.items.map((item) => (
              <motion.div
                key={item.key}
                initial={{
                  opacity: 0,
                  x: 0,
                  y: 0,
                  scale: 0,
                  rotateX: 0,
                  rotateY: 0,
                  rotateZ: 0,
                }}
                animate={{
                  opacity: [0, 1, 1, 0],
                  x: [0, item.targetX * 0.56, item.targetX],
                  y: [0, item.peakY, item.endY],
                  scale: [0, 1.25, 0.85, 0.65],
                  rotateX: [0, item.spinX * 0.5, item.spinX],
                  rotateY: [0, item.spinY * 0.5, item.spinY],
                  rotateZ: [0, item.spinZ * 0.5, item.spinZ],
                }}
                exit={{ opacity: 0 }}
                transition={{
                  duration: 1.0,
                  delay: item.delay,
                  times: [0, 0.24, 0.66, 1],
                  ease: [0.22, 1, 0.36, 1],
                }}
                style={{
                  position: "absolute",
                  left: -item.size / 2,
                  top: -item.size / 2,
                  transformStyle: "preserve-3d",
                }}
                className="gpu-3d"
              >
                <FoodSticker3D kind={item.kind} size={item.size} />
              </motion.div>
            ))}
          </div>
        ))}
      </AnimatePresence>
    </div>
  );
}
