"use client";

import React from "react";
import { MotionConfig } from "framer-motion";
import { SPRING_DEFAULT } from "@/lib/motion/springs";

export function MotionRootProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <MotionConfig reducedMotion="user" transition={SPRING_DEFAULT}>
      {children}
    </MotionConfig>
  );
}
