"use client";

import React, { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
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
          <h2 className="font-display text-lg font-extrabold text-[#0F1117]">
            Add Your Craving to Squad Crate
          </h2>
          <p className="text-xs text-[#535665]">
            Adding as <strong className="text-[#0F1117]">{student.name}</strong>{" "}
            ({student.hostelBlock})
          </p>
        </div>

        <button
          type="button"
          onClick={() => void handleSyncMenu()}
          disabled={isLoadingMenu}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#0F1117]/10 bg-[#FAF9F6] px-3 py-1.5 text-xs font-bold text-[#0F1117] hover:border-[#FF5200]/50 hover:bg-[#FFF1E8] cursor-pointer disabled:opacity-50"
        >
          <RefreshCw
            className={cn("h-3.5 w-3.5 text-[#FF5200]", isLoadingMenu && "animate-spin")}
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
            className="w-full rounded-xl border border-[#0F1117]/10 bg-[#FAF9F6] py-2 pl-8 pr-3 text-xs font-medium text-[#0F1117] focus:border-[#FF5200] focus:bg-white focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setPureVegOnly((prev) => !prev)}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold transition cursor-pointer",
              pureVegOnly
                ? "border-[#00A86B] bg-[#E5F8F0] text-[#008756]"
                : "border-[#0F1117]/10 bg-white text-[#535665]"
            )}
          >
            <Leaf className="h-3.5 w-3.5 text-[#00A86B]" />
            Pure Veg
          </button>

          <button
            type="button"
            onClick={() => setUnder150Only((prev) => !prev)}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold transition cursor-pointer",
              under150Only
                ? "border-[#FF5200] bg-[#FFF1E8] text-[#E64500]"
                : "border-[#0F1117]/10 bg-white text-[#535665]"
            )}
          >
            <Sparkles className="h-3.5 w-3.5 text-[#FF5200]" />
            Under ₹150
          </button>
        </div>
      </div>

      {/* Dish List */}
      <div className="space-y-3">
        {filteredMenu.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#0F1117]/15 bg-[#FAF9F6] p-6 text-center text-xs text-[#535665]">
            No dishes match your active filters. Toggle off Pure Veg or Under
            ₹150 to see full menu.
          </div>
        ) : (
          filteredMenu.map((item) => {
            const qty = myQuantities.get(item.id) ?? 0;

            return (
              <div
                key={item.id}
                className="flex items-start justify-between gap-4 rounded-2xl border border-[#0F1117]/8 bg-[#FAF9F6] p-4 transition hover:border-[#FF5200]/35 hover:bg-white"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant={item.dietaryTag} className="px-2 py-0 text-[10px]">
                      {item.dietaryTag.toUpperCase()}
                    </Badge>
                    {item.isStudentFavorite && (
                      <Badge variant="orange" className="px-2 py-0 text-[10px]">
                        Bestseller
                      </Badge>
                    )}
                    <span className="inline-flex items-center gap-1 text-[11px] text-[#535665]">
                      <Clock className="h-3 w-3" />
                      {item.prepMinutes}m
                    </span>
                  </div>

                  <h3 className="font-display text-sm font-extrabold text-[#0F1117]">
                    {item.name}
                  </h3>
                  <p className="text-xs leading-relaxed text-[#535665]">
                    {item.description}
                  </p>

                  <div className="flex items-center gap-2 pt-1">
                    <span className="font-display text-sm font-extrabold text-[#0F1117]">
                      {formatINR(item.priceINR)}
                    </span>
                    {item.originalPriceINR && (
                      <span className="text-xs text-[#535665] line-through">
                        {formatINR(item.originalPriceINR)}
                      </span>
                    )}
                  </div>
                </div>

                {/* Spring-Tactile Swiggy ADD / Stepper */}
                <div className="shrink-0 pt-2">
                  {qty === 0 ? (
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.94 }}
                      disabled={isLocked}
                      onClick={() => void updateStudentItem(pool.id, item.id, 1)}
                      className="rounded-xl border border-[#00A86B]/35 bg-white px-5 py-1.5 text-xs font-extrabold uppercase tracking-wide text-[#00A86B] shadow-xs transition hover:bg-[#00A86B] hover:text-white disabled:opacity-40 cursor-pointer"
                    >
                      ADD
                    </motion.button>
                  ) : (
                    <div className="inline-flex items-center rounded-xl border border-[#00A86B] bg-[#E5F8F0] text-[#008756] shadow-xs">
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.9 }}
                        disabled={isLocked}
                        onClick={() =>
                          void updateStudentItem(pool.id, item.id, -1)
                        }
                        aria-label={`Remove one ${item.name}`}
                        className="px-2.5 py-1.5 hover:bg-[#00A86B]/15 rounded-l-xl disabled:opacity-40 cursor-pointer"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </motion.button>
                      <span className="px-2.5 font-mono text-xs font-extrabold">
                        {qty}
                      </span>
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.9 }}
                        disabled={isLocked}
                        onClick={() =>
                          void updateStudentItem(pool.id, item.id, 1)
                        }
                        aria-label={`Add one ${item.name}`}
                        className="px-2.5 py-1.5 hover:bg-[#00A86B]/15 rounded-r-xl disabled:opacity-40 cursor-pointer"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </motion.button>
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
