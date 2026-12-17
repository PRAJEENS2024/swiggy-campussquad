"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CalendarClock,
  Check,
  MapPin,
  Share2,
  Terminal,
  Users,
} from "lucide-react";
import { useSwiggyMcp } from "@/context/McpTraceContext";
import { buildSquadPollShareText } from "@/lib/dineout/share-outing";
import { formatINR } from "@/lib/utils";
import type { SquadOutingSession } from "@/types/dineout";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

interface OutingRoomHeaderProps {
  outing: SquadOutingSession;
}

export function OutingRoomHeader({ outing }: OutingRoomHeaderProps) {
  const { mode, authStatus, setDrawerOpen } = useSwiggyMcp();
  const [copiedPoll, setCopiedPoll] = useState(false);

  const handleCopyPoll = async () => {
    const share = buildSquadPollShareText(outing);
    try {
      await navigator.clipboard.writeText(share.text);
      setCopiedPoll(true);
      window.setTimeout(() => setCopiedPoll(false), 2200);
    } catch {
      window.open(share.whatsappUrl, "_blank", "noopener,noreferrer");
    }
  };

  return (
    <Card className="border-[#6C47FF]/25 bg-gradient-to-br from-white via-white to-[#F1EDFF]/65 p-5 sm:p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link
          href="/dineout"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#535665] hover:text-[#6C47FF] transition"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          All Squad Outings
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#ECE7E2] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#1B1E24] hover:border-[#6C47FF]/50 cursor-pointer"
          >
            <Terminal className="h-3 w-3 text-[#6C47FF]" />
            <span>
              Dineout MCP:{" "}
              {mode === "live" && authStatus.connected ? "LIVE" : "SANDBOX"}
            </span>
          </button>

          <Badge variant="neutral">
            <CalendarClock className="h-3 w-3 text-[#6C47FF]" />
            {outing.timePreference}
          </Badge>
        </div>
      </div>

      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="dineout">{outing.occasion}</Badge>
            <Badge variant="neutral">
              <Users className="h-3 w-3 text-[#6C47FF]" />
              {outing.partySize} Friends
            </Badge>
            <Badge variant="veg">
              {outing.vegCount} Veg • {outing.nonVegCount} Non-Veg
            </Badge>
            <Badge variant="savings">
              Cap {formatINR(outing.budgetPerHeadINR)}/head
            </Badge>
          </div>

          <h1 className="font-display text-2xl font-extrabold text-[#1B1E24] sm:text-3xl">
            {outing.title}
          </h1>
          <p className="text-xs text-[#535665] italic">
            &ldquo;{outing.rawPrompt}&rdquo;
          </p>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center shrink-0">
          <div className="flex items-center gap-2 rounded-xl border border-[#ECE7E2] bg-white px-3 py-2 text-xs font-semibold text-[#1B1E24]">
            <MapPin className="h-4 w-4 shrink-0 text-[#6C47FF]" />
            <span>{outing.gateName}</span>
          </div>

          <Button
            type="button"
            variant={copiedPoll ? "savings" : "outline"}
            size="md"
            onClick={() => void handleCopyPoll()}
          >
            {copiedPoll ? (
              <>
                <Check className="h-4 w-4" />
                WhatsApp Poll Copied!
              </>
            ) : (
              <>
                <Share2 className="h-4 w-4 text-[#6C47FF]" />
                Copy WhatsApp Poll
              </>
            )}
          </Button>
        </div>
      </div>
    </Card>
  );
}
