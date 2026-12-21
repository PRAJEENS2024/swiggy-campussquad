"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  ChevronDown,
  Cpu,
  MapPin,
  PackageCheck,
  Search,
  Star,
  UtensilsCrossed,
  X,
} from "lucide-react";
import { HOSTEL_BLOCKS, type HostelBlock, type HostelType } from "@/types/campus";
import { RESTAURANTS } from "@/data/restaurants";
import { useAuth } from "@/context/AuthContext";
import { useCampus } from "@/context/CampusContext";
import { useOutingStore } from "@/context/OutingContext";
import { usePoolStore } from "@/context/PoolContext";
import {
  SwiggyHeroLeftArt,
  SwiggyHeroRightArt,
} from "@/components/brand/SwiggyHeroArtwork";

export function HeroBanner() {
  const { isAuthenticated, openAuthDrawer } = useAuth();
  const {
    selectedCampus,
    selectedHostel,
    selectedBlock,
    dropPointLabel,
    setSelectedHostel,
    setSelectedBlock,
    setGateModalOpen,
  } = useCampus();
  const { pools } = usePoolStore();
  const { outings } = useOutingStore();
  const [query, setQuery] = useState("");

  const activePoolsCount = isAuthenticated
    ? pools.filter((p) => p.status !== "dispatched").length
    : 0;
  const activeOutingsCount = isAuthenticated ? outings.length : 0;

  const handleFeatureClick = (e: React.MouseEvent, targetPath: string) => {
    if (!isAuthenticated) {
      e.preventDefault();
      openAuthDrawer("login", targetPath);
    }
  };

  const trimmed = query.trim().toLowerCase();

  const searchResults = useMemo(() => {
    if (!trimmed) return null;

    const matchedPools = isAuthenticated
      ? pools
          .filter(
            (p) =>
              p.title.toLowerCase().includes(trimmed) ||
              p.restaurantName.toLowerCase().includes(trimmed) ||
              p.gateName.toLowerCase().includes(trimmed)
          )
          .slice(0, 3)
      : [];

    const matchedOutings = isAuthenticated
      ? outings
          .filter(
            (o) =>
              o.title.toLowerCase().includes(trimmed) ||
              o.occasion.toLowerCase().includes(trimmed) ||
              o.rawPrompt.toLowerCase().includes(trimmed)
          )
          .slice(0, 2)
      : [];

    const matchedRestaurants = RESTAURANTS.filter(
      (r) =>
        r.name.toLowerCase().includes(trimmed) ||
        r.cuisine.some((c) => c.toLowerCase().includes(trimmed)) ||
        r.menu.some((m) => m.name.toLowerCase().includes(trimmed))
    ).slice(0, 4);

    return { matchedPools, matchedOutings, matchedRestaurants };
  }, [trimmed, isAuthenticated, pools, outings]);

  const totalMatches = searchResults
    ? searchResults.matchedPools.length +
      searchResults.matchedOutings.length +
      searchResults.matchedRestaurants.length
    : 0;

  return (
    <section className="swiggy-hero-canvas relative overflow-hidden pt-10 pb-12 sm:pt-14 sm:pb-16">
      {/* Subtle flanking food graphics */}
      <SwiggyHeroLeftArt />
      <SwiggyHeroRightArt />

      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Centered Bold Display Headline */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: "easeOut" }}
          className="mx-auto max-w-3xl text-center"
        >
          <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-white leading-[1.12]">
            Order hostel cravings &amp; squad dineouts. Swiggy it!
          </h1>
          <p className="mt-3 text-sm sm:text-base font-medium text-white/90">
            {isAuthenticated
              ? `Batch orders at ${selectedCampus.name} · ${dropPointLabel} for ₹0 delivery • ${activePoolsCount} live drops & ${activeOutingsCount} squad polls`
              : `Exclusive to ${selectedCampus.name} • Batch hostel orders for ₹0 delivery • Sign in with @sece.ac.in to unlock live drops`}
          </p>
        </motion.div>

        {/* Iconic Swiggy Dual Search Bar */}
        <div className="relative mx-auto mt-7 max-w-3xl">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
            {/* Left Pill: SECE Hostel & Block Location Selector */}
            <button
              type="button"
              onClick={() => setGateModalOpen(true)}
              className="flex h-14 items-center justify-between gap-2 rounded-2xl bg-white px-4 text-left shadow-lg transition hover:ring-2 hover:ring-white/60 sm:col-span-5 cursor-pointer"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <MapPin className="h-5 w-5 shrink-0 text-[#FF5200]" />
                <div className="min-w-0">
                  <p className="truncate text-xs sm:text-sm font-bold text-[#02060C]">
                    {selectedCampus.shortName}
                  </p>
                  <p className="truncate text-[11px] font-medium text-[#686B78]">
                    {dropPointLabel}
                  </p>
                </div>
              </div>
              <ChevronDown className="h-4 w-4 shrink-0 text-[#686B78]" />
            </button>

            {/* Right Pill: Live Instant Search */}
            <div className="relative sm:col-span-7">
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                aria-label="Search for Biryani, Momos, Maggi, or Squad Dineout"
                placeholder="Search for Biryani, Momos, Maggi, or Squad Dineout..."
                className="h-14 w-full rounded-2xl bg-white pl-4 pr-11 text-sm font-semibold text-[#02060C] placeholder:text-[#686B78] shadow-lg focus:outline-none focus:ring-2 focus:ring-[#1B0D0B]/25"
              />
              {query ? (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-[#686B78] hover:bg-[#F4F4F6] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              ) : (
                <Search className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 h-5 w-5 text-[#686B78]" />
              )}
            </div>
          </div>

          {/* Quick Inline Hostel (Boys/Girls) & Block (A-F) Selector */}
          <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
            <div
              role="group"
              aria-label="Select hostel"
              className="inline-flex items-center rounded-full border border-white/30 bg-black/15 p-0.5 backdrop-blur-sm"
            >
              {(
                [
                  { value: "boys", label: "Boys Hostel" },
                  { value: "girls", label: "Girls Hostel" },
                ] as Array<{ value: HostelType; label: string }>
              ).map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setSelectedHostel(opt.value)}
                  aria-pressed={selectedHostel === opt.value}
                  className={`rounded-full px-3 py-1 text-xs font-bold whitespace-nowrap transition cursor-pointer ${
                    selectedHostel === opt.value
                      ? "bg-white text-[#FF5200] shadow-xs"
                      : "text-white/90 hover:text-white"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <div className="relative inline-flex items-center">
              <label htmlFor="hero-block-select" className="sr-only">
                Select Hostel Block
              </label>
              <select
                id="hero-block-select"
                value={selectedBlock}
                onChange={(e) => setSelectedBlock(e.target.value as HostelBlock)}
                className="appearance-none rounded-full border border-white/35 bg-white/95 py-1.5 pl-3.5 pr-8 text-xs font-bold text-[#02060C] shadow-xs focus:outline-none focus:ring-2 focus:ring-white cursor-pointer"
              >
                {HOSTEL_BLOCKS.map((block) => (
                  <option key={block} value={block}>
                    Block {block}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#FF5200]" />
            </div>
          </div>

          {/* Live Search Results Dropdown */}
          <AnimatePresence>
            {searchResults && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 6 }}
                className="mt-2 rounded-2xl border border-[#02060C]/10 bg-white p-4 shadow-2xl space-y-3"
              >
                {totalMatches === 0 ? (
                  <p className="text-xs font-semibold text-[#686B78] text-center py-2">
                    No direct match for &ldquo;{query}&rdquo;. Try{" "}
                    <button
                      type="button"
                      onClick={() => setQuery("biryani")}
                      className="text-[#FF5200] font-bold underline cursor-pointer"
                    >
                      biryani
                    </button>{" "}
                    or{" "}
                    <button
                      type="button"
                      onClick={() => setQuery("birthday")}
                      className="text-[#00A86B] font-bold underline cursor-pointer"
                    >
                      birthday
                    </button>
                    .
                  </p>
                ) : (
                  <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                    {searchResults.matchedPools.map((p) => (
                      <Link
                        key={p.id}
                        href={`/pool/${p.id}`}
                        className="flex items-center justify-between gap-2 rounded-xl border border-[#02060C]/10 bg-[#FFF5EF] p-3 hover:border-[#FF5200] transition"
                      >
                        <div className="min-w-0">
                          <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#FF5200]">
                            Live Pool-Drop
                          </p>
                          <p className="truncate text-xs font-bold text-[#02060C]">
                            {p.title}
                          </p>
                          <p className="truncate text-[11px] text-[#686B78]">
                            {p.restaurantName} · {p.gateName}
                          </p>
                        </div>
                        <ArrowRight className="h-4 w-4 shrink-0 text-[#FF5200]" />
                      </Link>
                    ))}

                    {searchResults.matchedOutings.map((o) => (
                      <Link
                        key={o.id}
                        href={`/dineout/${o.id}`}
                        className="flex items-center justify-between gap-2 rounded-xl border border-[#02060C]/10 bg-[#ECFDF5] p-3 hover:border-[#00A86B] transition"
                      >
                        <div className="min-w-0">
                          <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#00A86B]">
                            Squad Dineout
                          </p>
                          <p className="truncate text-xs font-bold text-[#02060C]">
                            {o.title}
                          </p>
                          <p className="truncate text-[11px] text-[#686B78]">
                            {o.partySize} friends · ₹{o.budgetPerHeadINR}/head
                          </p>
                        </div>
                        <ArrowRight className="h-4 w-4 shrink-0 text-[#00A86B]" />
                      </Link>
                    ))}

                    {searchResults.matchedRestaurants.map((r) => (
                      <Link
                        key={r.id}
                        href="/pool"
                        className="flex items-center justify-between gap-2 rounded-xl border border-[#02060C]/10 bg-[#F9F9FA] p-3 hover:border-[#FF5200] transition"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-xs font-bold text-[#02060C]">
                            {r.name}
                          </p>
                          <p className="truncate text-[11px] text-[#686B78]">
                            {r.cuisine.slice(0, 2).join(" • ")} · {r.deliveryMinutes} mins
                          </p>
                        </div>
                        <span className="inline-flex shrink-0 items-center gap-0.5 rounded-full bg-[#00A86B] px-2 py-0.5 text-[10px] font-bold text-white">
                          <Star className="h-2.5 w-2.5 fill-white" />
                          {r.rating}
                        </span>
                      </Link>
                    ))}
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* 3 Iconic White Swiggy Bento Service Cards */}
        <div className="mt-9 grid grid-cols-1 gap-4 md:grid-cols-3">
          {/* Card 1: Hostel Pool-Drop */}
          <Link
            href="/pool"
            onClick={(e) => handleFeatureClick(e, "/pool")}
            className="swiggy-bento-card group relative flex min-h-[210px] flex-col justify-between overflow-hidden rounded-[28px] p-6"
          >
            <div>
              <h2 className="font-display text-2xl font-extrabold uppercase tracking-tight text-[#02060C]">
                Hostel Pool-Drop
              </h2>
              <p className="mt-0.5 text-xs font-bold uppercase tracking-wider text-[#686B78]">
                From Hostel Gates
              </p>
              <span className="mt-3 inline-flex rounded-full bg-[#FFF1E8] px-3 py-1 text-[11px] font-extrabold uppercase tracking-wide text-[#FF5200]">
                Upto 60% Off · ₹0 Delivery
              </span>
            </div>

            <div className="mt-5 flex items-end justify-between">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#FF5200] text-white shadow-md transition group-hover:scale-105">
                <ArrowRight className="h-5 w-5" />
              </span>
              <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-[#FFF1E8] to-[#FFD3B6] text-[#FF5200] shadow-inner transition group-hover:rotate-3">
                <PackageCheck className="h-10 w-10" />
              </div>
            </div>
          </Link>

          {/* Card 2: Squad Dineout */}
          <Link
            href="/dineout"
            onClick={(e) => handleFeatureClick(e, "/dineout")}
            className="swiggy-bento-card group relative flex min-h-[210px] flex-col justify-between overflow-hidden rounded-[28px] p-6"
          >
            <div>
              <h2 className="font-display text-2xl font-extrabold uppercase tracking-tight text-[#02060C]">
                Squad Dineout
              </h2>
              <p className="mt-0.5 text-xs font-bold uppercase tracking-wider text-[#686B78]">
                Eat Out &amp; Save More
              </p>
              <span className="mt-3 inline-flex rounded-full bg-[#E5F8F0] px-3 py-1 text-[11px] font-extrabold uppercase tracking-wide text-[#00A86B]">
                Flat 40% Off + DineCash
              </span>
            </div>

            <div className="mt-5 flex items-end justify-between">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#00A86B] text-white shadow-md transition group-hover:scale-105">
                <ArrowRight className="h-5 w-5" />
              </span>
              <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-[#E5F8F0] to-[#A7F3D0] text-[#00A86B] shadow-inner transition group-hover:-rotate-3">
                <UtensilsCrossed className="h-10 w-10" />
              </div>
            </div>
          </Link>

          {/* Card 3: Swiggy MCP & Impact */}
          <Link
            href="/impact"
            onClick={(e) => handleFeatureClick(e, "/impact")}
            className="swiggy-bento-card group relative flex min-h-[210px] flex-col justify-between overflow-hidden rounded-[28px] p-6"
          >
            <div>
              <h2 className="font-display text-2xl font-extrabold uppercase tracking-tight text-[#02060C]">
                MCP &amp; Impact
              </h2>
              <p className="mt-0.5 text-xs font-bold uppercase tracking-wider text-[#686B78]">
                Live 17-Tool Engine
              </p>
              <span className="mt-3 inline-flex rounded-full bg-[#F3F4F6] px-3 py-1 text-[11px] font-extrabold uppercase tracking-wide text-[#1B0D0B]">
                Live JSON-RPC + P&amp;L
              </span>
            </div>

            <div className="mt-5 flex items-end justify-between">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#1B0D0B] text-white shadow-md transition group-hover:scale-105">
                <ArrowRight className="h-5 w-5" />
              </span>
              <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-[#F3F4F6] to-[#E5E7EB] text-[#1B0D0B] shadow-inner transition group-hover:rotate-3">
                <Cpu className="h-10 w-10" />
              </div>
            </div>
          </Link>
        </div>
      </div>
    </section>
  );
}
