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
    <section className="surface-obsidian-violet relative overflow-hidden rounded-3xl border border-white/10 p-5 sm:p-7 text-white shadow-2xl space-y-5">
      {/* Ambient Royal Violet + Flame Auroras */}
      <div className="pointer-events-none absolute -right-14 -top-16 h-64 w-64 rounded-full bg-[#7C3AED]/25 blur-3xl animate-aurora" />
      <div className="pointer-events-none absolute -left-16 bottom-0 h-48 w-48 rounded-full bg-[#FF5200]/15 blur-3xl" />

      {/* Header Row */}
      <div className="relative flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-[#5B3DF5] to-[#7C3AED] text-white shadow-[0_8px_20px_-4px_rgba(91,61,245,0.55)]">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <div className="mb-1">
              <SwiggyDineoutLockup theme="dark" />
            </div>
            <h2 className="font-display text-lg sm:text-xl font-extrabold tracking-tight text-white">
              AI Natural-Language Outing Planner
            </h2>
            <p className="text-xs text-white/70">
              Type your squad plan once — we parse headcount, ₹/head cap, and
              veg/non-veg harmony.
            </p>
          </div>
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#A78BFA]/30 bg-[#5B3DF5]/20 px-3 py-1 text-[11px] font-bold text-[#DDD6FE] backdrop-blur-sm">
          <span className="h-2 w-2 rounded-full bg-[#A78BFA] animate-pulse" />
          Swiggy Dineout MCP
        </span>
      </div>

      {/* 1-Click Campus Presets */}
      <div className="relative flex flex-wrap items-center gap-2">
        <span className="text-[11px] font-bold uppercase tracking-wider text-white/55 mr-0.5">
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
                  ? "border-[#A78BFA] bg-gradient-to-r from-[#5B3DF5] to-[#7C3AED] text-white shadow-[0_6px_16px_-4px_rgba(124,58,237,0.6)]"
                  : "border-white/15 bg-white/[0.06] text-white/80 hover:border-white/30 hover:bg-white/[0.12] hover:text-white"
              )}
            >
              {preset.label}
            </motion.button>
          );
        })}
      </div>

      {/* Glowing Prompt Textarea */}
      <div className="relative space-y-3.5">
        <div className="rounded-2xl border border-[#A78BFA]/30 bg-[#0B0D14]/80 p-1 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] focus-within:border-[#A78BFA] focus-within:ring-2 focus-within:ring-[#7C3AED]/30 transition">
          <textarea
            value={promptText}
            onChange={(e) => onPromptChange(e.target.value)}
            rows={2}
            placeholder="e.g., 8 friends, ₹400/head max, 3 veg + 5 non-veg, birthday treat tonight 8 PM"
            className="w-full resize-none rounded-xl bg-transparent p-3 text-sm font-medium text-white placeholder:text-white/40 focus:outline-none"
          />
        </div>

        {/* Instant Parsed Preview Chips + Submit */}
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#A78BFA]/30 bg-[#5B3DF5]/25 px-3 py-1 text-xs font-bold text-[#EDE9FE]">
              <Users className="h-3 w-3 text-[#C4B5FD]" />
              {parsed.partySize} Friends
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#34D399]/30 bg-[#00A86B]/20 px-3 py-1 text-xs font-bold text-[#6EE7B7]">
              <Wallet className="h-3 w-3" />
              Max {formatINR(parsed.budgetPerHeadINR)}/head
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.08] px-3 py-1 text-xs font-bold text-white/90">
              {parsed.vegCount} Veg • {parsed.nonVegCount} Non-Veg
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FF7A1A]/35 bg-[#FF5200]/20 px-3 py-1 text-xs font-bold text-[#FED7AA]">
              <UtensilsCrossed className="h-3 w-3" />
              {parsed.occasion}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.06] px-3 py-1 text-xs font-semibold text-white/75">
              <CalendarClock className="h-3 w-3" />
              {parsed.timePreference}
            </span>
          </div>

          <Button
            type="button"
            variant="dineout"
            size="md"
            isLoading={isSearching}
            onClick={onSubmitSearch}
            className="shrink-0 shadow-[0_10px_28px_-6px_rgba(91,61,245,0.65)]"
          >
            <Sparkles className="h-4 w-4" />
            Find Squad Venues via Swiggy Dineout MCP
          </Button>
        </div>
      </div>
    </section>
  );
}
