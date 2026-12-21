"use client";

import React, { useMemo, useState } from "react";
import { Cpu, Plus, RefreshCw, Sparkles } from "lucide-react";
import type { HostelBlock } from "@/types/campus";
import { useCampus } from "@/context/CampusContext";
import { useSwiggyMcp } from "@/context/McpTraceContext";
import { usePoolStore } from "@/context/PoolContext";
import { SwiggyPinMark } from "@/components/brand/SwiggyLogo";
import { StaggerGrid, StaggerItem } from "@/components/motion/MotionPrimitives";
import { Button } from "@/components/ui/Button";
import { ProtectedRouteGate } from "@/components/auth/ProtectedRouteGate";
import { CreatePoolModal } from "@/components/pool/CreatePoolModal";
import { PoolDropCard } from "@/components/pool/PoolDropCard";
import {
  PoolFilterBar,
  type PoolStatusFilter,
} from "@/components/pool/PoolFilterBar";

export default function PoolDropPage() {
  const { selectedCampus } = useCampus();
  const { invokeTool } = useSwiggyMcp();
  const { pools } = usePoolStore();

  const [selectedGateFilter, setSelectedGateFilter] = useState<string>("all");
  const [selectedBlockFilter, setSelectedBlockFilter] = useState<
    "all" | HostelBlock
  >("all");
  const [selectedVibeFilter, setSelectedVibeFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<PoolStatusFilter>("all");
  const [isCreateOpen, setCreateOpen] = useState(false);
  const [isSyncingNearby, setIsSyncingNearby] = useState(false);
  const [syncMessage, setSyncMessage] = useState<string | null>(null);

  const filteredPools = useMemo(() => {
    return pools.filter((pool) => {
      if (
        selectedGateFilter !== "all" &&
        pool.gateId !== selectedGateFilter
      ) {
        return false;
      }
      if (selectedBlockFilter !== "all") {
        const blockToken = `block ${selectedBlockFilter.toLowerCase()}`;
        const matchesGate = pool.gateName.toLowerCase().includes(blockToken);
        const matchesParticipant = pool.participants.some((p) =>
          p.hostelBlock.toLowerCase().includes(blockToken)
        );
        if (!matchesGate && !matchesParticipant) {
          return false;
        }
      }
      if (
        selectedVibeFilter !== "all" &&
        pool.vibeTag !== selectedVibeFilter
      ) {
        return false;
      }
      if (statusFilter === "open" && pool.status === "dispatched") {
        return false;
      }
      if (statusFilter === "dispatched" && pool.status !== "dispatched") {
        return false;
      }
      return true;
    });
  }, [
    pools,
    selectedGateFilter,
    selectedBlockFilter,
    selectedVibeFilter,
    statusFilter,
  ]);

  const handleSyncNearbyViaMcp = async () => {
    setIsSyncingNearby(true);
    setSyncMessage(null);
    try {
      const addrRes = await invokeTool("food", "get_addresses", {
        campusId: selectedCampus.id,
      });
      const restRes = await invokeTool("food", "search_restaurants", {
        campusId: selectedCampus.id,
        openOnly: true,
      });

      const gateCount = Array.isArray(addrRes.data?.addresses)
        ? addrRes.data.addresses.length
        : selectedCampus.gates.length;
      const restCount = Array.isArray(restRes.data?.restaurants)
        ? restRes.data.restaurants.length
        : 0;

      setSyncMessage(
        `Synced ${gateCount} verified gates & ${restCount} OPEN kitchens for ${selectedCampus.shortName} via Swiggy Food MCP.`
      );
    } finally {
      setIsSyncingNearby(false);
    }
  };

  return (
    <ProtectedRouteGate>
    <div className="min-h-screen bg-[#FFF7F2]">
      {/* Seamless full-bleed #FF5200 Swiggy Orange Hub Hero Banner */}
      <section className="swiggy-hero-canvas relative overflow-hidden pt-6 pb-8 md:pt-8 md:pb-10 text-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 -right-16 h-64 w-64 rounded-full bg-white/15 blur-3xl"
        />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-2.5">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/15 px-3 py-1 text-xs font-bold text-white backdrop-blur-md">
              <SwiggyPinMark size={18} tone="white" />
              <span>Swiggy Hostel Pool-Drop Engine</span>
            </div>
            <h1 className="font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
              Live Hostel Gate Drop Windows
            </h1>
            <p className="max-w-2xl text-sm text-white/90">
              Join an active hostel batch to unlock ₹0 delivery + bulk Swiggy
              coupons, or launch a new gate drop powered by{" "}
              <code className="rounded bg-black/15 px-1.5 py-0.5 text-white">
                mcp.swiggy.com/food
              </code>
              .
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <Button
              type="button"
              variant="glass"
              size="md"
              className="border-white/30 bg-white/15 text-white hover:bg-white/25"
              isLoading={isSyncingNearby}
              onClick={() => void handleSyncNearbyViaMcp()}
            >
              <RefreshCw className="h-4 w-4 text-white" />
              Sync Nearby via MCP
            </Button>
            <Button
              type="button"
              variant="secondary"
              size="md"
              className="bg-white text-[#FF5200] hover:bg-[#FFF5EF] border-transparent font-extrabold shadow-md"
              onClick={() => setCreateOpen(true)}
            >
              <Plus className="h-4 w-4" />
              Create New Pool-Drop
            </Button>
          </div>
        </div>
      </section>

      <div className="relative z-10 mx-auto max-w-7xl space-y-6 px-4 pt-6 md:pt-8 pb-12 sm:px-6 lg:px-8">
      {syncMessage && (
        <div className="flex items-center gap-2 rounded-2xl border border-[#00A86B]/35 bg-[#E5F8F0] px-4 py-2.5 text-xs font-semibold text-[#008756]">
          <Cpu className="h-4 w-4 shrink-0" />
          <span>{syncMessage}</span>
        </div>
      )}

      {/* Filter Bar + Stats Strip */}
      <PoolFilterBar
        pools={pools}
        selectedGateFilter={selectedGateFilter}
        onGateFilterChange={setSelectedGateFilter}
        selectedBlockFilter={selectedBlockFilter}
        onBlockFilterChange={setSelectedBlockFilter}
        selectedVibeFilter={selectedVibeFilter}
        onVibeFilterChange={setSelectedVibeFilter}
        statusFilter={statusFilter}
        onStatusFilterChange={setStatusFilter}
      />

      {/* Active Pool Grid */}
      {filteredPools.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-[#0F1117]/15 bg-white p-10 text-center space-y-3">
          <Sparkles className="mx-auto h-7 w-7 text-[#FF5200]" />
          <h2 className="font-display text-lg font-bold text-[#0F1117]">
            No pools match these filters yet
          </h2>
          <p className="text-xs text-[#535665]">
            Reset filters or launch a fresh Hostel Pool-Drop for{" "}
            {selectedCampus.shortName} right now.
          </p>
          <div className="flex justify-center gap-2 pt-1">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                setSelectedGateFilter("all");
                setSelectedBlockFilter("all");
                setSelectedVibeFilter("all");
                setStatusFilter("all");
              }}
            >
              Reset Filters
            </Button>
            <Button
              type="button"
              variant="primary"
              size="sm"
              onClick={() => setCreateOpen(true)}
            >
              Create Pool-Drop
            </Button>
          </div>
        </div>
      ) : (
        <StaggerGrid className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filteredPools.map((pool) => (
            <StaggerItem key={pool.id} className="h-full">
              <PoolDropCard pool={pool} />
            </StaggerItem>
          ))}
        </StaggerGrid>
      )}

      <CreatePoolModal
        isOpen={isCreateOpen}
        onClose={() => setCreateOpen(false)}
      />
      </div>
    </div>
    </ProtectedRouteGate>
  );
}
