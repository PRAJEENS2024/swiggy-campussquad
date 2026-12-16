"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Check,
  MapPin,
  Share2,
  Star,
  Terminal,
  Users,
} from "lucide-react";
import { useSwiggyMcp } from "@/context/McpTraceContext";
import { buildPoolShareInvite } from "@/lib/pool/share-invite";
import type { PoolDropWindow } from "@/types/pool";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { CountdownPill } from "./CountdownPill";

interface PoolRoomHeaderProps {
  pool: PoolDropWindow;
}

export function PoolRoomHeader({ pool }: PoolRoomHeaderProps) {
  const { mode, authStatus, setDrawerOpen } = useSwiggyMcp();
  const [copiedInvite, setCopiedInvite] = useState(false);

  const handleCopyInvite = async () => {
    const share = buildPoolShareInvite(pool);
    try {
      await navigator.clipboard.writeText(share.whatsappText);
      setCopiedInvite(true);
      window.setTimeout(() => setCopiedInvite(false), 2200);
    } catch {
      // Fallback open WhatsApp share link if clipboard blocked
      window.open(share.whatsappShareUrl, "_blank", "noopener,noreferrer");
    }
  };

  return (
    <Card warm className="p-5 sm:p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link
          href="/pool"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#535665] hover:text-[#FC8019] transition"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          All Hostel Pool-Drops
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#ECE7E2] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#1B1E24] hover:border-[#FC8019]/50 cursor-pointer"
          >
            <Terminal className="h-3 w-3 text-[#FC8019]" />
            <span>
              Food MCP:{" "}
              {mode === "live" && authStatus.connected ? "LIVE" : "SANDBOX"}
            </span>
          </button>
          <CountdownPill
            initialSeconds={pool.countdownSeconds}
            status={pool.status}
          />
        </div>
      </div>

      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="orange">{pool.vibeTag ?? "Hostel Drop"}</Badge>
            <span className="inline-flex items-center gap-1 rounded-full bg-[#E8F8F1] px-2.5 py-0.5 text-xs font-bold text-[#147A53]">
              <Star className="h-3 w-3 fill-[#1BA672] text-[#1BA672]" />
              {pool.restaurantRating}
            </span>
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#535665]">
              <Users className="h-3.5 w-3.5 text-[#FC8019]" />
              {pool.participants.length} hostellers joined
            </span>
          </div>

          <h1 className="font-display text-2xl font-extrabold text-[#1B1E24] sm:text-3xl">
            {pool.title}
          </h1>
          <p className="text-sm font-semibold text-[#535665]">
            {pool.restaurantName}{" "}
            <span className="font-normal">• {pool.subtitle}</span>
          </p>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center shrink-0">
          <div className="flex items-center gap-2 rounded-xl border border-[#ECE7E2] bg-white px-3 py-2 text-xs font-semibold text-[#1B1E24]">
            <MapPin className="h-4 w-4 shrink-0 text-[#FC8019]" />
            <span>{pool.gateName}</span>
          </div>

          <Button
            type="button"
            variant={copiedInvite ? "savings" : "outline"}
            size="md"
            onClick={() => void handleCopyInvite()}
          >
            {copiedInvite ? (
              <>
                <Check className="h-4 w-4" />
                WhatsApp Invite Copied!
              </>
            ) : (
              <>
                <Share2 className="h-4 w-4 text-[#FC8019]" />
                Copy WhatsApp Invite
              </>
            )}
          </Button>
        </div>
      </div>
    </Card>
  );
}
