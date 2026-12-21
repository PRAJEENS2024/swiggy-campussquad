"use client";

import React from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from "framer-motion";
import { FoodSticker3D, type FoodKind3D } from "./FoodIcons3D";

interface MarginFoodConfig {
  kind: FoodKind3D;
  side: "left" | "right";
  topPercent: string;
  size: number;
  yRange: [number, number];
  rotRange: [number, number];
  opacity: number;
}

const MARGIN_FOODS: MarginFoodConfig[] = [
  {
    kind: "burger",
    side: "left",
    topPercent: "22%",
    size: 52,
    yRange: [-40, 140],
    rotRange: [-18, 26],
    opacity: 0.42,
  },
  {
    kind: "fries",
    side: "right",
    topPercent: "26%",
    size: 50,
    yRange: [-30, 165],
    rotRange: [14, -24],
    opacity: 0.42,
  },
  {
    kind: "chocolate",
    side: "left",
    topPercent: "52%",
    size: 46,
    yRange: [30, -110],
    rotRange: [12, -32],
    opacity: 0.36,
  },
  {
    kind: "pizza",
    side: "right",
    topPercent: "56%",
    size: 52,
    yRange: [20, -130],
    rotRange: [-16, 28],
    opacity: 0.4,
  },
  {
    kind: "donut",
    side: "left",
    topPercent: "78%",
    size: 48,
    yRange: [-25, 110],
    rotRange: [-20, 36],
    opacity: 0.36,
  },
  {
    kind: "bowl",
    side: "right",
    topPercent: "80%",
    size: 50,
    yRange: [-15, 120],
    rotRange: [18, -28],
    opacity: 0.38,
  },
];

function FloatingScrollFood({
  config,
  progress,
  velocityShift,
}: {
  config: MarginFoodConfig;
  progress: ReturnType<typeof useSpring>;
  velocityShift: ReturnType<typeof useTransform<number, number>>;
}) {
  const y = useTransform(progress, [0, 1], config.yRange);
  const rotateZ = useTransform(progress, [0, 1], config.rotRange);
  const rotateX = useTransform(velocityShift, [-1, 1], [-18, 18]);

  return (
    <motion.div
      style={{
        top: config.topPercent,
        opacity: config.opacity,
        y,
        rotateZ,
        rotateX,
        transformStyle: "preserve-3d",
      }}
      className={
        config.side === "left"
          ? "pointer-events-none fixed left-3 z-[5] hidden xl:block gpu-3d"
          : "pointer-events-none fixed right-3 z-[5] hidden xl:block gpu-3d"
      }
    >
      <FoodSticker3D kind={config.kind} size={config.size} />
    </motion.div>
  );
}

/**
 * Ambient non-blocking 3D food parallax along outer viewport margins
 * responding smoothly to scroll progress and downward scroll velocity.
 */
export function ScrollDownFoodFX() {
  const prefersReduced = useReducedMotion();
  const { scrollY, scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 150,
    damping: 34,
    mass: 0.6,
    restDelta: 0.0005,
  });

  const scrollVelocity = useVelocity(scrollY);
  const smoothVelocity = useSpring(scrollVelocity, {
    stiffness: 190,
    damping: 38,
    mass: 0.65,
  });
  const velocityShift = useTransform(
    smoothVelocity,
    [-2200, 0, 2200],
    [-1, 0, 1],
    { clamp: true }
  );

  if (prefersReduced) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[5] overflow-hidden"
      style={{ perspective: "1000px" }}
    >
      {MARGIN_FOODS.map((cfg) => (
        <FloatingScrollFood
          key={cfg.kind}
          config={cfg}
          progress={smoothProgress}
          velocityShift={velocityShift}
        />
      ))}
    </div>
  );
}
