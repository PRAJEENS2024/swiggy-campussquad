import { CAMPUSES } from "@/data/campuses";
import type { SquadOutingSession, SquadVoteRecord } from "@/types/dineout";

interface SimulatedSquadVoter {
  studentId: string;
  studentName: string;
  roomNumber: string;
  dietaryTag: "veg" | "non-veg";
  quip: string;
}

const SQUAD_VOTERS: SimulatedSquadVoter[] = [
  {
    studentId: "stu-vote-riya",
    studentName: "Riya K.",
    roomNumber: "Room 108",
    dietaryTag: "veg",
    quip: "35% Dineout off + paneer bowls keeps us under budget!",
  },
  {
    studentId: "stu-vote-kabir",
    studentName: "Kabir M.",
    roomNumber: "Room 305",
    dietaryTag: "non-veg",
    quip: "Long booth seating for all of us — I'm in!",
  },
  {
    studentId: "stu-vote-ananya",
    studentName: "Ananya V.",
    roomNumber: "Room 412",
    dietaryTag: "veg",
    quip: "Zero cover charge + Student DineCash is clutch.",
  },
  {
    studentId: "stu-vote-rohan",
    studentName: "Rohan P.",
    roomNumber: "Room 219",
    dietaryTag: "non-veg",
    quip: "8 PM slot works right after lab wrap-up!",
  },
  {
    studentId: "stu-vote-tanya",
    studentName: "Tanya B.",
    roomNumber: "Room 501",
    dietaryTag: "veg",
    quip: "Awesome veg starters too, locking my vote!",
  },
  {
    studentId: "stu-vote-dev",
    studentName: "Devansh R.",
    roomNumber: "Room 618",
    dietaryTag: "non-veg",
    quip: "Let's book before the 8 PM group booth fills up!",
  },
];

export function generateSimulatedSquadVotes(
  outing: SquadOutingSession,
  count = 4
): SquadVoteRecord[] {
  const existingVoterIds = new Set(outing.votes.map((v) => v.studentId));
  const campus =
    CAMPUSES.find((c) => c.id === outing.campusId) ?? CAMPUSES[0];
  const gate =
    campus.gates.find((g) => g.id === outing.gateId) ?? campus.gates[0];

  const shortlisted = outing.shortlistedVenues;
  if (shortlisted.length === 0) return [];

  // Bias votes toward the top-AI-match venue so consensus forms cleanly in demos
  const topVenueId = shortlisted[0].restaurantId;
  const secondVenueId =
    shortlisted[1]?.restaurantId ?? shortlisted[0].restaurantId;

  const availablePeers = SQUAD_VOTERS.filter(
    (peer) => !existingVoterIds.has(peer.studentId)
  );

  const generated: SquadVoteRecord[] = [];
  for (let i = 0; i < count; i++) {
    const template =
      availablePeers[i] ?? {
        studentId: `stu-vote-sim-${Date.now().toString(36)}-${i}`,
        studentName: `Friend #${outing.votes.length + i + 1}`,
        roomNumber: `Room ${201 + i * 7}`,
        dietaryTag: i % 2 === 0 ? ("veg" as const) : ("non-veg" as const),
        quip: "Works for my budget, count me in!",
      };

    const targetVenueId = i === 2 && shortlisted.length > 1 ? secondVenueId : topVenueId;
    const blockCode =
      gate.hostelBlocks[(outing.votes.length + i) % gate.hostelBlocks.length] ??
      "Block A";
    const hostelBlock = `${gate.name} · ${blockCode}`;

    generated.push({
      id: `vote_sim_${Date.now().toString(36)}_${i}`,
      studentId: template.studentId,
      studentName: template.studentName,
      hostelBlock,
      roomNumber: template.roomNumber,
      dietaryTag: template.dietaryTag,
      venueId: targetVenueId,
      quip: template.quip,
      votedAtIso: new Date().toISOString(),
    });
  }

  return generated;
}
