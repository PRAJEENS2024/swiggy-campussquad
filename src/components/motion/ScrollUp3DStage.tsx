"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion, useScroll, useSpring } from "framer-motion";

interface ScrollUp3DStageProps {
  children: React.ReactNode;
}

/**
 * Lightweight scroll tracker & flame scroll progress bar.
 * Deliberately avoids applying CSS transform/perspective on the outer ancestor
 * of sticky navbars and page banners so z-index stacking contexts never clip cards.
 */
export function ScrollUp3DStage({ children }: ScrollUp3DStageProps) {
  const { scrollY, scrollYProgress } = useScroll();
  const smoothScaleX = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 34,
    mass: 0.5,
    restDelta: 0.0005,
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
    <div className="relative" data-scroll-direction={scrollDir}>
      {/* Sleek Swiggy Flame Scroll Progress Ribbon */}
      <motion.div
        aria-hidden="true"
        style={{ scaleX: smoothScaleX, transformOrigin: "0% 50%" }}
        className="pointer-events-none fixed top-[72px] left-0 right-0 z-40 h-[3px] bg-gradient-to-r from-[#FF5200] via-[#FF9933] to-[#FFD166] shadow-[0_1px_6px_rgba(255,82,0,0.5)]"
      />
      {children}
    </div>
  );
}
