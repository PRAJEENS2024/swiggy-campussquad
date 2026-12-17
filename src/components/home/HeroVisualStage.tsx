"use client";

import React, { useRef } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { Bike, CheckCircle2, Flame, Sparkles, Ticket } from "lucide-react";
import { useCampus } from "@/context/CampusContext";
import { formatINR } from "@/lib/utils";
import {
  SwiggyDineoutLockup,
  SwiggyPinMark,
} from "@/components/brand/SwiggyLogo";
import { Float3D } from "@/components/motion/MotionPrimitives";

export function HeroVisualStage() {
  const stageRef = useRef<HTMLDivElement>(null);
  const { selectedGate, selectedCampus } = useCampus();

  const mx = useMotionValue(0.5);
  const my = useMotionValue(0.5);

  const smoothX = useSpring(mx, { stiffness: 180, damping: 22 });
  const smoothY = useSpring(my, { stiffness: 180, damping: 22 });

  const stageRotateX = useTransform(smoothY, [0, 1], [8, -8]);
  const stageRotateY = useTransform(smoothX, [0, 1], [-10, 10]);

  const frontShiftX = useTransform(smoothX, [0, 1], [-10, 10]);
  const frontShiftY = useTransform(smoothY, [0, 1], [-8, 8]);
  const backShiftX = useTransform(smoothX, [0, 1], [12, -12]);
  const backShiftY = useTransform(smoothY, [0, 1], [8, -8]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    mx.set(Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width)));
    my.set(Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height)));
  };

  const handleMouseLeave = () => {
    mx.set(0.5);
    my.set(0.5);
  };

  return (
    <div
      ref={stageRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="perspective-1200 relative flex min-h-[340px] w-full items-center justify-center py-4 select-none sm:min-h-[380px]"
    >
      {/* Ambient Orbital Rings */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute h-72 w-72 rounded-full border border-[#FF5200]/20 bg-[#FF5200]/5 blur-[1px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute h-52 w-52 rounded-full border border-[#5B3DF5]/25"
      />

      <motion.div
        style={{
          rotateX: stageRotateX,
          rotateY: stageRotateY,
          transformStyle: "preserve-3d",
        }}
        className="relative w-full max-w-[390px] preserve-3d"
      >
        {/* Back Layer: Tilted Swiggy Dineout VIP Squad Pass */}
        <motion.div
          style={{
            x: backShiftX,
            y: backShiftY,
            transform: "translateZ(-24px) rotate(4deg)",
          }}
          className="ml-auto w-[86%] rounded-2xl border border-[#7C3AED]/40 bg-gradient-to-br from-[#2B1F56]/95 via-[#1C1638]/95 to-[#0F1117]/95 p-4 text-white shadow-2xl backdrop-blur-xl"
        >
          <div className="flex items-center justify-between gap-2">
            <SwiggyDineoutLockup theme="dark" />
            <span className="inline-flex items-center gap-1 rounded-full bg-[#00A86B]/20 px-2 py-0.5 text-[10px] font-bold text-[#34D399]">
              <Ticket className="h-3 w-3" />
              VIP Pass
            </span>
          </div>
          <div className="mt-3 flex items-center justify-between text-xs">
            <div>
              <p className="font-display font-bold text-white">
                8 Friends • Flat 35% OFF
              </p>
              <p className="text-[11px] text-white/65">
                ₹244/head • 8:00 PM Booth
              </p>
            </div>
            <span className="rounded-lg bg-white/10 px-2 py-1 font-mono text-[11px] font-bold text-[#C4B5FD]">
              SWG-884
            </span>
          </div>
        </motion.div>

        {/* Front Primary Layer: Live Hostel Pool-Drop Card */}
        <Float3D amplitude={6} duration={5.2} className="-mt-6">
          <motion.div
            style={{
              x: frontShiftX,
              y: frontShiftY,
              transform: "translateZ(28px)",
            }}
            className="glass-dark relative w-[94%] rounded-3xl border border-white/15 p-5 text-white shadow-[0_24px_50px_-12px_rgba(0,0,0,0.65)]"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <SwiggyPinMark size={30} />
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-[#00A86B] animate-pulse-soft" />
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#34D399]">
                      Live Pool-Drop
                    </span>
                  </div>
                  <p className="font-display text-sm font-extrabold text-white">
                    Late-Night Study Drop
                  </p>
                </div>
              </div>
              <span className="rounded-full bg-[#FF5200]/20 border border-[#FF5200]/40 px-2.5 py-0.5 font-mono text-[11px] font-bold text-[#FF7A1A]">
                08:42 left
              </span>
            </div>

            {/* Animated ₹655 MOV Progress */}
            <div className="mt-4 space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-white/80">
                  Batch Cart:{" "}
                  <strong className="text-white">{formatINR(655)}</strong>
                </span>
                <span className="inline-flex items-center gap-1 font-bold text-[#34D399]">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  ₹150 OFF Unlocked
                </span>
              </div>
              <div className="relative h-2.5 w-full overflow-hidden rounded-full bg-white/12">
                <div className="h-full w-[82%] rounded-full bg-gradient-to-r from-[#FF5200] via-[#FF7A1A] to-[#00A86B]" />
                <div className="animate-shimmer absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-white/35 to-transparent" />
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3 text-[11px] text-white/75">
              <span className="inline-flex items-center gap-1">
                <Flame className="h-3.5 w-3.5 text-[#FF7A1A]" />
                {selectedGate.name}
              </span>
              <span className="font-bold text-white">4 Hostellers</span>
            </div>
          </motion.div>
        </Float3D>

        {/* Floating Top-Right 3D Pill: Rider Consolidation */}
        <Float3D
          amplitude={8}
          duration={4.2}
          delay={0.5}
          className="mt-3 ml-6 inline-block"
        >
          <div
            style={{ transform: "translateZ(46px)" }}
            className="inline-flex items-center gap-2.5 rounded-2xl border border-[#00A86B]/35 bg-[#0F1117]/95 px-3.5 py-2 text-xs text-white shadow-xl backdrop-blur-md"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-gradient-to-br from-[#FF5200] to-[#FF7A1A] text-white">
              <Bike className="h-4 w-4" />
            </span>
            <div>
              <p className="font-display font-extrabold text-white leading-tight">
                5 Riders → 1 Drop
              </p>
              <p className="inline-flex items-center gap-1 text-[10px] font-bold text-[#34D399]">
                <Sparkles className="h-2.5 w-2.5" />
                {formatINR(selectedCampus.avgSavingsPerStudentINR)} saved / student
              </p>
            </div>
          </div>
        </Float3D>
      </motion.div>
    </div>
  );
}
