import { formatINR } from "@/lib/utils";
import type { DineoutReservation, SquadOutingSession } from "@/types/dineout";

export function buildSquadPollShareText(
  outing: SquadOutingSession,
  originUrl?: string
): { url: string; text: string; whatsappUrl: string } {
  const baseUrl =
    originUrl ||
    (typeof window !== "undefined"
      ? window.location.origin
      : process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000");

  const url = `${baseUrl.replace(/\/+$/, "")}/dineout/${outing.id}`;
  const venueLines = outing.shortlistedVenues
    .map(
      (v, idx) =>
        `${idx + 1}. *${v.name}* (${formatINR(
          v.costBreakdown.netPerHeadINR
        )}/head • ${v.dineoutDiscountPercent}% Dineout OFF)`
    )
    .join("\n");

  const text = [
    `🍽️ *Swiggy Squad Dineout Poll — ${outing.title}*`,
    `👥 ${outing.partySize} Friends (${outing.vegCount} Veg / ${outing.nonVegCount} Non-Veg) • Cap: ${formatINR(outing.budgetPerHeadINR)}/head`,
    `⏰ Target: *${outing.timePreference}*`,
    ``,
    venueLines,
    ``,
    `👇 Cast your vote in 5 sec (no WhatsApp chaos):`,
    url,
  ].join("\n");

  return {
    url,
    text,
    whatsappUrl: `https://wa.me/?text=${encodeURIComponent(text)}`,
  };
}

export function buildConfirmedTablePassText(
  outing: SquadOutingSession,
  reservation: DineoutReservation
): string {
  const winningVenue =
    outing.shortlistedVenues.find(
      (v) => v.restaurantId === reservation.restaurantId
    ) ?? outing.shortlistedVenues[0];

  const perHeadText = winningVenue
    ? `${formatINR(winningVenue.costBreakdown.netPerHeadINR)}/head`
    : `${formatINR(outing.budgetPerHeadINR)}/head`;

  return [
    `✅ *Swiggy Dineout Table Confirmed!*`,
    `🏛️ *${reservation.restaurantName}*`,
    `🎟️ Booking ID: *${reservation.bookingId}* | Check-In Code: *${reservation.confirmationCode}*`,
    `👥 Party of *${reservation.partySize}* (${outing.vegCount} Veg / ${outing.nonVegCount} Non-Veg)`,
    `⏰ Time: *${reservation.timeLabel}*`,
    `💸 Deal Locked: *${reservation.instantDiscountPercent}% Dineout OFF* (Est. ${perHeadText})`,
    `📍 Booked by ${reservation.guestName} via Swiggy CampusSquad`,
  ].join("\n");
}
