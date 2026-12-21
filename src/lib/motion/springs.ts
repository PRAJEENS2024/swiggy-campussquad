import type { Transition } from "framer-motion";

export const SPRING_DEFAULT: Transition = {
  type: "spring",
  stiffness: 260,
  damping: 24,
  mass: 0.8,
};

export const SPRING_SNAPPY: Transition = {
  type: "spring",
  stiffness: 380,
  damping: 28,
  mass: 0.65,
};

export const SPRING_SILKY: Transition = {
  type: "spring",
  stiffness: 180,
  damping: 30,
  mass: 0.7,
};

export const EASE_PREMIUM = [0.22, 1, 0.36, 1] as const;
