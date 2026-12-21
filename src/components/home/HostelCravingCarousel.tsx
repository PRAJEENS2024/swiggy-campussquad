"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Star } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { RESTAURANTS } from "@/data/restaurants";
import { HOSTEL_CRAVINGS } from "@/components/brand/SwiggyHeroArtwork";
import { CulinaryBanner } from "@/components/brand/CulinaryBanner";

export function HostelCravingCarousel() {
  const { isAuthenticated, openAuthDrawer } = useAuth();

  const handleGatedClick = (
    e: React.MouseEvent,
    targetPath: string
  ) => {
    if (!isAuthenticated) {
      e.preventDefault();
      openAuthDrawer("login", targetPath);
    }
  };
  return (
    <section className="space-y-10">
      {/* "What's on your hostel mind?" Horizontal Carousel */}
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-extrabold tracking-tight text-[#02060C]">
              What&apos;s on your hostel mind?
            </h2>
            <p className="text-xs sm:text-sm text-[#686B78]">
              Tap a student favorite to jump straight into active gate pools or
              Dineout deals.
            </p>
          </div>
          <Link
            href="/pool"
            onClick={(e) => handleGatedClick(e, "/pool")}
            className="hidden sm:inline-flex items-center gap-1 text-xs font-extrabold text-[#FF5200] hover:underline whitespace-nowrap"
          >
            {isAuthenticated ? "See all pools" : "Sign in to join pools"}
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="no-scrollbar flex items-stretch gap-4 overflow-x-auto pb-2">
          {HOSTEL_CRAVINGS.map((item) => {
            const dest = item.id === "dineout" ? "/dineout" : "/pool";
            return (
              <Link
                key={item.id}
                href={dest}
                onClick={(e) => handleGatedClick(e, dest)}
                className="group flex shrink-0 flex-col items-center gap-2 text-center w-24 sm:w-28"
              >
              <div
                className={`relative flex h-20 w-20 sm:h-24 sm:w-24 items-center justify-center rounded-full border bg-gradient-to-br ${item.gradient} ${item.ring} shadow-sm transition group-hover:-translate-y-1 group-hover:shadow-md`}
              >
                <span className="text-3xl sm:text-4xl leading-none" aria-hidden="true">
                  {item.glyph}
                </span>
                <span className="absolute -bottom-1.5 rounded-full bg-[#02060C] px-2 py-0.5 text-[9px] font-extrabold tracking-wide text-white shadow-xs">
                  {item.badge}
                </span>
              </div>
              <span className="mt-1 text-xs font-bold text-[#02060C] group-hover:text-[#FF5200] transition">
                {item.label}
              </span>
            </Link>
            );
          })}
        </div>
      </div>

      {/* Bright White Swiggy Restaurant Discovery Lane */}
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-extrabold tracking-tight text-[#02060C]">
              Top campus spots near your hostel gate
            </h2>
            <p className="text-xs sm:text-sm text-[#686B78]">
              Bold MOV pool offers &amp; Swiggy Dineout group seating deals.
            </p>
          </div>
          <Link
            href="/dineout"
            className="hidden sm:inline-flex items-center gap-1 text-xs font-extrabold text-[#00A86B] hover:underline whitespace-nowrap"
          >
            Explore Dineout
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {RESTAURANTS.slice(0, 4).map((restaurant, idx) => {
            const offerOverlay =
              idx === 0
                ? "ITEMS AT ₹99"
                : idx === 1
                ? "₹150 OFF ABOVE ₹499"
                : idx === 2
                ? "FLAT 40% OFF DINEOUT"
                : "FREE DELIVERY POOL";

            return (
              <Link
                key={restaurant.id}
                href={restaurant.isDineoutPartner ? "/dineout" : "/pool"}
                onClick={(e) =>
                  handleGatedClick(
                    e,
                    restaurant.isDineoutPartner ? "/dineout" : "/pool"
                  )
                }
                className="group overflow-hidden rounded-2xl border border-[#02060C]/10 bg-white transition hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="relative">
                  <CulinaryBanner
                    restaurantName={restaurant.name}
                    rating={restaurant.rating}
                    mode={idx === 2 ? "dineout" : "food"}
                    className="h-36"
                  />
                  {/* Swiggy-signature bold bottom-left offer overlay */}
                  <div className="swiggy-food-card-scrim pointer-events-none absolute inset-0 flex items-end p-3">
                    <span className="font-display text-sm font-extrabold uppercase tracking-tight text-white drop-shadow">
                      {offerOverlay}
                    </span>
                  </div>
                </div>

                <div className="p-3.5 space-y-1">
                  <h3 className="truncate font-display text-base font-extrabold text-[#02060C] group-hover:text-[#FF5200] transition">
                    {restaurant.name}
                  </h3>
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[#02060C]">
                    <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-[#00A86B] text-white">
                      <Star className="h-2.5 w-2.5 fill-white" />
                    </span>
                    <span>{restaurant.rating}</span>
                    <span className="text-[#686B78]">•</span>
                    <span>{restaurant.deliveryMinutes} mins</span>
                  </div>
                  <p className="truncate text-xs text-[#686B78]">
                    {restaurant.cuisine.join(", ")}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
