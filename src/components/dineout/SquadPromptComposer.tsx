"use client";

import React from "react";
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
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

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
    <Card className="overflow-hidden border-[#6C47FF]/25 bg-gradient-to-br from-white via-white to-[#F1EDFF]/80 p-5 sm:p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#6C47FF] text-white shadow-[0_6px_16px_-4px_rgba(108,71,255,0.45)]">
            <Sparkles className="h-4 w-4" />
          </div>
          <div>
            <h2 className="font-display text-lg font-extrabold text-[#1B1E24]">
              AI Natural-Language Outing Planner
            </h2>
            <p className="text-xs text-[#535665]">
              Type your squad plan once — we parse headcount, ₹/head cap, and
              veg/non-veg harmony.
            </p>
          </div>
        </div>
        <Badge variant="dineout">Swiggy Dineout MCP</Badge>
      </div>

      {/* 1-Click Campus Presets */}
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="text-[11px] font-bold uppercase tracking-wider text-[#535665] mr-1">
          Presets:
        </span>
        {CAMPUS_OUTING_PRESETS.map((preset) => {
          const active = promptText.trim() === preset.prompt.trim();
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => onPromptChange(preset.prompt)}
              className={cn(
                "rounded-full border px-3 py-1 text-xs font-semibold transition cursor-pointer",
                active
                  ? "border-[#6C47FF] bg-[#6C47FF] text-white"
                  : "border-[#ECE7E2] bg-white text-[#535665] hover:border-[#6C47FF]/50 hover:text-[#1B1E24]"
              )}
            >
              {preset.label}
            </button>
          );
        })}
      </div>

      {/* Prompt Textarea */}
      <div className="space-y-3">
        <textarea
          value={promptText}
          onChange={(e) => onPromptChange(e.target.value)}
          rows={2}
          placeholder="e.g., 8 friends, ₹400/head max, 3 veg + 5 non-veg, birthday treat tonight 8 PM"
          className="w-full rounded-2xl border border-[#6C47FF]/25 bg-white p-3.5 text-sm font-medium text-[#1B1E24] shadow-xs focus:border-[#6C47FF] focus:outline-none"
        />

        {/* Instant Parsed Preview Chips + Submit */}
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="dineout">
              <Users className="h-3 w-3" />
              {parsed.partySize} Friends
            </Badge>
            <Badge variant="savings">
              <Wallet className="h-3 w-3" />
              Max {formatINR(parsed.budgetPerHeadINR)}/head
            </Badge>
            <Badge variant="veg">
              {parsed.vegCount} Veg • {parsed.nonVegCount} Non-Veg
            </Badge>
            <Badge variant="orange">
              <UtensilsCrossed className="h-3 w-3" />
              {parsed.occasion}
            </Badge>
            <Badge variant="neutral">
              <CalendarClock className="h-3 w-3" />
              {parsed.timePreference}
            </Badge>
          </div>

          <Button
            type="button"
            variant="dineout"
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
    </Card>
  );
}
