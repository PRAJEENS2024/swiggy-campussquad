"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  PackageCheck,
  Receipt,
  ShoppingBag,
  Sparkles,
  Utensils,
} from "lucide-react";
import { usePoolStore } from "@/context/PoolContext";
import { computePoolBillSplit } from "@/lib/pool/bill-splitter";
import { cn, formatINR } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ProtectedRouteGate } from "@/components/auth/ProtectedRouteGate";
import { AiCouponOptimizerCard } from "@/components/pool/AiCouponOptimizerCard";
import { GateBatchingImpactStrip } from "@/components/pool/GateBatchingImpactStrip";
import { LiveGateDropTracker } from "@/components/pool/LiveGateDropTracker";
import { MobilePoolSummaryBar } from "@/components/pool/MobilePoolSummaryBar";
import { MovProgressMeter } from "@/components/pool/MovProgressMeter";
import { PoolCheckoutDrawer } from "@/components/pool/PoolCheckoutDrawer";
import { PoolRoomHeader } from "@/components/pool/PoolRoomHeader";
import { RestaurantMenuBrowser } from "@/components/pool/RestaurantMenuBrowser";
import { SharedPoolCartList } from "@/components/pool/SharedPoolCartList";
import { SoloVsPoolSavingsBanner } from "@/components/pool/SoloVsPoolSavingsBanner";
import { TransparentBillSplitTable } from "@/components/pool/TransparentBillSplitTable";

type MobileRoomTab = "menu" | "crate" | "split";

export default function PoolRoomPage() {
  const params = useParams<{ id: string }>();
  const poolId = params?.id ?? "";

  const { getPool, fetchPoolById, paidStudentIdsByPool } = usePoolStore();
  const [isCheckoutOpen, setCheckoutOpen] = useState(false);
  const [mobileTab, setMobileTab] = useState<MobileRoomTab>("menu");
  const [hasCheckedServer, setHasCheckedServer] = useState(false);

  const pool = getPool(poolId);

  useEffect(() => {
    if (!poolId) return;
    let active = true;
    void fetchPoolById(poolId).finally(() => {
      if (active) setHasCheckedServer(true);
    });
    return () => {
      active = false;
    };
  }, [fetchPoolById, poolId]);

  if (!pool) {
    return (
      <ProtectedRouteGate>
      <div className="mx-auto max-w-3xl px-4 py-12 text-center space-y-4">
        <PackageCheck className="mx-auto h-10 w-10 text-[#FF5200]" />
        <h1 className="font-display text-2xl font-extrabold text-[#02060C]">
          {hasCheckedServer
            ? "Hostel Pool-Drop Not Found"
            : "Loading Hostel Pool-Drop..."}
        </h1>
        <p className="text-sm text-[#535665]">
          {hasCheckedServer
            ? "This drop window may have expired or been reset in sandbox mode."
            : "Syncing live squad crate and MOV tiers..."}
        </p>
        <Link href="/pool">
          <Button variant="primary" size="md">
            <ArrowLeft className="h-4 w-4" />
            Browse Active Pool-Drops
          </Button>
        </Link>
      </div>
      </ProtectedRouteGate>
    );
  }

  const split = computePoolBillSplit(
    pool,
    paidStudentIdsByPool[pool.id] ?? []
  );

  return (
    <ProtectedRouteGate>
    <div className="relative z-10 mx-auto max-w-7xl space-y-6 px-4 pt-6 md:pt-8 pb-36 sm:px-6 lg:px-8 lg:pb-12">
      {/* Room Header */}
      <PoolRoomHeader pool={pool} />

      {/* Live Gate Drop Tracker (once checked out) */}
      {pool.checkoutState?.isCheckedOut && (
        <LiveGateDropTracker pool={pool} />
      )}

      {/* Multi-Tier MOV Progress Meter */}
      <Card className="p-5">
        <MovProgressMeter currentBatchValueINR={pool.currentBatchValueINR} />
      </Card>

      {/* Solo vs Pool Savings Banner */}
      <SoloVsPoolSavingsBanner pool={pool} />

      {/* Mobile Tab Switcher */}
      <div className="grid grid-cols-3 gap-1.5 rounded-2xl border border-[#ECE7E2] bg-white p-1.5 lg:hidden">
        {(
          [
            { key: "menu", label: "Menu", icon: Utensils },
            {
              key: "crate",
              label: `Squad (${pool.participants.length})`,
              icon: ShoppingBag,
            },
            { key: "split", label: "Split & Pay", icon: Receipt },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const active = mobileTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setMobileTab(tab.key)}
              className={cn(
                "flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-bold transition cursor-pointer",
                active
                  ? "bg-[#FC8019] text-white"
                  : "text-[#535665] hover:text-[#1B1E24]"
              )}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Main 2-Column Desktop Workspace */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        {/* Left Column (Menu + Bill Split) */}
        <div className="space-y-6 lg:col-span-7">
          <div className={cn(mobileTab === "menu" ? "block" : "hidden lg:block")}>
            <RestaurantMenuBrowser pool={pool} />
          </div>

          <div
            id="bill-split-section"
            className={cn(
              mobileTab === "split" ? "block space-y-6" : "hidden lg:block lg:space-y-6"
            )}
          >
            <TransparentBillSplitTable pool={pool} />
            <GateBatchingImpactStrip pool={pool} />
          </div>
        </div>

        {/* Right Column (Shared Squad Crate + AI Coupon Optimizer + Checkout CTA) */}
        <div
          className={cn(
            "space-y-6 lg:col-span-5",
            mobileTab === "crate" || mobileTab === "split"
              ? "block"
              : "hidden lg:block"
          )}
        >
          <SharedPoolCartList pool={pool} />
          <AiCouponOptimizerCard pool={pool} />

          {/* Desktop / Split Consolidated Checkout CTA */}
          {!pool.checkoutState?.isCheckedOut && (
            <Card className="border-[#FC8019]/35 bg-white p-5 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[#535665]">
                    Ready to Lock &amp; Dispatch?
                  </p>
                  <p className="font-display text-xl font-extrabold text-[#1B1E24]">
                    {formatINR(split.totalPoolPayableINR)}{" "}
                    <span className="text-xs font-bold text-[#1BA672]">
                      (Saved {formatINR(split.totalSquadSavingsINR)})
                    </span>
                  </p>
                </div>
              </div>
              <Button
                type="button"
                variant="primary"
                size="lg"
                className="w-full"
                disabled={split.totalPoolFoodINR <= 0}
                onClick={() => setCheckoutOpen(true)}
              >
                <Sparkles className="h-4 w-4" />
                Lock Pool &amp; Checkout via Swiggy MCP
              </Button>
            </Card>
          )}
        </div>
      </div>

      {/* Sticky Mobile Summary Bar */}
      <MobilePoolSummaryBar
        pool={pool}
        onCheckoutClick={() => setCheckoutOpen(true)}
      />

      {/* Consolidated Gate Checkout Drawer */}
      <PoolCheckoutDrawer
        pool={pool}
        isOpen={isCheckoutOpen}
        onClose={() => setCheckoutOpen(false)}
      />
    </div>
    </ProtectedRouteGate>
  );
}
