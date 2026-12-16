"use client";

import React, { useMemo, useState } from "react";
import {
  Cpu,
  PackageCheck,
  Plus,
  RefreshCw,
  Sparkles,
} from "lucide-react";
import { useCampus } from "@/context/CampusContext";
import { useSwiggyMcp } from "@/context/McpTraceContext";
import { usePoolStore } from "@/context/PoolContext";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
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
  }, [pools, selectedGateFilter, selectedVibeFilter, statusFilter]);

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
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Badge variant="orange">
            <PackageCheck className="h-3 w-3" />
            Hostel Pool-Drop Engine
          </Badge>
          <h1 className="mt-2 font-display text-3xl font-extrabold text-[#1B1E24]">
            Live Hostel Gate Drop Windows
          </h1>
          <p className="mt-1 text-sm text-[#535665]">
            Join an active hostel batch to unlock ₹0 delivery + bulk Swiggy
            coupons, or launch a new gate drop.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            type="button"
            variant="outline"
            size="md"
            isLoading={isSyncingNearby}
            onClick={() => void handleSyncNearbyViaMcp()}
          >
            <RefreshCw className="h-4 w-4 text-[#FC8019]" />
            Sync Nearby via Swiggy MCP
          </Button>
          <Button
            type="button"
            variant="primary"
            size="md"
            onClick={() => setCreateOpen(true)}
          >
            <Plus className="h-4 w-4" />
            Create New Pool-Drop
          </Button>
        </div>
      </div>

      {syncMessage && (
        <div className="flex items-center gap-2 rounded-2xl border border-[#1BA672]/35 bg-[#E8F8F1] px-4 py-2.5 text-xs font-semibold text-[#147A53]">
          <Cpu className="h-4 w-4 shrink-0" />
          <span>{syncMessage}</span>
        </div>
      )}

      {/* Filter Bar + Stats Strip */}
      <PoolFilterBar
        pools={pools}
        selectedGateFilter={selectedGateFilter}
        onGateFilterChange={setSelectedGateFilter}
        selectedVibeFilter={selectedVibeFilter}
        onVibeFilterChange={setSelectedVibeFilter}
        statusFilter={statusFilter}
        onStatusFilterChange={setStatusFilter}
      />

      {/* Active Pool Grid */}
      {filteredPools.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-[#ECE7E2] bg-white p-10 text-center space-y-3">
          <Sparkles className="mx-auto h-7 w-7 text-[#FC8019]" />
          <h2 className="font-display text-lg font-bold text-[#1B1E24]">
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
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filteredPools.map((pool) => (
            <PoolDropCard key={pool.id} pool={pool} />
          ))}
        </div>
      )}

      <CreatePoolModal
        isOpen={isCreateOpen}
        onClose={() => setCreateOpen(false)}
      />
    </div>
  );
}
