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
import { SwiggyPinMark } from "@/components/brand/SwiggyLogo";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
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
      window.open(share.whatsappShareUrl, "_blank", "noopener,noreferrer");
    }
  };

  return (
    <section className="swiggy-page-banner relative overflow-hidden rounded-3xl p-5 text-white shadow-xl sm:p-6 space-y-4">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-16 -top-16 h-60 w-60 rounded-full bg-white/15 blur-3xl"
      />

      <div className="relative flex flex-wrap items-center justify-between gap-2">
        <Link
          href="/pool"
          className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-bold text-white hover:bg-white/25 transition"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          All Hostel Pool-Drops
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/15 px-3 py-1 text-[11px] font-semibold text-white hover:bg-white/25 cursor-pointer"
          >
            <Terminal className="h-3 w-3 text-white" />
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

      <div className="relative flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-start gap-3.5">
          <div className="hidden sm:flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/15 ring-1 ring-white/30">
            <SwiggyPinMark size={30} tone="white" />
          </div>
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <Badge className="border-white/30 bg-white/20 text-white">
                {pool.vibeTag ?? "Hostel Drop"}
              </Badge>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#00A86B] px-2.5 py-0.5 text-xs font-bold text-white">
                <Star className="h-3 w-3 fill-white text-white" />
                {pool.restaurantRating}
              </span>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-white/90">
                <Users className="h-3.5 w-3.5 text-white" />
                {pool.participants.length} hostellers joined
              </span>
            </div>

            <h1 className="font-display text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
              {pool.title}
            </h1>
            <p className="text-sm font-bold text-white">
              {pool.restaurantName}{" "}
              <span className="font-normal text-white/85">• {pool.subtitle}</span>
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center shrink-0">
          <div className="flex items-center gap-2 rounded-xl border border-white/25 bg-white/15 px-3 py-2 text-xs font-semibold text-white backdrop-blur-sm">
            <MapPin className="h-4 w-4 shrink-0 text-white" />
            <span>{pool.gateName}</span>
          </div>

          <Button
            type="button"
            variant={copiedInvite ? "savings" : "secondary"}
            size="md"
            className={
              copiedInvite
                ? undefined
                : "bg-white text-[#FF5200] hover:bg-[#FFF5EF] border-transparent font-extrabold shadow-md"
            }
            onClick={() => void handleCopyInvite()}
          >
            {copiedInvite ? (
              <>
                <Check className="h-4 w-4" />
                WhatsApp Invite Copied!
              </>
            ) : (
              <>
                <Share2 className="h-4 w-4" />
                Copy WhatsApp Invite
              </>
            )}
          </Button>
        </div>
      </div>
    </section>
  );
}
