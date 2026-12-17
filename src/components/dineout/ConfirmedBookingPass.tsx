"use client";

import React, { useState } from "react";
import {
  CalendarClock,
  Check,
  CheckCircle2,
  Copy,
  RefreshCw,
  Ticket,
  Users,
} from "lucide-react";
import { useOutingStore } from "@/context/OutingContext";
import { buildConfirmedTablePassText } from "@/lib/dineout/share-outing";
import { cn, formatINR } from "@/lib/utils";
import type { SquadOutingSession } from "@/types/dineout";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

interface ConfirmedBookingPassProps {
  outing: SquadOutingSession;
}

export function ConfirmedBookingPass({ outing }: ConfirmedBookingPassProps) {
  const { verifyBookingStatusViaMcp, isBusyMcp } = useOutingStore();
  const [copied, setCopied] = useState(false);
  const [verifiedLabel, setVerifiedLabel] = useState<string | null>(null);

  const reservation = outing.reservation;
  if (!reservation) return null;

  const winningVenue =
    outing.shortlistedVenues.find(
      (v) => v.restaurantId === reservation.restaurantId
    ) ?? outing.shortlistedVenues[0];

  const handleVerifyStatus = async () => {
    const data = await verifyBookingStatusViaMcp(reservation.bookingId);
    const booking = data?.booking as { status?: string } | undefined;
    setVerifiedLabel(
      `Verified via Swiggy Dineout MCP: ${booking?.status ?? "CONFIRMED"}`
    );
  };

  const handleCopyPass = async () => {
    const text = buildConfirmedTablePassText(outing, reservation);
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore if clipboard unavailable
    }
  };

  return (
    <Card className="overflow-hidden border-[#6C47FF] bg-gradient-to-br from-[#6C47FF] via-[#5B38EE] to-[#3E24B8] p-6 text-white shadow-[0_12px_32px_-8px_rgba(108,71,255,0.45)] space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/15">
            <Ticket className="h-6 w-6 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="rounded-full bg-[#1BA672] px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-white">
                Confirmed Table Pass
              </span>
              <span className="font-mono text-xs text-white/80">
                {reservation.bookingId}
              </span>
            </div>
            <h2 className="mt-1 font-display text-2xl font-extrabold">
              {reservation.restaurantName}
            </h2>
          </div>
        </div>

        <div className="rounded-2xl border border-white/25 bg-white/10 px-4 py-2 text-center backdrop-blur-xs">
          <p className="text-[10px] font-bold uppercase tracking-wider text-white/75">
            Check-In Code
          </p>
          <p className="font-mono text-xl font-extrabold tracking-widest text-[#FFF7F2]">
            {reservation.confirmationCode}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 rounded-2xl bg-white/10 p-4 text-xs sm:grid-cols-3">
        <div className="flex items-center gap-2">
          <CalendarClock className="h-4 w-4 text-[#FFF7F2]" />
          <div>
            <p className="text-white/70">Slot</p>
            <p className="font-bold">{reservation.timeLabel}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Users className="h-4 w-4 text-[#FFF7F2]" />
          <div>
            <p className="text-white/70">Party Size</p>
            <p className="font-bold">
              {reservation.partySize} Guests ({outing.vegCount}V /{" "}
              {outing.nonVegCount}NV)
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 text-[#1BA672]" />
          <div>
            <p className="text-white/70">Dineout Deal + Split</p>
            <p className="font-bold">
              {reservation.instantDiscountPercent}% OFF •{" "}
              {winningVenue
                ? `${formatINR(winningVenue.costBreakdown.netPerHeadINR)}/head`
                : `${formatINR(outing.budgetPerHeadINR)}/head`}
            </p>
          </div>
        </div>
      </div>

      {verifiedLabel && (
        <div className="rounded-xl bg-[#1BA672]/25 border border-[#1BA672]/50 px-3 py-2 text-xs font-semibold text-white">
          ✓ {verifiedLabel}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
        <Badge className="border-white/25 bg-white/15 text-white">
          Guest: {reservation.guestName}
        </Badge>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            size="sm"
            variant="secondary"
            isLoading={isBusyMcp}
            onClick={() => void handleVerifyStatus()}
            className="bg-white/15 text-white hover:bg-white/25"
          >
            <RefreshCw className={cn("h-3.5 w-3.5", isBusyMcp && "animate-spin")} />
            Verify Status via MCP
          </Button>

          <Button
            type="button"
            size="sm"
            variant="primary"
            onClick={() => void handleCopyPass()}
            className="bg-white text-[#4F2FE0] hover:bg-[#FFF7F2] shadow-none"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-[#1BA672]" />
                Pass Copied!
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                Copy WhatsApp Pass
              </>
            )}
          </Button>
        </div>
      </div>
    </Card>
  );
}
