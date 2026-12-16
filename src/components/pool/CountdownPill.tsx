"use client";

import React, { useEffect, useState } from "react";
import { Clock } from "lucide-react";
import { cn, formatCountdown } from "@/lib/utils";
import type { PoolWindowStatus } from "@/types/pool";

interface CountdownPillProps {
  initialSeconds: number;
  status?: PoolWindowStatus;
  className?: string;
}

export function CountdownPill({
  initialSeconds,
  status = "open",
  className,
}: CountdownPillProps) {
  const [secondsLeft, setSecondsLeft] = useState<number>(initialSeconds);

  useEffect(() => {
    setSecondsLeft(initialSeconds);
  }, [initialSeconds]);

  useEffect(() => {
    if (status === "dispatched" || status === "locked") return;
    const interval = window.setInterval(() => {
      setSecondsLeft((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => window.clearInterval(interval);
  }, [status]);

  if (status === "dispatched") {
    return (
      <span
        className={cn(
          "inline-flex items-center gap-1.5 rounded-full border border-[#1BA672]/30 bg-[#E8F8F1] px-2.5 py-1 text-xs font-bold text-[#147A53]",
          className
        )}
      >
        <Clock className="h-3.5 w-3.5" />
        Dispatched
      </span>
    );
  }

  const isCritical = secondsLeft <= 180;
  const isWarning = secondsLeft > 180 && secondsLeft <= 420;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-xs font-bold",
        isCritical
          ? "border-red-300 bg-red-50 text-red-700 animate-pulse-soft"
          : isWarning
          ? "border-amber-300 bg-amber-50 text-amber-800"
          : "border-[#FC8019]/30 bg-[#FFF1E6] text-[#D86304]",
        className
      )}
    >
      <Clock className="h-3.5 w-3.5" />
      <span>{formatCountdown(secondsLeft)} left</span>
    </span>
  );
}
