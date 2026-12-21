import {
  HOSTEL_BLOCKS,
  type Campus,
  type VerifiedStudent,
} from "@/types/campus";

export const SECE_CAMPUS_ID = "sece-coimbatore";
export const SECE_BOYS_HOSTEL_ID = "sece-boys-hostel";
export const SECE_GIRLS_HOSTEL_ID = "sece-girls-hostel";

export const CAMPUSES: Campus[] = [
  {
    id: SECE_CAMPUS_ID,
    name: "Sri Eshwar College of Engineering",
    shortName: "Sri Eshwar College of Engineering",
    city: "Coimbatore",
    state: "Tamil Nadu",
    emailDomain: "sece.ac.in",
    activeStudentCount: 4200,
    avgDailyBatchedOrders: 186,
    avgSavingsPerStudentINR: 68,
    blocks: HOSTEL_BLOCKS,
    gates: [
      {
        id: SECE_BOYS_HOSTEL_ID,
        hostelType: "boys",
        name: "Boys Hostel",
        landmark: "SECE Boys Hostel Main Arch, Kinathukadavu, Coimbatore",
        hostelBlocks: HOSTEL_BLOCKS.map((b) => `Block ${b}`),
        avgWaitMinutes: 12,
        batchedWaitMinutes: 3,
        activePoolsCount: 4,
        coordinates: { lat: 10.8279, lng: 77.0601 },
      },
      {
        id: SECE_GIRLS_HOSTEL_ID,
        hostelType: "girls",
        name: "Girls Hostel",
        landmark: "SECE Girls Hostel Security Desk, Kinathukadavu, Coimbatore",
        hostelBlocks: HOSTEL_BLOCKS.map((b) => `Block ${b}`),
        avgWaitMinutes: 11,
        batchedWaitMinutes: 3,
        activePoolsCount: 3,
        coordinates: { lat: 10.8286, lng: 77.0612 },
      },
    ],
  },
];

export const SECE_CAMPUS: Campus = CAMPUSES[0];

export const DEFAULT_VERIFIED_STUDENT: VerifiedStudent = {
  id: "stu-sece-24",
  name: "Arjun S.",
  collegeEmail: "arjun.s@sece.ac.in",
  rollNumber: "24CS042",
  campusId: SECE_CAMPUS_ID,
  hostelType: "boys",
  blockCode: "A",
  hostelBlock: "Boys Hostel · Block A",
  gateId: SECE_BOYS_HOSTEL_ID,
  isVerified: true,
  hasSwiggyStudentRewards: true,
  rewardTier: "Squad Captain",
  lifetimeSavedINR: 1420,
};
