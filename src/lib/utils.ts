import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Merges Tailwind CSS class names safely, resolving conflicting utility classes.
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

/**
 * Formats a numeric amount in Indian Rupees (e.g., ₹1,450 or ₹299.50).
 */
export function formatINR(amount: number, showDecimals = false): string {
  if (!Number.isFinite(amount)) {
    return "₹0";
  }

  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: showDecimals ? 2 : 0,
    maximumFractionDigits: showDecimals ? 2 : 0,
  }).format(amount);
}

/**
 * Formats remaining seconds or an ISO deadline timestamp into a compact MM:SS countdown.
 */
export function formatCountdown(targetSecondsOrIso: number | string): string {
  let totalSeconds: number;

  if (typeof targetSecondsOrIso === "string") {
    const diffMs = new Date(targetSecondsOrIso).getTime() - Date.now();
    totalSeconds = Math.max(0, Math.floor(diffMs / 1000));
  } else {
    totalSeconds = Math.max(0, Math.floor(targetSecondsOrIso));
  }

  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  if (hours > 0) {
    return `${hours}h ${String(minutes).padStart(2, "0")}m`;
  }

  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

/**
 * Calculates percentage savings relative to an original price.
 */
export function calculateSavingsPercent(
  originalAmount: number,
  discountedAmount: number
): number {
  if (originalAmount <= 0 || discountedAmount >= originalAmount) {
    return 0;
  }

  return Math.round(((originalAmount - discountedAmount) / originalAmount) * 100);
}
