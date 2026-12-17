import type {
  OutingOccasionLabel,
  OutingVibe,
  ParsedOutingPrompt,
} from "@/types/dineout";

export interface CampusOutingPromptPreset {
  id: string;
  label: string;
  prompt: string;
}

export const CAMPUS_OUTING_PRESETS: CampusOutingPromptPreset[] = [
  {
    id: "preset-bday",
    label: "Block B Birthday (8 · ₹400)",
    prompt:
      "8 friends, ₹400/head max, 3 veg + 5 non-veg, birthday treat tonight 8 PM",
  },
  {
    id: "preset-club",
    label: "Coding Club Dinner (10 · ₹450)",
    prompt:
      "10 club members, ₹450 per head, 6 veg + 4 non-veg, club dinner at 8:30 PM",
  },
  {
    id: "preset-exam",
    label: "Post-Exam Chill (6 · ₹350)",
    prompt:
      "6 roommates, ₹350/head budget, 4 veg + 2 non-veg, post-exam party 7:30 PM",
  },
  {
    id: "preset-farewell",
    label: "Wing Farewell (12 · ₹500)",
    prompt:
      "12 wingmates, ₹500/head max, 5 veg + 7 non-veg, wing farewell dinner 9 PM",
  },
];

export function parseSquadOutingPrompt(rawPrompt: string): ParsedOutingPrompt {
  const text = rawPrompt.trim();
  const lower = text.toLowerCase();

  // 1. Party size extraction
  let partySize = 8;
  const sizeMatch =
    lower.match(
      /(\d{1,2})\s*(friends|people|folks|students|roommates|wingmates|members|guests|of us|pax)/i
    ) ?? lower.match(/party\s*of\s*(\d{1,2})/i);
  if (sizeMatch?.[1]) {
    partySize = Math.min(24, Math.max(2, Number.parseInt(sizeMatch[1], 10)));
  }

  // 2. Budget per head extraction
  let budgetPerHeadINR = 400;
  const budgetMatch =
    lower.match(/(?:₹|rs\.?|inr)\s*(\d{2,4})\s*(?:\/|\s*per)?\s*(?:head|person|pp|each)?/i) ??
    lower.match(/(\d{2,4})\s*(?:\/|\s*per)\s*(?:head|person|pp)/i) ??
    lower.match(/budget\s*(?:of)?\s*(\d{2,4})/i);
  if (budgetMatch?.[1]) {
    budgetPerHeadINR = Math.min(
      2500,
      Math.max(150, Number.parseInt(budgetMatch[1], 10))
    );
  }

  // 3. Dietary split extraction
  let vegCount: number | null = null;
  let nonVegCount: number | null = null;

  const vegMatch = lower.match(/(\d{1,2})\s*veg(?!\s*-?non)/i);
  const nonVegMatch = lower.match(/(\d{1,2})\s*non[\s-]*veg/i);

  if (vegMatch?.[1]) {
    vegCount = Number.parseInt(vegMatch[1], 10);
  }
  if (nonVegMatch?.[1]) {
    nonVegCount = Number.parseInt(nonVegMatch[1], 10);
  }

  if (lower.includes("pure veg") || lower.includes("all veg")) {
    vegCount = partySize;
    nonVegCount = 0;
  } else if (vegCount !== null && nonVegCount !== null) {
    // Adjust partySize if explicit dietary sum exceeds detected party size
    if (!sizeMatch) {
      partySize = Math.min(24, Math.max(2, vegCount + nonVegCount));
    }
  } else if (vegCount !== null) {
    vegCount = Math.min(partySize, vegCount);
    nonVegCount = Math.max(0, partySize - vegCount);
  } else if (nonVegCount !== null) {
    nonVegCount = Math.min(partySize, nonVegCount);
    vegCount = Math.max(0, partySize - nonVegCount);
  } else {
    vegCount = Math.round(partySize * 0.4);
    nonVegCount = Math.max(0, partySize - vegCount);
  }

  // Normalize sum cleanly to partySize
  if (vegCount + nonVegCount !== partySize) {
    const clampedVeg = Math.min(partySize, Math.max(0, vegCount));
    vegCount = clampedVeg;
    nonVegCount = Math.max(0, partySize - clampedVeg);
  }

  // 4. Occasion & Vibe
  let occasion: OutingOccasionLabel = "Birthday Treat";
  let vibe: OutingVibe = "birthday-bash";

  if (lower.includes("farewell") || lower.includes("wing")) {
    occasion = "Wing Farewell";
    vibe = "club-farewell";
  } else if (
    lower.includes("club") ||
    lower.includes("hackathon") ||
    lower.includes("team")
  ) {
    occasion = "Club Dinner";
    vibe = "post-exam-treat";
  } else if (lower.includes("exam") || lower.includes("quiz") || lower.includes("chill")) {
    occasion = "Post-Exam Party";
    vibe = "post-exam-treat";
  } else if (lower.includes("midnight") || lower.includes("late night")) {
    occasion = "Midnight Hangout";
    vibe = "late-night-hangout";
  } else if (lower.includes("birthday") || lower.includes("bday") || lower.includes("treat")) {
    occasion = "Birthday Treat";
    vibe = "birthday-bash";
  }

  // 5. Time preference
  let timePreference = "8:00 PM Tonight";
  const timeMatch = text.match(/(\d{1,2}(?::\d{2})?\s*(?:am|pm))/i);
  if (timeMatch?.[1]) {
    timePreference = `${timeMatch[1].toUpperCase()} Tonight`;
  } else if (lower.includes("midnight") || lower.includes("late")) {
    timePreference = "10:30 PM Late Night";
  }

  return {
    rawPrompt: text || CAMPUS_OUTING_PRESETS[0].prompt,
    partySize,
    budgetPerHeadINR,
    vegCount,
    nonVegCount,
    occasion,
    vibe,
    timePreference,
    preferredDate: new Date().toISOString().slice(0, 10),
  };
}
