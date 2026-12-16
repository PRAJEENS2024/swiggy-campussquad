import { formatCountdown, formatINR } from "@/lib/utils";
import type { PoolDropWindow } from "@/types/pool";

export interface PoolSharePayload {
  joinUrl: string;
  whatsappText: string;
  whatsappShareUrl: string;
}

export function buildPoolShareInvite(
  pool: PoolDropWindow,
  originUrl?: string,
  remainingSeconds?: number
): PoolSharePayload {
  const baseUrl =
    originUrl ||
    (typeof window !== "undefined"
      ? window.location.origin
      : process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000");

  const joinUrl = `${baseUrl.replace(/\/+$/, "")}/pool/${pool.id}`;
  const countdown = formatCountdown(
    remainingSeconds ?? pool.countdownSeconds
  );

  const lines = [
    `🔥 *Swiggy CampusSquad Pool-Drop Forming!*`,
    `🍔 *${pool.title}* — ${pool.restaurantName}`,
    `📍 Drop Gate: *${pool.gateName}*`,
    `⏱️ Closing in: *${countdown}* (${pool.participants.length} hostellers joined)`,
    `💸 Current Savings: *~${formatINR(pool.estimatedSavingsPerStudentINR)}/student* + ₹0 delivery`,
    `👉 Add your craving before lock: ${joinUrl}`,
  ];

  const whatsappText = lines.join("\n");
  const whatsappShareUrl = `https://wa.me/?text=${encodeURIComponent(
    whatsappText
  )}`;

  return {
    joinUrl,
    whatsappText,
    whatsappShareUrl,
  };
}
