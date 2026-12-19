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

interface FoodBurst {
  id: number;
  x: number;
  y: number;
  items: FoodParticle[];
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
  // Scatter all 8 signature 3D food items + 1 bonus craving = 9 appetizing pieces
  const pool: FoodKind3D[] = [
    ...FOOD_ITEMS_3D,
    FOOD_ITEMS_3D[burstId % FOOD_ITEMS_3D.length],
  ];

  return pool.map((kind, idx) => {
    const baseAngle = (idx * 360) / pool.length;
    const jitterAngle = ((idx * 37) % 24) - 12;
    const rad = ((baseAngle + jitterAngle) * Math.PI) / 180;
    const distance = 78 + ((idx * 23) % 44);
    const targetX = Math.cos(rad) * distance;
    const upwardKick = -56 - ((idx * 17) % 34);
    const gravityDrop = Math.sin(rad) * 48 + 72;

    return {
      key: `${burstId}-${kind}-${idx}`,
      kind,
      targetX,
      peakY: upwardKick,
      endY: gravityDrop,
      spinX: (idx % 2 === 0 ? 1 : -1) * (180 + (idx % 3) * 90),
      spinY: (idx % 2 === 0 ? -1 : 1) * (200 + (idx % 2) * 140),
      spinZ: (idx % 2 === 0 ? 1 : -1) * (120 + idx * 18),
      size: 36 + (idx % 3) * 6,
      delay: idx * 0.018,
    };
  });
}

/**
 * Global GPU-accelerated 3D Food Scatter Burst on double-click.
 * Bursts 9 glossy 3D food items (burger, fries, chocolate, pizza, donut,
 * ice cream, taco, biryani bowl) with outward scatter, 3D tumble, and gravity arc.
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
      };

      // Cap concurrent bursts cleanly at 3 for locked 60fps on rapid double-clicks
      setBursts((prev) => [...prev.slice(-2), next]);

      const timer = window.setTimeout(() => {
        setBursts((prev) => prev.filter((b) => b.id !== id));
        activeTimers.delete(timer);
      }, 1050);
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
              perspective: "850px",
              transform: "translate(-50%, -50%)",
            }}
            className="h-0 w-0"
          >
            {/* Subtle Swiggy #FF5200 3D Ripple Ring */}
            <motion.div
              initial={{ opacity: 0.85, scale: 0.2, rotateX: 52 }}
              animate={{ opacity: 0, scale: 2.2, rotateX: 52 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
              className="absolute -left-11 -top-11 h-22 w-22 rounded-full border-[3px] border-[#FF5200] shadow-[0_0_20px_rgba(255,82,0,0.45)]"
            />
            <motion.div
              initial={{ opacity: 0.6, scale: 0.15, rotateX: 52 }}
              animate={{ opacity: 0, scale: 1.5, rotateX: 52 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.52, ease: "easeOut" }}
              className="absolute -left-8 -top-8 h-16 w-16 rounded-full border-2 border-[#FFB703]"
            />

            {/* Scattered 3D Food Stickers with Spring Pop + 3D Spin + Gravity Arc */}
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
                  x: [0, item.targetX * 0.55, item.targetX],
                  y: [0, item.peakY, item.endY],
                  scale: [0, 1.15, 0.95, 0.72],
                  rotateX: [0, item.spinX * 0.5, item.spinX],
                  rotateY: [0, item.spinY * 0.5, item.spinY],
                  rotateZ: [0, item.spinZ * 0.5, item.spinZ],
                }}
                exit={{ opacity: 0 }}
                transition={{
                  duration: 0.92,
                  delay: item.delay,
                  times: [0, 0.25, 0.65, 1],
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
