"use client";

import React, { useEffect, useState } from "react";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
} from "framer-motion";
import { ArrowUp } from "lucide-react";
import { Burger3D } from "./FoodIcons3D";

/**
 * Glossy 3D-tilting Swiggy Orange Scroll-to-Top floating orb
 * with playful mini 3D burger bounce on hover and live SVG progress ring.
 */
export function ScrollToTop3D() {
  const prefersReduced = useReducedMotion();
  const { scrollY, scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 240,
    damping: 30,
  });
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    return scrollY.on("change", (latest) => {
      setVisible(latest > 260);
    });
  }, [scrollY]);

  const handleScrollTop = () => {
    window.scrollTo({
      top: 0,
      behavior: prefersReduced ? "auto" : "smooth",
    });
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, scale: 0.6, y: 20, rotateX: 35 }}
          animate={{ opacity: 1, scale: 1, y: 0, rotateX: 0 }}
          exit={{ opacity: 0, scale: 0.6, y: 20, rotateX: -25 }}
          transition={{ type: "spring", stiffness: 360, damping: 24 }}
          style={{ perspective: "600px" }}
          className="fixed bottom-20 left-4 z-30 lg:bottom-6 lg:left-6"
        >
          <motion.button
            type="button"
            onClick={handleScrollTop}
            aria-label="Scroll smoothly back to top"
            whileHover={
              prefersReduced
                ? undefined
                : { y: -5, scale: 1.09, rotateX: 12, rotateY: -8 }
            }
            whileTap={{ scale: 0.92, y: 1 }}
            transition={{ type: "spring", stiffness: 420, damping: 20 }}
            className="group relative flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-[#FF7A1A] via-[#FF5200] to-[#D93F00] text-white shadow-[0_14px_28px_-6px_rgba(255,82,0,0.58),inset_0_2px_4px_rgba(255,255,255,0.4)] ring-2 ring-white/85 cursor-pointer"
          >
            {/* Dynamic SVG scroll progress ring */}
            <svg
              className="pointer-events-none absolute -inset-1 h-14 w-14 -rotate-90"
              viewBox="0 0 56 56"
              aria-hidden="true"
            >
              <circle
                cx="28"
                cy="28"
                r="25"
                fill="none"
                stroke="rgba(255,82,0,0.18)"
                strokeWidth="2.5"
              />
              <motion.circle
                cx="28"
                cy="28"
                r="25"
                fill="none"
                stroke="#FF5200"
                strokeWidth="2.5"
                strokeLinecap="round"
                style={{ pathLength: smoothProgress }}
              />
            </svg>

            {/* Playful mini 3D burger peek on hover */}
            {!prefersReduced && (
              <span className="pointer-events-none absolute -top-7 opacity-0 scale-50 transition-all duration-200 group-hover:opacity-100 group-hover:scale-100 group-hover:-translate-y-1">
                <Burger3D size={24} />
              </span>
            )}

            <ArrowUp className="relative h-5 w-5 transition-transform duration-200 group-hover:-translate-y-0.5" />
          </motion.button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
