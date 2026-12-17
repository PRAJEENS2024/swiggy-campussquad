"use client";

import React from "react";
import {
  ChevronLeft,
  ChevronRight,
  Cpu,
  EyeOff,
  Play,
  Sparkles,
} from "lucide-react";
import { useDemoTour } from "@/context/DemoTourContext";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/Badge";
import { DemoResetButton } from "./DemoResetButton";

export function JudgeDemoTourBar() {
  const {
    steps,
    currentStepIndex,
    currentStep,
    isTourOpen,
    setTourOpen,
    goToStep,
    nextStep,
    prevStep,
  } = useDemoTour();

  if (!isTourOpen) {
    return (
      <div className="fixed bottom-20 right-4 z-30 lg:bottom-5">
        <button
          type="button"
          onClick={() => setTourOpen(true)}
          className="inline-flex items-center gap-2 rounded-full border border-[#FC8019]/40 bg-[#1B1E24] px-3.5 py-2 text-xs font-bold text-white shadow-lg transition hover:bg-[#2A2F3A] cursor-pointer"
        >
          <Play className="h-3.5 w-3.5 fill-[#FC8019] text-[#FC8019]" />
          <span>Judge Demo Tour (6 Beats)</span>
        </button>
      </div>
    );
  }

  return (
    <aside
      aria-label="Guided Judge Demo Tour"
      className="fixed bottom-20 right-4 left-4 z-40 mx-auto max-w-md rounded-3xl border border-[#ECE7E2] bg-[#1B1E24]/95 p-4 text-white shadow-2xl backdrop-blur-md lg:left-auto lg:bottom-5"
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-[#FC8019]" />
          <span className="font-display text-xs font-extrabold uppercase tracking-wider text-[#FC8019]">
            Beat {currentStep.stepNumber} of {steps.length} •{" "}
            {currentStep.durationHint}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <DemoResetButton
            compact
            className="border-white/15 bg-white/10 text-white hover:bg-white/20 hover:text-white"
          />
          <button
            type="button"
            onClick={() => setTourOpen(false)}
            className="inline-flex items-center gap-1 rounded-xl border border-white/15 bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-white/85 hover:bg-white/20 cursor-pointer"
          >
            <EyeOff className="h-3 w-3" />
            <span>Hide for Recording</span>
          </button>
        </div>
      </div>

      {/* Step Content */}
      <div className="mt-2.5 space-y-2">
        <h3 className="font-display text-sm font-extrabold text-white">
          {currentStep.title}
        </h3>
        <p className="text-xs leading-relaxed text-white/80">
          {currentStep.presenterCue}
        </p>

        {/* Highlighted MCP Tools */}
        <div className="flex flex-wrap items-center gap-1 pt-0.5">
          <Cpu className="h-3 w-3 text-[#1BA672] mr-0.5" />
          {currentStep.mcpToolsHighlighted.map((tool) => (
            <Badge
              key={tool}
              className="border-white/15 bg-white/10 px-2 py-0 font-mono text-[10px] text-[#FFF7F2]"
            >
              {tool}
            </Badge>
          ))}
        </div>
      </div>

      {/* Step Dots + Prev / Next */}
      <div className="mt-3 flex items-center justify-between gap-2 border-t border-white/10 pt-3">
        <div className="flex items-center gap-1.5">
          {steps.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              onClick={() => goToStep(idx)}
              aria-label={`Jump to beat ${s.stepNumber}: ${s.title}`}
              className={cn(
                "h-2 rounded-full transition-all cursor-pointer",
                idx === currentStepIndex
                  ? "w-6 bg-[#FC8019]"
                  : "w-2 bg-white/30 hover:bg-white/60"
              )}
            />
          ))}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={currentStepIndex === 0}
            onClick={prevStep}
            className="inline-flex items-center gap-1 rounded-xl border border-white/15 bg-white/10 px-2.5 py-1 text-xs font-semibold text-white transition hover:bg-white/20 disabled:opacity-40 cursor-pointer"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            Prev
          </button>
          <button
            type="button"
            disabled={currentStepIndex === steps.length - 1}
            onClick={nextStep}
            className="inline-flex items-center gap-1 rounded-xl bg-[#FC8019] px-3 py-1 text-xs font-bold text-white transition hover:bg-[#E56F0C] disabled:opacity-40 cursor-pointer"
          >
            Next
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </aside>
  );
}
