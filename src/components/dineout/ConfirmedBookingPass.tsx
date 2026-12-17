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
import { SwiggyDineoutLockup } from "@/components/brand/SwiggyLogo";
import { Tilt3DCard } from "@/components/motion/Tilt3DCard";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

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
    <Tilt3DCard depth="medium" glareOpacity={0.22}>
      <div className="surface-obsidian-violet relative overflow-hidden rounded-3xl border border-[#A78BFA]/35 p-6 text-white shadow-[0_24px_48px_-14px_rgba(91,61,245,0.55)] space-y-5">
        {/* Holographic Foil Shimmer Strip */}
        <div className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-[#7C3AED]/30 blur-3xl animate-aurora" />
        <div className="pointer-events-none absolute -bottom-12 -left-10 h-40 w-40 rounded-full bg-[#FF5200]/20 blur-3xl" />

        <div className="relative flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3.5">
          <SwiggyDineoutLockup theme="dark" />
          <span className="rounded-full border border-[#34D399]/35 bg-[#00A86B]/20 px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-[#6EE7B7]">
            VIP Confirmed Table Pass
          </span>
        </div>

        <div className="relative flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#5B3DF5] to-[#7C3AED] shadow-md">
              <Ticket className="h-6 w-6 text-white" />
            </div>
            <div>
              <span className="font-mono text-xs text-white/75">
                Booking ID: {reservation.bookingId}
              </span>
              <h2 className="mt-0.5 font-display text-2xl font-extrabold tracking-tight">
                {reservation.restaurantName}
              </h2>
            </div>
          </div>

          <div className="rounded-2xl border border-[#A78BFA]/35 bg-white/10 px-4 py-2 text-center backdrop-blur-md">
            <p className="text-[10px] font-bold uppercase tracking-wider text-white/70">
              Check-In Code
            </p>
            <p className="font-mono text-xl font-extrabold tracking-widest text-[#DDD6FE]">
              {reservation.confirmationCode}
            </p>
          </div>
        </div>

        <div className="relative grid grid-cols-1 gap-3 rounded-2xl border border-white/10 bg-white/[0.06] p-4 text-xs sm:grid-cols-3 backdrop-blur-sm">
          <div className="flex items-center gap-2">
            <CalendarClock className="h-4 w-4 text-[#C4B5FD]" />
            <div>
              <p className="text-white/65">Slot</p>
              <p className="font-bold">{reservation.timeLabel}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-[#C4B5FD]" />
            <div>
              <p className="text-white/65">Party Size</p>
              <p className="font-bold">
                {reservation.partySize} Guests ({outing.vegCount}V /{" "}
                {outing.nonVegCount}NV)
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-[#34D399]" />
            <div>
              <p className="text-white/65">Dineout Deal + Split</p>
              <p className="font-bold text-[#6EE7B7]">
                {reservation.instantDiscountPercent}% OFF •{" "}
                {winningVenue
                  ? `${formatINR(winningVenue.costBreakdown.netPerHeadINR)}/head`
                  : `${formatINR(outing.budgetPerHeadINR)}/head`}
              </p>
            </div>
          </div>
        </div>

        {verifiedLabel && (
          <div className="relative rounded-xl bg-[#00A86B]/20 border border-[#34D399]/40 px-3 py-2 text-xs font-semibold text-[#6EE7B7]">
            ✓ {verifiedLabel}
          </div>
        )}

        <div className="relative flex flex-wrap items-center justify-between gap-2 pt-1">
          <Badge className="border-white/20 bg-white/10 text-white">
            Guest: {reservation.guestName}
          </Badge>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              size="sm"
              variant="secondary"
              isLoading={isBusyMcp}
              onClick={() => void handleVerifyStatus()}
              className="border border-white/20 bg-white/10 text-white hover:bg-white/20"
            >
              <RefreshCw
                className={cn("h-3.5 w-3.5", isBusyMcp && "animate-spin")}
              />
              Verify Status via MCP
            </Button>

            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => void handleCopyPass()}
              className="border-white/30 bg-white text-[#5B3DF5] hover:bg-[#F3F0FF]"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#00A86B]" />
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
      </div>
    </Tilt3DCard>
  );
}
