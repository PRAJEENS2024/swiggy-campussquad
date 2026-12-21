"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Building2,
  CheckCircle2,
  ChevronDown,
  Clock,
  MapPin,
  Search,
  Sparkles,
  Star,
} from "lucide-react";
import {
  HOSTEL_BLOCKS,
  formatHostelDropPoint,
  type HostelBlock,
  type HostelType,
} from "@/types/campus";
import {
  SECE_BOYS_HOSTEL_ID,
  SECE_CAMPUS,
  SECE_GIRLS_HOSTEL_ID,
} from "@/data/campuses";
import { RESTAURANTS } from "@/data/restaurants";
import { useCampus } from "@/context/CampusContext";
import { useSwiggyMcp } from "@/context/McpTraceContext";
import { usePoolStore } from "@/context/PoolContext";
import { createPoolSchema } from "@/lib/schemas/pool-schemas";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Drawer";

interface McpRestaurantChoice {
  restaurantId: string;
  name: string;
  cuisines: string[];
  rating: number;
  deliveryMinutes: number;
  discountBadge: string;
}

interface CreatePoolModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const VIBES = [
  "Late-Night Study",
  "Post-Lab Snack",
  "Mess-Skip Dinner",
  "Weekend Craving",
] as const;

export function CreatePoolModal({ isOpen, onClose }: CreatePoolModalProps) {
  const router = useRouter();
  const { selectedCampus, selectedHostel, selectedBlock, student } =
    useCampus();
  const { invokeTool } = useSwiggyMcp();
  const { createNewPool } = usePoolStore();

  const [title, setTitle] = useState("Midnight Hostel Biryani Drop");
  const [hostelType, setHostelType] = useState<HostelType>(selectedHostel);
  const [blockCode, setBlockCode] = useState<HostelBlock>(selectedBlock);
  const [durationMinutes, setDurationMinutes] = useState<number>(15);
  const [vibeTag, setVibeTag] =
    useState<(typeof VIBES)[number]>("Late-Night Study");
  const [query, setQuery] = useState("");
  const [restaurants, setRestaurants] = useState<McpRestaurantChoice[]>(() =>
    RESTAURANTS.map((r) => ({
      restaurantId: r.id,
      name: r.name,
      cuisines: r.cuisine,
      rating: r.rating,
      deliveryMinutes: r.deliveryMinutes,
      discountBadge: r.discountBadge,
    }))
  );
  const [selectedRestaurantId, setSelectedRestaurantId] = useState(
    RESTAURANTS[0].id
  );
  const [isSearchingMcp, setIsSearchingMcp] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setHostelType(selectedHostel);
      setBlockCode(selectedBlock);
      setErrorMsg(null);
    }
  }, [isOpen, selectedHostel, selectedBlock]);

  const handleMcpRestaurantSearch = async (searchQuery: string) => {
    setIsSearchingMcp(true);
    try {
      const res = await invokeTool("food", "search_restaurants", {
        campusId: selectedCampus.id,
        query: searchQuery.trim() || undefined,
        openOnly: true,
      });

      const list = res.data?.restaurants as McpRestaurantChoice[] | undefined;
      if (Array.isArray(list) && list.length > 0) {
        setRestaurants(list);
        if (!list.some((r) => r.restaurantId === selectedRestaurantId)) {
          setSelectedRestaurantId(list[0].restaurantId);
        }
      }
    } finally {
      setIsSearchingMcp(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const gateId =
      hostelType === "girls" ? SECE_GIRLS_HOSTEL_ID : SECE_BOYS_HOSTEL_ID;
    const dropPoint = formatHostelDropPoint(hostelType, blockCode);

    const parsed = createPoolSchema.safeParse({
      title,
      vibeTag,
      campusId: SECE_CAMPUS.id,
      gateId,
      restaurantId: selectedRestaurantId,
      durationMinutes,
      targetParticipants: 6,
      captainId: student.id,
      captainName: student.name,
      captainHostelBlock: dropPoint,
    });

    if (!parsed.success) {
      setErrorMsg(
        parsed.error.issues[0]?.message ?? "Check your pool details"
      );
      return;
    }

    setIsSubmitting(true);
    try {
      const created = await createNewPool(parsed.data);
      if (!created) {
        setErrorMsg("Failed to create pool window. Please try again.");
        return;
      }
      onClose();
      router.push(`/pool/${created.id}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Launch Hostel Pool-Drop"
      subtitle={`Anchored to ${selectedCampus.shortName} • Powered by Swiggy Food MCP`}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Title */}
        <div>
          <label className="mb-1 block text-xs font-bold text-[#1B1E24]">
            Pool Drop Title
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full rounded-xl border border-[#ECE7E2] bg-white px-3 py-2 text-sm font-medium text-[#1B1E24] focus:border-[#FC8019] focus:outline-none"
            placeholder="e.g., Post-Quiz Roll & Chai Drop"
          />
        </div>

        {/* Hostel (Boys/Girls), Block (A-F) & Duration */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs font-bold text-[#1B1E24]">
              Hostel
            </label>
            <div className="relative">
              <MapPin className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[#FF5200]" />
              <select
                value={hostelType}
                onChange={(e) => setHostelType(e.target.value as HostelType)}
                className="w-full appearance-none rounded-xl border border-[#ECE7E2] bg-white py-2 pl-9 pr-8 text-xs font-semibold text-[#1B1E24] focus:border-[#FF5200] focus:outline-none cursor-pointer"
              >
                <option value="boys">Boys Hostel</option>
                <option value="girls">Girls Hostel</option>
              </select>
              <ChevronDown className="pointer-events-none absolute right-2.5 top-2.5 h-4 w-4 text-[#535665]" />
            </div>
          </div>

          <div>
            <label
              htmlFor="create-pool-block-select"
              className="mb-1 block text-xs font-bold text-[#1B1E24]"
            >
              Block (A–F)
            </label>
            <div className="relative">
              <Building2 className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[#FF5200]" />
              <select
                id="create-pool-block-select"
                value={blockCode}
                onChange={(e) => setBlockCode(e.target.value as HostelBlock)}
                className="w-full appearance-none rounded-xl border border-[#ECE7E2] bg-white py-2 pl-9 pr-8 text-xs font-semibold text-[#1B1E24] focus:border-[#FF5200] focus:outline-none cursor-pointer"
              >
                {HOSTEL_BLOCKS.map((block) => (
                  <option key={block} value={block}>
                    Block {block}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-2.5 top-2.5 h-4 w-4 text-[#535665]" />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-[#1B1E24]">
              Window Timer
            </label>
            <div className="grid grid-cols-3 gap-1.5">
              {[10, 15, 20].map((mins) => (
                <button
                  key={mins}
                  type="button"
                  onClick={() => setDurationMinutes(mins)}
                  className={cn(
                    "inline-flex items-center justify-center gap-1 rounded-xl border py-2 text-xs font-bold transition cursor-pointer",
                    durationMinutes === mins
                      ? "border-[#FF5200] bg-[#FFF1E6] text-[#D86304]"
                      : "border-[#ECE7E2] bg-white text-[#535665]"
                  )}
                >
                  <Clock className="h-3 w-3" />
                  {mins}m
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Vibe */}
        <div>
          <label className="mb-1.5 block text-xs font-bold text-[#1B1E24]">
            Campus Vibe
          </label>
          <div className="flex flex-wrap gap-1.5">
            {VIBES.map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => setVibeTag(v)}
                className={cn(
                  "rounded-full border px-3 py-1 text-xs font-semibold transition cursor-pointer",
                  vibeTag === v
                    ? "border-[#1B1E24] bg-[#1B1E24] text-white"
                    : "border-[#ECE7E2] bg-white text-[#535665]"
                )}
              >
                {v}
              </button>
            ))}
          </div>
        </div>

        {/* Swiggy Food MCP Restaurant Search */}
        <div className="space-y-2 rounded-2xl border border-[#ECE7E2] bg-[#FFF7F2] p-3">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1B1E24]">
              <Sparkles className="h-3.5 w-3.5 text-[#FC8019]" />
              Pick Kitchen via Swiggy Food MCP
            </span>
            <Badge variant="orange" className="text-[10px]">
              search_restaurants
            </Badge>
          </div>

          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-[#535665]" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    void handleMcpRestaurantSearch(query);
                  }
                }}
                placeholder="Search biryani, momos, maggi, rolls..."
                className="w-full rounded-xl border border-[#ECE7E2] bg-white py-1.5 pl-8 pr-3 text-xs text-[#1B1E24] focus:border-[#FC8019] focus:outline-none"
              />
            </div>
            <Button
              type="button"
              size="sm"
              variant="outline"
              isLoading={isSearchingMcp}
              onClick={() => void handleMcpRestaurantSearch(query)}
            >
              MCP Search
            </Button>
          </div>

          <div className="max-h-44 space-y-1.5 overflow-y-auto pr-1">
            {restaurants.map((rest) => {
              const selected = rest.restaurantId === selectedRestaurantId;
              return (
                <button
                  key={rest.restaurantId}
                  type="button"
                  onClick={() => setSelectedRestaurantId(rest.restaurantId)}
                  className={cn(
                    "flex w-full items-center justify-between gap-2 rounded-xl border p-2.5 text-left transition cursor-pointer",
                    selected
                      ? "border-[#FC8019] bg-white shadow-xs"
                      : "border-[#ECE7E2] bg-white/75 hover:border-[#FC8019]/40"
                  )}
                >
                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold text-[#1B1E24]">
                      {rest.name}
                    </p>
                    <p className="truncate text-[11px] text-[#535665]">
                      {rest.cuisines.join(" • ")} • {rest.deliveryMinutes}m
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className="inline-flex items-center gap-0.5 text-[11px] font-bold text-[#1BA672]">
                      <Star className="h-3 w-3 fill-[#1BA672]" />
                      {rest.rating}
                    </span>
                    {selected && (
                      <CheckCircle2 className="h-4 w-4 text-[#FC8019]" />
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {errorMsg && (
          <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">
            {errorMsg}
          </p>
        )}

        <div className="flex items-center justify-end gap-2 pt-1">
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" isLoading={isSubmitting}>
            Launch Pool &amp; Open Room
          </Button>
        </div>
      </form>
    </Modal>
  );
}
