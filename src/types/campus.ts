export type McpExecutionMode = "sandbox" | "live";

export interface HostelGate {
  id: string;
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
  gates: HostelGate[];
}

export interface VerifiedStudent {
  id: string;
  name: string;
  collegeEmail: string;
  rollNumber: string;
  campusId: string;
  hostelBlock: string;
  gateId: string;
  isVerified: boolean;
  hasSwiggyStudentRewards: boolean;
  rewardTier: "Campus Starter" | "Squad Captain" | "Hostel Legend";
  lifetimeSavedINR: number;
}
