"use client";

import React from "react";
import { motion } from "framer-motion";
import {
  CalendarClock,
  Sparkles,
  Users,
  UtensilsCrossed,
  Wallet,
} from "lucide-react";
import { CAMPUS_OUTING_PRESETS } from "@/lib/dineout/prompt-parser";
import { cn, formatINR } from "@/lib/utils";
import type { ParsedOutingPrompt } from "@/types/dineout";
import { SwiggyDineoutLockup } from "@/components/brand/SwiggyLogo";
import { Button } from "@/components/ui/Button";

interface SquadPromptComposerProps {
  promptText: string;
  onPromptChange: (nextPrompt: string) => void;
  parsed: ParsedOutingPrompt;
  onSubmitSearch: () => void;
  isSearching: boolean;
}

export function SquadPromptComposer({
  promptText,
  onPromptChange,
  parsed,
  onSubmitSearch,
  isSearching,
}: SquadPromptComposerProps) {
  return (
    <section className="swiggy-page-banner relative overflow-hidden rounded-3xl border border-white/20 p-5 sm:p-7 text-white shadow-xl space-y-5">
      <div className="pointer-events-none absolute -right-14 -top-16 h-64 w-64 rounded-full bg-white/15 blur-3xl" />

      {/* Header Row */}
      <div className="relative flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/20 text-white ring-1 ring-white/30">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <div className="mb-1">
              <SwiggyDineoutLockup theme="dark" />
            </div>
            <h2 className="font-display text-lg sm:text-xl font-extrabold tracking-tight text-white">
              AI Natural-Language Outing Planner
            </h2>
            <p className="text-xs text-white/90">
              Type your squad plan once — we parse headcount, ₹/head cap, and
              veg/non-veg harmony.
            </p>
          </div>
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-full border border-white/30 bg-white/15 px-3 py-1 text-[11px] font-bold text-white backdrop-blur-sm">
          <span className="h-2 w-2 rounded-full bg-[#58DBB6] animate-pulse" />
          Swiggy Dineout MCP
        </span>
      </div>

      {/* 1-Click Campus Presets */}
      <div className="relative flex flex-wrap items-center gap-2">
        <span className="text-[11px] font-bold uppercase tracking-wider text-white/80 mr-0.5">
          Presets:
        </span>
        {CAMPUS_OUTING_PRESETS.map((preset) => {
          const active = promptText.trim() === preset.prompt.trim();
          return (
            <motion.button
              key={preset.id}
              type="button"
              whileTap={{ scale: 0.96 }}
              onClick={() => onPromptChange(preset.prompt)}
              className={cn(
                "rounded-full border px-3.5 py-1.5 text-xs font-bold transition cursor-pointer whitespace-nowrap",
                active
                  ? "border-white bg-white text-[#FF5200] shadow-md"
                  : "border-white/25 bg-white/15 text-white hover:bg-white/25"
              )}
            >
              {preset.label}
            </motion.button>
          );
        })}
      </div>

      {/* Clean White Prompt Bar */}
      <div className="relative space-y-3.5">
        <div className="rounded-2xl bg-white p-1.5 shadow-lg focus-within:ring-2 focus-within:ring-[#1B0D0B]/20 transition">
          <textarea
            value={promptText}
            onChange={(e) => onPromptChange(e.target.value)}
            rows={2}
            placeholder="e.g., 8 friends, ₹400/head max, 3 veg + 5 non-veg, birthday treat tonight 8 PM"
            className="w-full resize-none rounded-xl bg-transparent p-3 text-sm font-semibold text-[#02060C] placeholder:text-[#686B78] focus:outline-none"
          />
        </div>

        {/* Instant Parsed Preview Chips + Submit */}
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-xs font-bold text-white">
              <Users className="h-3 w-3" />
              {parsed.partySize} Friends
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#00A86B] px-3 py-1 text-xs font-bold text-white shadow-xs">
              <Wallet className="h-3 w-3" />
              Max {formatINR(parsed.budgetPerHeadINR)}/head
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-xs font-bold text-white">
              {parsed.vegCount} Veg • {parsed.nonVegCount} Non-Veg
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-black/20 px-3 py-1 text-xs font-bold text-white">
              <UtensilsCrossed className="h-3 w-3" />
              {parsed.occasion}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-white">
              <CalendarClock className="h-3 w-3" />
              {parsed.timePreference}
            </span>
          </div>

          <Button
            type="button"
            variant="secondary"
            size="md"
            isLoading={isSearching}
            onClick={onSubmitSearch}
            className="shrink-0 bg-[#1B0D0B] text-white hover:bg-[#02060C] shadow-md"
          >
            <Sparkles className="h-4 w-4 text-[#FF7A1A]" />
            Find Squad Venues via Swiggy Dineout MCP
          </Button>
        </div>
      </div>
    </section>
  );
}
