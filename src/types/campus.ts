export type McpExecutionMode = "sandbox" | "live";

export type HostelType = "boys" | "girls";

export const HOSTEL_BLOCKS = ["A", "B", "C", "D", "E", "F"] as const;
export type HostelBlock = (typeof HOSTEL_BLOCKS)[number];

export interface HostelGate {
  id: string;
  hostelType?: HostelType;
  name: string;
  landmark: string;
  hostelBlocks: string[];
  avgWaitMinutes: number;
  batchedWaitMinutes: number;
  activePoolsCount: number;
  coordinates: {
    lat: number;
    lng: number;
  };
}

export interface Campus {
  id: string;
  name: string;
  shortName: string;
  city: string;
  state: string;
  emailDomain: string;
  activeStudentCount: number;
  avgDailyBatchedOrders: number;
  avgSavingsPerStudentINR: number;
  blocks: readonly HostelBlock[];
  gates: HostelGate[];
}

export interface VerifiedStudent {
  id: string;
  name: string;
  collegeEmail: string;
  rollNumber: string;
  campusId: string;
  hostelType: HostelType;
  hostelBlock: string;
  blockCode: HostelBlock;
  gateId: string;
  isVerified: boolean;
  hasSwiggyStudentRewards: boolean;
  rewardTier: "Campus Starter" | "Squad Captain" | "Hostel Legend";
  lifetimeSavedINR: number;
}

export function formatHostelLabel(hostelType: HostelType): string {
  return hostelType === "girls" ? "Girls Hostel" : "Boys Hostel";
}

export function formatHostelDropPoint(
  hostelType: HostelType,
  block: HostelBlock
): string {
  return `${formatHostelLabel(hostelType)} · Block ${block}`;
}
