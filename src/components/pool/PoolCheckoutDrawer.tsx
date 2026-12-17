"use client";

import React, { useEffect, useState } from "react";
import {
  CheckCircle2,
  CreditCard,
  MapPin,
  ShieldCheck,
  Sparkles,
  Wallet,
} from "lucide-react";
import { useSwiggyMcp } from "@/context/McpTraceContext";
import { usePoolStore } from "@/context/PoolContext";
import { computePoolBillSplit } from "@/lib/pool/bill-splitter";
import { cn, formatINR } from "@/lib/utils";
import type { PoolDropWindow } from "@/types/pool";
import { SwiggyPinMark } from "@/components/brand/SwiggyLogo";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { SlideOver } from "@/components/ui/Drawer";

interface PaymentRail {
  id: string;
  label: string;
  description: string;
  instantCashbackINR: number;
}

const DEFAULT_RAILS: PaymentRail[] = [
  {
    id: "SQUAD_SPLIT_UPI",
    label: "Squad Split UPI (Auto-Itemized)",
    description: "Generates individual UPI payment links per hostel room.",
    instantCashbackINR: 20,
  },
  {
    id: "UPI_COLLECT",
    label: "Swiggy UPI (GPay / PhonePe / Paytm)",
    description: "Single tap UPI intent by Pool Captain.",
    instantCashbackINR: 15,
  },
  {
    id: "SWIGGY_MONEY",
    label: "Swiggy Money Wallet",
    description: "Instant wallet settlement with Student Rewards.",
    instantCashbackINR: 10,
  },
];

interface PoolCheckoutDrawerProps {
  pool: PoolDropWindow;
  isOpen: boolean;
  onClose: () => void;
}

export function PoolCheckoutDrawer({
  pool,
  isOpen,
  onClose,
}: PoolCheckoutDrawerProps) {
  const { invokeTool } = useSwiggyMcp();
  const { paidStudentIdsByPool, isSyncingMcp, checkoutPoolViaSwiggyMcp } =
    usePoolStore();

  const [paymentRails, setPaymentRails] =
    useState<PaymentRail[]>(DEFAULT_RAILS);
  const [selectedRailId, setSelectedRailId] =
    useState<string>("SQUAD_SPLIT_UPI");
  const [instructions, setInstructions] = useState(
    `Drop labeled Squad Crate at ${pool.gateName}`
  );
  const [loadingRails, setLoadingRails] = useState(false);

  const split = computePoolBillSplit(
    pool,
    paidStudentIdsByPool[pool.id] ?? []
  );

  useEffect(() => {
    if (!isOpen) return;
    let active = true;

    const loadPaymentOptions = async () => {
      setLoadingRails(true);
      try {
        const res = await invokeTool("food", "get_payment_options", {
          cartTotalINR: split.totalPoolPayableINR,
          splitMode: "squad_upi_split",
        });
        const methods = res.data?.methods as PaymentRail[] | undefined;
        if (active && Array.isArray(methods) && methods.length > 0) {
          setPaymentRails(methods);
        }
      } finally {
        if (active) setLoadingRails(false);
      }
    };

    void loadPaymentOptions();
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  const handleConfirmOrder = async () => {
    const result = await checkoutPoolViaSwiggyMcp(
      pool.id,
      selectedRailId,
      instructions
    );
    if (result) {
      onClose();
    }
  };

  return (
    <SlideOver
      isOpen={isOpen}
      onClose={onClose}
      title="Consolidated Gate Checkout"
      subtitle="Executes Swiggy Food MCP get_payment_options → place_food_order → track_food_order"
    >
      <div className="space-y-5">
        {/* Obsidian Swiggy Summary Card */}
        <div className="surface-obsidian relative overflow-hidden rounded-2xl border border-white/10 p-4 text-white space-y-2.5 shadow-lg">
          <div className="pointer-events-none absolute -right-8 -top-8 h-24 w-24 rounded-full bg-[#FF5200]/25 blur-2xl" />
          <div className="relative flex items-center justify-between">
            <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-white/75">
              <SwiggyPinMark size={20} />
              Squad Crate Summary
            </span>
            <Badge variant="savings">
              Saving {formatINR(split.totalSquadSavingsINR)}
            </Badge>
          </div>
          <p className="relative font-display text-base font-extrabold text-white">
            {pool.restaurantName}
          </p>
          <div className="relative flex items-center gap-1.5 text-xs text-white/75">
            <MapPin className="h-3.5 w-3.5 text-[#FF7A1A]" />
            <span>{pool.gateName}</span>
          </div>

          <div className="relative space-y-1 border-t border-white/10 pt-2.5 text-xs">
            <div className="flex justify-between">
              <span className="text-white/70">Squad Food Subtotal</span>
              <span className="font-semibold text-white">
                {formatINR(split.totalPoolFoodINR)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-white/70">GST + Shared Platform Fee</span>
              <span className="font-semibold text-white">
                {formatINR(
                  split.totalPoolGstINR +
                    split.totalPoolPlatformFeeINR +
                    split.totalPoolDeliveryINR
                )}
              </span>
            </div>
            <div className="flex justify-between text-[#34D399]">
              <span>Coupon ({pool.couponCode})</span>
              <span className="font-bold">
                -{formatINR(split.totalCouponDiscountINR)}
              </span>
            </div>
            <div className="flex justify-between border-t border-white/10 pt-2 text-sm font-extrabold text-white">
              <span>Consolidated Payable</span>
              <span className="text-[#FF7A1A]">
                {formatINR(split.totalPoolPayableINR)}
              </span>
            </div>
          </div>
        </div>

        {/* Payment Methods from MCP */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#4B5563]">
              <Wallet className="h-3.5 w-3.5 text-[#FF5200]" />
              Select Payment Rail
            </span>
            {loadingRails && (
              <span className="text-[11px] font-semibold text-[#FF5200]">
                Syncing MCP rails...
              </span>
            )}
          </div>

          <div className="space-y-2">
            {paymentRails.map((rail) => {
              const selected = rail.id === selectedRailId;
              return (
                <button
                  key={rail.id}
                  type="button"
                  onClick={() => setSelectedRailId(rail.id)}
                  className={cn(
                    "flex w-full items-start justify-between gap-3 rounded-2xl border p-3.5 text-left transition cursor-pointer",
                    selected
                      ? "border-[#FF5200] bg-[#FFF5EF] shadow-xs"
                      : "border-[#E5E7EB] bg-white hover:border-[#FF5200]/40"
                  )}
                >
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-1.5">
                      <CreditCard className="h-3.5 w-3.5 text-[#FF5200]" />
                      <span className="text-xs font-bold text-[#0F1117]">
                        {rail.label}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#4B5563]">
                      {rail.description}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {rail.instantCashbackINR > 0 && (
                      <Badge variant="savings" className="text-[10px]">
                        +₹{rail.instantCashbackINR} cashback
                      </Badge>
                    )}
                    {selected && (
                      <CheckCircle2 className="h-4 w-4 text-[#FF5200]" />
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Delivery Instructions */}
        <div>
          <label className="mb-1.5 block text-xs font-bold text-[#0F1117]">
            Hostel Gate Drop Instructions
          </label>
          <input
            type="text"
            value={instructions}
            onChange={(e) => setInstructions(e.target.value)}
            className="w-full rounded-xl border border-[#E5E7EB] bg-white px-3 py-2 text-xs font-medium text-[#0F1117] focus:border-[#FF5200] focus:outline-none"
          />
        </div>

        <div className="rounded-xl border border-[#00A86B]/25 bg-[#ECFDF5]/70 p-3 flex items-start gap-2 text-[11px] text-[#047857]">
          <ShieldCheck className="h-4 w-4 shrink-0 mt-0.5" />
          <span>
            Confirming invokes Swiggy Food MCP <code>place_food_order</code> +{" "}
            <code>track_food_order</code> and generates a Gate Pickup OTP for
            your hostel squad.
          </span>
        </div>

        <Button
          type="button"
          variant="primary"
          size="lg"
          className="w-full"
          isLoading={isSyncingMcp}
          onClick={() => void handleConfirmOrder()}
        >
          <Sparkles className="h-4 w-4" />
          Place Batched Pool Order ({formatINR(split.totalPoolPayableINR)})
        </Button>
      </div>
    </SlideOver>
  );
}
