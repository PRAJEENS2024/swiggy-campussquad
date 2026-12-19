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
    <section className="surface-obsidian-violet relative overflow-hidden rounded-3xl border border-[#58DBB6]/25 p-5 sm:p-7 text-white shadow-2xl space-y-5">
      {/* Authentic Swiggy Dineout Emerald + Flame Orange Auroras */}
      <div className="pointer-events-none absolute -right-14 -top-16 h-64 w-64 rounded-full bg-[#00A86B]/30 blur-3xl animate-aurora" />
      <div className="pointer-events-none absolute -left-16 bottom-0 h-48 w-48 rounded-full bg-[#FF5200]/20 blur-3xl" />

      {/* Header Row */}
      <div className="relative flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-[#00A86B] to-[#58DBB6] text-[#02060C] shadow-[0_8px_20px_-4px_rgba(0,168,107,0.5)]">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <div className="mb-1">
              <SwiggyDineoutLockup theme="dark" />
            </div>
            <h2 className="font-display text-lg sm:text-xl font-extrabold tracking-tight text-white">
              AI Natural-Language Outing Planner
            </h2>
            <p className="text-xs text-white/80">
              Type your squad plan once — we parse headcount, ₹/head cap, and
              veg/non-veg harmony.
            </p>
          </div>
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#58DBB6]/40 bg-[#00A86B]/20 px-3 py-1 text-[11px] font-bold text-[#A7F3D0] backdrop-blur-sm">
          <span className="h-2 w-2 rounded-full bg-[#58DBB6] animate-pulse" />
          Swiggy Dineout MCP
        </span>
      </div>

      {/* 1-Click Campus Presets */}
      <div className="relative flex flex-wrap items-center gap-2">
        <span className="text-[11px] font-bold uppercase tracking-wider text-white/65 mr-0.5">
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
                "rounded-full border px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer whitespace-nowrap",
                active
                  ? "border-[#58DBB6] bg-[#00A86B] text-white shadow-[0_6px_16px_-4px_rgba(0,168,107,0.55)]"
                  : "border-white/15 bg-white/[0.08] text-white/85 hover:border-white/35 hover:bg-white/[0.14] hover:text-white"
              )}
            >
              {preset.label}
            </motion.button>
          );
        })}
      </div>

      {/* Clean White Prompt Bar (matching swiggy.com high-contrast input) */}
      <div className="relative space-y-3.5">
        <div className="rounded-2xl bg-white p-1.5 shadow-lg focus-within:ring-2 focus-within:ring-[#58DBB6] transition">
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
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#58DBB6]/35 bg-[#00A86B]/25 px-3 py-1 text-xs font-bold text-[#D1FAE5]">
              <Users className="h-3 w-3 text-[#58DBB6]" />
              {parsed.partySize} Friends
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/12 px-3 py-1 text-xs font-bold text-white">
              <Wallet className="h-3 w-3 text-[#58DBB6]" />
              Max {formatINR(parsed.budgetPerHeadINR)}/head
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.08] px-3 py-1 text-xs font-bold text-white/90">
              {parsed.vegCount} Veg • {parsed.nonVegCount} Non-Veg
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FF7A1A]/40 bg-[#FF5200]/25 px-3 py-1 text-xs font-bold text-[#FED7AA]">
              <UtensilsCrossed className="h-3 w-3" />
              {parsed.occasion}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.06] px-3 py-1 text-xs font-semibold text-white/80">
              <CalendarClock className="h-3 w-3" />
              {parsed.timePreference}
            </span>
          </div>

          <Button
            type="button"
            variant="primary"
            size="md"
            isLoading={isSearching}
            onClick={onSubmitSearch}
            className="shrink-0"
          >
            <Sparkles className="h-4 w-4" />
            Find Squad Venues via Swiggy Dineout MCP
          </Button>
        </div>
      </div>
    </section>
  );
}
