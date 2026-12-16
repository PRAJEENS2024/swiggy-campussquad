import Link from "next/link";
import { ArrowLeft, Sparkles, UtensilsCrossed } from "lucide-react";
import { RESTAURANTS } from "@/data/restaurants";
import { formatINR } from "@/lib/utils";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

export default function SquadDineoutPage() {
  const dineoutVenues = RESTAURANTS.filter((r) => r.isDineoutPartner);

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Badge variant="dineout">
            <UtensilsCrossed className="h-3 w-3" />
            AI Squad Dineout Concierge
          </Badge>
          <h1 className="mt-2 font-display text-3xl font-extrabold text-[#1B1E24]">
            Squad Dineout & Dietary Harmonizer
          </h1>
          <p className="mt-1 text-sm text-[#535665]">
            Balance mixed dietary preferences and book group-ready campus
            venues via Swiggy Dineout MCP.
          </p>
        </div>
        <Link href="/">
          <Button variant="outline" size="sm">
            <ArrowLeft className="h-4 w-4" />
            Back to Mode Selector
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {dineoutVenues.map((venue) => (
          <Card key={venue.id} warm hoverable className="p-5 space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="font-display text-lg font-bold text-[#1B1E24]">
                  {venue.name}
                </h2>
                <p className="text-xs text-[#535665]">
                  {venue.cuisine.join(" • ")}
                </p>
              </div>
              <Badge variant="dineout">
                <Sparkles className="h-3 w-3" />
                Up to {venue.groupSeatingMax ?? 12} seats
              </Badge>
            </div>
            <p className="text-xs font-semibold text-[#6C47FF]">
              {venue.dineoutOfferText}
            </p>
            <div className="flex items-center justify-between border-t border-[#ECE7E2] pt-3 text-xs text-[#535665]">
              <span>
                Est. {formatINR(Math.round(venue.priceForTwoINR / 2))} / head
              </span>
              <span className="font-bold text-[#1B1E24]">
                ★ {venue.rating} • {venue.distanceKm} km
              </span>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
