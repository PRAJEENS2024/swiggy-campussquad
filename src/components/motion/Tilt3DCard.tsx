"use client";

import React, { useRef } from "react";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "framer-motion";
import { EASE_PREMIUM } from "@/lib/motion/springs";
import { cn } from "@/lib/utils";

interface Tilt3DCardProps {
  children: React.ReactNode;
  className?: string;
  depth?: "subtle" | "medium" | "strong";
  glareOpacity?: number;
  disabled?: boolean;
}

const DEPTH_DEGREES: Record<NonNullable<Tilt3DCardProps["depth"]>, number> = {
  subtle: 4.5,
  medium: 8,
  strong: 12,
};

export function Tilt3DCard({
  children,
  className,
  depth = "subtle",
  glareOpacity = 0.14,
  disabled = false,
}: Tilt3DCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();

  const mouseX = useMotionValue(0.5);
  const mouseY = useMotionValue(0.5);
  const isHovered = useMotionValue(0);

  const springConfig = { stiffness: 200, damping: 28, mass: 0.7 };
  const smoothX = useSpring(mouseX, springConfig);
  const smoothY = useSpring(mouseY, springConfig);
  const smoothHover = useSpring(isHovered, { stiffness: 200, damping: 28 });

  const maxDeg = prefersReduced || disabled ? 0 : DEPTH_DEGREES[depth];
  void EASE_PREMIUM;
  const rotateX = useTransform(smoothY, [0, 1], [maxDeg, -maxDeg]);
  const rotateY = useTransform(smoothX, [0, 1], [-maxDeg, maxDeg]);

  const glareX = useTransform(smoothX, [0, 1], ["0%", "100%"]);
  const glareY = useTransform(smoothY, [0, 1], ["0%", "100%"]);
  const glareBackground = useMotionTemplate`radial-gradient(360px circle at ${glareX} ${glareY}, rgba(255, 255, 255, ${glareOpacity}), transparent 65%)`;

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (disabled || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const nx = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    const ny = Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height));
    mouseX.set(nx);
    mouseY.set(ny);
  };

  const handleMouseEnter = () => {
    if (disabled) return;
    isHovered.set(1);
  };

  const handleMouseLeave = () => {
    mouseX.set(0.5);
    mouseY.set(0.5);
    isHovered.set(0);
  };

  return (
    <div className="perspective-1200 h-full">
      <motion.div
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        style={
          disabled
            ? undefined
            : {
                rotateX,
                rotateY,
                transformStyle: "preserve-3d",
              }
        }
        whileHover={disabled ? undefined : { y: -3, scale: 1.008 }}
        transition={{ type: "spring", stiffness: 300, damping: 24 }}
        className={cn("relative h-full will-change-transform", className)}
      >
        {children}

        {!disabled && (
          <motion.div
            aria-hidden="true"
            style={{
              background: glareBackground,
              opacity: smoothHover,
            }}
            className="pointer-events-none absolute inset-0 rounded-[inherit] transition-opacity"
          />
        )}
      </motion.div>
    </div>
  );
}
