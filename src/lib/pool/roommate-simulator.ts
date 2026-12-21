import { CAMPUSES } from "@/data/campuses";
import { RESTAURANTS } from "@/data/restaurants";
import type { PoolDropWindow, PoolOrderItem, PoolParticipant } from "@/types/pool";

interface SimulatedPeerTemplate {
  studentId: string;
  studentName: string;
  roomNumber: string;
  preferredTag: "veg" | "non-veg" | "egg" | "jain";
}

const SIMULATED_PEERS: SimulatedPeerTemplate[] = [
  {
    studentId: "stu-sim-aarav",
    studentName: "Aarav M.",
    roomNumber: "Room 304",
    preferredTag: "veg",
  },
  {
    studentId: "stu-sim-diya",
    studentName: "Diya S.",
    roomNumber: "Room 218",
    preferredTag: "non-veg",
  },
  {
    studentId: "stu-sim-karthik",
    studentName: "Karthik N.",
    roomNumber: "Room 412",
    preferredTag: "egg",
  },
  {
    studentId: "stu-sim-sneha",
    studentName: "Sneha R.",
    roomNumber: "Room 109",
    preferredTag: "veg",
  },
  {
    studentId: "stu-sim-vedant",
    studentName: "Vedant P.",
    roomNumber: "Room 516",
    preferredTag: "non-veg",
  },
  {
    studentId: "stu-sim-meera",
    studentName: "Meera K.",
    roomNumber: "Room 207",
    preferredTag: "jain",
  },
];

export interface SimulatedRoommateJoinResult {
  participant: PoolParticipant;
  item: PoolOrderItem;
}

export function generateSimulatedRoommateJoin(
  pool: PoolDropWindow
): SimulatedRoommateJoinResult {
  const existingIds = new Set(pool.participants.map((p) => p.studentId));
  const candidate =
    SIMULATED_PEERS.find((p) => !existingIds.has(p.studentId)) ?? {
      studentId: `stu-sim-${Date.now().toString(36)}`,
      studentName: `Peer #${pool.participants.length + 1}`,
      roomNumber: `Room ${200 + pool.participants.length * 11}`,
      preferredTag: "veg" as const,
    };

  const campus = CAMPUSES.find((c) => c.id === pool.campusId) ?? CAMPUSES[0];
  const gate =
    campus.gates.find((g) => g.id === pool.gateId) ?? campus.gates[0];
  const blockCode =
    gate.hostelBlocks[pool.participants.length % gate.hostelBlocks.length] ??
    "Block A";
  const hostelBlock = `${gate.name} · ${blockCode}`;

  const restaurant =
    RESTAURANTS.find((r) => r.id === pool.restaurantId) ?? RESTAURANTS[0];

  const preferredDish =
    restaurant.menu.find((m) => m.dietaryTag === candidate.preferredTag) ??
    restaurant.menu[pool.participants.length % restaurant.menu.length] ??
    restaurant.menu[0];

  const participant: PoolParticipant = {
    studentId: candidate.studentId,
    studentName: candidate.studentName,
    hostelBlock,
    roomNumber: candidate.roomNumber,
    joinedAtIso: new Date().toISOString(),
  };

  const item: PoolOrderItem = {
    id: `poi_sim_${Date.now().toString(36)}_${Math.floor(Math.random() * 999)}`,
    menuItemId: preferredDish.id,
    itemName: preferredDish.name,
    dietaryTag: preferredDish.dietaryTag,
    quantity: 1,
    unitPriceINR: preferredDish.priceINR,
    orderedByStudentId: participant.studentId,
    orderedByName: participant.studentName,
  };

  return { participant, item };
}
