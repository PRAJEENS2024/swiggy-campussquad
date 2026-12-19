"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from "framer-motion";

interface ScrollUp3DStageProps {
  children: React.ReactNode;
}

/**
 * Tracks live scroll direction (up vs down) and velocity via Framer Motion.
 * Applies smooth, GPU-accelerated 3D perspective tilt (rotateX + subtle Z-lift)
 * during upward scroll rebound without layout shift or motion sickness.
 */
export function ScrollUp3DStage({ children }: ScrollUp3DStageProps) {
  const prefersReduced = useReducedMotion();
  const { scrollY, scrollYProgress } = useScroll();
  const scrollVelocity = useVelocity(scrollY);
  const smoothVelocity = useSpring(scrollVelocity, {
    stiffness: 260,
    damping: 34,
    mass: 0.6,
  });

  // Gentle 3D tilt: negative velocity (scrolling UP) gently tips back & lifts in Z.
  const rotateX = useTransform(smoothVelocity, [-2600, 0, 2600], [2.4, 0, -1.6]);
  const scaleDepth = useTransform(smoothVelocity, [-2600, 0, 2600], [0.992, 1, 0.996]);
  const smoothScaleX = useSpring(scrollYProgress, {
    stiffness: 300,
    damping: 36,
    restDelta: 0.001,
  });

  const lastYRef = useRef(0);
  const [scrollDir, setScrollDir] = useState<"idle" | "up" | "down">("idle");

  useEffect(() => {
    return scrollY.on("change", (latest) => {
      const prev = lastYRef.current;
      if (Math.abs(latest - prev) > 6) {
        setScrollDir(latest < prev ? "up" : "down");
        lastYRef.current = latest;
      }
    });
  }, [scrollY]);

  return (
    <div
      className="relative"
      data-scroll-direction={scrollDir}
      style={{ perspective: prefersReduced ? undefined : "1200px" }}
    >
      {/* Sleek Swiggy Flame Scroll Progress Ribbon */}
      <motion.div
        aria-hidden="true"
        style={{ scaleX: smoothScaleX, transformOrigin: "0% 50%" }}
        className="pointer-events-none fixed top-[72px] left-0 right-0 z-40 h-[3px] bg-gradient-to-r from-[#FF5200] via-[#FF9933] to-[#FFD166] shadow-[0_1px_6px_rgba(255,82,0,0.5)]"
      />

      {/* 3D Perspective Velocity Stage */}
      <motion.div
        style={
          prefersReduced
            ? undefined
            : {
                rotateX,
                scale: scaleDepth,
                transformStyle: "preserve-3d",
                transformOrigin: "50% 45%",
              }
        }
        className="gpu-3d"
      >
        {children}
      </motion.div>
    </div>
  );
}
