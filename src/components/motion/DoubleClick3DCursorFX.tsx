"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

interface CursorBurst {
  id: number;
  x: number;
  y: number;
}

const SPARK_COUNT = 8;
const SPARK_ANGLES = Array.from(
  { length: SPARK_COUNT },
  (_, idx) => (idx * 360) / SPARK_COUNT
);

function isInteractiveElement(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return false;
  return Boolean(
    target.closest(
      'input, textarea, select, button, a, label, [contenteditable="true"], [role="button"]'
    )
  );
}

/**
 * Global GPU-accelerated 3D double-click cursor animation.
 * Spawns a 3D tilted Swiggy-orange shockwave ring (rotateX 55deg),
 * rotating 3D core diamond, and 8 orbiting orange/gold micro-sparks.
 */
export function DoubleClick3DCursorFX() {
  const prefersReduced = useReducedMotion();
  const [bursts, setBursts] = useState<CursorBurst[]>([]);

  useEffect(() => {
    if (prefersReduced) return;

    const handleDblClick = (event: MouseEvent) => {
      if (isInteractiveElement(event.target)) return;

      const id = Date.now() + Math.floor(Math.random() * 10000);
      const next: CursorBurst = {
        id,
        x: event.clientX,
        y: event.clientY,
      };

      setBursts((prev) => [...prev.slice(-4), next]);

      window.setTimeout(() => {
        setBursts((prev) => prev.filter((b) => b.id !== id));
      }, 780);
    };

    window.addEventListener("dblclick", handleDblClick, { passive: true });
    return () => {
      window.removeEventListener("dblclick", handleDblClick);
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
              perspective: "700px",
              transform: "translate(-50%, -50%)",
            }}
            className="h-0 w-0"
          >
            {/* Primary 3D Tilted Swiggy Orange Shockwave Ring */}
            <motion.div
              initial={{
                opacity: 0.95,
                scale: 0.25,
                rotateX: 55,
                rotateZ: 0,
              }}
              animate={{
                opacity: 0,
                scale: 2.35,
                rotateX: 55,
                rotateZ: 90,
              }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.72, ease: [0.16, 1, 0.3, 1] }}
              className="absolute -left-10 -top-10 h-20 w-20 rounded-full border-[3px] border-[#FF5200] shadow-[0_0_22px_rgba(255,82,0,0.65)]"
            />

            {/* Secondary Golden Inner 3D Orbital Ring */}
            <motion.div
              initial={{
                opacity: 0.85,
                scale: 0.15,
                rotateX: -52,
                rotateY: 32,
              }}
              animate={{
                opacity: 0,
                scale: 1.85,
                rotateX: -52,
                rotateY: 200,
              }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.62, ease: [0.22, 1, 0.36, 1] }}
              className="absolute -left-8 -top-8 h-16 w-16 rounded-full border-2 border-[#FFB703]"
            />

            {/* Rotating 3D Core Diamond / Prism */}
            <motion.div
              initial={{
                opacity: 1,
                scale: 0.35,
                rotate: 45,
                rotateY: 0,
              }}
              animate={{
                opacity: 0,
                scale: 1.15,
                rotate: 225,
                rotateY: 360,
              }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.58, ease: "easeOut" }}
              className="absolute -left-3 -top-3 h-6 w-6 rounded-sm bg-gradient-to-br from-[#FFD166] via-[#FF7A1A] to-[#FF5200] shadow-[0_0_18px_rgba(255,82,0,0.75)]"
            />

            {/* 8 Orbiting Swiggy Orange / Gold Micro-Sparks */}
            {SPARK_ANGLES.map((deg, idx) => {
              const rad = (deg * Math.PI) / 180;
              const radius = idx % 2 === 0 ? 56 : 40;
              const dx = Math.cos(rad) * radius;
              const dy = Math.sin(rad) * radius;
              const isGold = idx % 2 === 1;

              return (
                <motion.span
                  key={deg}
                  initial={{ opacity: 1, x: 0, y: 0, scale: 1 }}
                  animate={{
                    opacity: 0,
                    x: dx,
                    y: dy,
                    scale: 0.2,
                  }}
                  exit={{ opacity: 0 }}
                  transition={{
                    duration: 0.65,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className={
                    isGold
                      ? "absolute -left-1 -top-1 h-2 w-2 rounded-full bg-[#FFD166] shadow-[0_0_10px_#FFD166]"
                      : "absolute -left-1.5 -top-1.5 h-2.5 w-2.5 rounded-full bg-[#FF5200] shadow-[0_0_12px_#FF5200]"
                  }
                />
              );
            })}
          </div>
        ))}
      </AnimatePresence>
    </div>
  );
}
