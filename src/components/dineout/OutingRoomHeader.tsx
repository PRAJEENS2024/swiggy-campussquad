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
    <Card className="swiggy-page-banner border-0 p-5 sm:p-6 space-y-4 text-white shadow-xl">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link
          href="/dineout"
          className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-bold text-white hover:bg-white/25 transition"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          All Squad Outings
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/15 px-3 py-1 text-[11px] font-semibold text-white hover:bg-white/25 cursor-pointer"
          >
            <Terminal className="h-3 w-3 text-white" />
            <span>
              Dineout MCP:{" "}
              {mode === "live" && authStatus.connected ? "LIVE" : "SANDBOX"}
            </span>
          </button>

          <Badge className="border-white/30 bg-white/20 text-white">
            <CalendarClock className="h-3 w-3 text-white" />
            {outing.timePreference}
          </Badge>
        </div>
      </div>

      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <Badge className="border-white/30 bg-white/20 text-white">
              {outing.occasion}
            </Badge>
            <Badge className="border-white/30 bg-white/15 text-white">
              <Users className="h-3 w-3" />
              {outing.partySize} Friends
            </Badge>
            <Badge variant="veg">
              {outing.vegCount} Veg • {outing.nonVegCount} Non-Veg
            </Badge>
            <Badge variant="savings">
              Cap {formatINR(outing.budgetPerHeadINR)}/head
            </Badge>
          </div>

          <h1 className="font-display text-2xl font-extrabold text-white sm:text-3xl">
            {outing.title}
          </h1>
          <p className="text-xs text-white/90 italic">
            &ldquo;{outing.rawPrompt}&rdquo;
          </p>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center shrink-0">
          <div className="flex items-center gap-2 rounded-xl border border-white/25 bg-white/15 px-3 py-2 text-xs font-semibold text-white">
            <MapPin className="h-4 w-4 shrink-0 text-white" />
            <span>{outing.gateName}</span>
          </div>

          <Button
            type="button"
            variant={copiedPoll ? "savings" : "secondary"}
            size="md"
            className={
              copiedPoll
                ? undefined
                : "bg-white text-[#FF5200] hover:bg-[#FFF5EF] border-transparent font-extrabold shadow-md"
            }
            onClick={() => void handleCopyPoll()}
          >
            {copiedPoll ? (
              <>
                <Check className="h-4 w-4" />
                WhatsApp Poll Copied!
              </>
            ) : (
              <>
                <Share2 className="h-4 w-4" />
                Copy WhatsApp Poll
              </>
            )}
          </Button>
        </div>
      </div>
    </Card>
  );
}
