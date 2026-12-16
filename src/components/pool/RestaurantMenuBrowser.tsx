"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Clock,
  Leaf,
  Minus,
  Plus,
  RefreshCw,
  Search,
  Sparkles,
} from "lucide-react";
import { RESTAURANTS } from "@/data/restaurants";
import { useCampus } from "@/context/CampusContext";
import { useSwiggyMcp } from "@/context/McpTraceContext";
import { usePoolStore } from "@/context/PoolContext";
import { cn, formatINR } from "@/lib/utils";
import type { MenuItem, PoolDropWindow } from "@/types/pool";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";

interface RestaurantMenuBrowserProps {
  pool: PoolDropWindow;
}

export function RestaurantMenuBrowser({ pool }: RestaurantMenuBrowserProps) {
  const { student } = useCampus();
  const { invokeTool } = useSwiggyMcp();
  const { updateStudentItem } = usePoolStore();

  const seedMenu = useMemo(() => {
    return (
      RESTAURANTS.find((r) => r.id === pool.restaurantId)?.menu ??
      RESTAURANTS[0].menu
    );
  }, [pool.restaurantId]);

  const [menuItems, setMenuItems] = useState<MenuItem[]>(seedMenu);
  const [pureVegOnly, setPureVegOnly] = useState(false);
  const [under150Only, setUnder150Only] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoadingMenu, setIsLoadingMenu] = useState(false);

  useEffect(() => {
    setMenuItems(seedMenu);
  }, [seedMenu]);

  const handleSyncMenu = async () => {
    setIsLoadingMenu(true);
    try {
      const res = await invokeTool("food", "get_restaurant_menu", {
        restaurantId: pool.restaurantId,
        vegOnly: pureVegOnly,
      });
      const fetched = res.data?.items as MenuItem[] | undefined;
      if (Array.isArray(fetched) && fetched.length > 0) {
        setMenuItems(fetched);
      }
    } finally {
      setIsLoadingMenu(false);
    }
  };

  const myQuantities = useMemo(() => {
    const map = new Map<string, number>();
    const items = pool.orders[0]?.items ?? [];
    for (const item of items) {
      if (item.orderedByStudentId === student.id) {
        map.set(item.menuItemId, (map.get(item.menuItemId) ?? 0) + item.quantity);
      }
    }
    return map;
  }, [pool.orders, student.id]);

  const filteredMenu = useMemo(() => {
    return menuItems.filter((item) => {
      if (
        pureVegOnly &&
        item.dietaryTag !== "veg" &&
        item.dietaryTag !== "jain"
      ) {
        return false;
      }
      if (under150Only && item.priceINR > 150) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase();
        const hay = `${item.name} ${item.description} ${item.category}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [menuItems, pureVegOnly, under150Only, searchQuery]);

  const isLocked = pool.status === "dispatched";

  return (
    <Card className="p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-display text-lg font-extrabold text-[#1B1E24]">
            Add Your Craving to Squad Crate
          </h2>
          <p className="text-xs text-[#535665]">
            Adding as <strong className="text-[#1B1E24]">{student.name}</strong>{" "}
            ({student.hostelBlock})
          </p>
        </div>

        <button
          type="button"
          onClick={() => void handleSyncMenu()}
          disabled={isLoadingMenu}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#ECE7E2] bg-[#FFF7F2] px-3 py-1.5 text-xs font-semibold text-[#1B1E24] hover:border-[#FC8019]/50 cursor-pointer disabled:opacity-50"
        >
          <RefreshCw
            className={cn("h-3.5 w-3.5 text-[#FC8019]", isLoadingMenu && "animate-spin")}
          />
          <span>Sync Menu (MCP)</span>
        </button>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-[#535665]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search dishes in this kitchen..."
            className="w-full rounded-xl border border-[#ECE7E2] bg-[#FFFDFB] py-2 pl-8 pr-3 text-xs font-medium text-[#1B1E24] focus:border-[#FC8019] focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setPureVegOnly((prev) => !prev)}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold transition cursor-pointer",
              pureVegOnly
                ? "border-[#1BA672] bg-[#E8F8F1] text-[#147A53]"
                : "border-[#ECE7E2] bg-white text-[#535665]"
            )}
          >
            <Leaf className="h-3.5 w-3.5 text-[#1BA672]" />
            Pure Veg
          </button>

          <button
            type="button"
            onClick={() => setUnder150Only((prev) => !prev)}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold transition cursor-pointer",
              under150Only
                ? "border-[#FC8019] bg-[#FFF1E6] text-[#D86304]"
                : "border-[#ECE7E2] bg-white text-[#535665]"
            )}
          >
            <Sparkles className="h-3.5 w-3.5 text-[#FC8019]" />
            Under ₹150
          </button>
        </div>
      </div>

      {/* Dish List */}
      <div className="space-y-3">
        {filteredMenu.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#ECE7E2] bg-[#FFF7F2]/60 p-6 text-center text-xs text-[#535665]">
            No dishes match your active filters. Toggle off Pure Veg or Under
            ₹150 to see full menu.
          </div>
        ) : (
          filteredMenu.map((item) => {
            const qty = myQuantities.get(item.id) ?? 0;

            return (
              <div
                key={item.id}
                className="flex items-start justify-between gap-4 rounded-2xl border border-[#ECE7E2] bg-[#FFFDFB] p-4 transition hover:border-[#FC8019]/40"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant={item.dietaryTag} className="px-2 py-0 text-[10px]">
                      {item.dietaryTag.toUpperCase()}
                    </Badge>
                    {item.isStudentFavorite && (
                      <Badge variant="orange" className="px-2 py-0 text-[10px]">
                        Student Favorite
                      </Badge>
                    )}
                    <span className="inline-flex items-center gap-1 text-[11px] text-[#535665]">
                      <Clock className="h-3 w-3" />
                      {item.prepMinutes}m
                    </span>
                  </div>

                  <h3 className="font-display text-sm font-bold text-[#1B1E24]">
                    {item.name}
                  </h3>
                  <p className="text-xs leading-relaxed text-[#535665]">
                    {item.description}
                  </p>

                  <div className="flex items-center gap-2 pt-1">
                    <span className="font-display text-sm font-extrabold text-[#1B1E24]">
                      {formatINR(item.priceINR)}
                    </span>
                    {item.originalPriceINR && (
                      <span className="text-xs text-[#535665] line-through">
                        {formatINR(item.originalPriceINR)}
                      </span>
                    )}
                  </div>
                </div>

                {/* Swiggy-style ADD / Stepper */}
                <div className="shrink-0 pt-2">
                  {qty === 0 ? (
                    <button
                      type="button"
                      disabled={isLocked}
                      onClick={() => void updateStudentItem(pool.id, item.id, 1)}
                      className="rounded-xl border border-[#1BA672]/40 bg-white px-4 py-1.5 text-xs font-extrabold uppercase tracking-wide text-[#1BA672] shadow-xs transition hover:bg-[#1BA672] hover:text-white disabled:opacity-40 cursor-pointer"
                    >
                      ADD
                    </button>
                  ) : (
                    <div className="inline-flex items-center rounded-xl border border-[#1BA672] bg-[#E8F8F1] text-[#147A53] shadow-xs">
                      <button
                        type="button"
                        disabled={isLocked}
                        onClick={() =>
                          void updateStudentItem(pool.id, item.id, -1)
                        }
                        aria-label={`Remove one ${item.name}`}
                        className="px-2.5 py-1.5 hover:bg-[#1BA672]/15 rounded-l-xl disabled:opacity-40 cursor-pointer"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="px-2 font-mono text-xs font-extrabold">
                        {qty}
                      </span>
                      <button
                        type="button"
                        disabled={isLocked}
                        onClick={() =>
                          void updateStudentItem(pool.id, item.id, 1)
                        }
                        aria-label={`Add one ${item.name}`}
                        className="px-2.5 py-1.5 hover:bg-[#1BA672]/15 rounded-r-xl disabled:opacity-40 cursor-pointer"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </Card>
  );
}
