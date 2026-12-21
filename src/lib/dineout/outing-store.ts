import { CAMPUSES } from "@/data/campuses";
import { MOCK_OUTINGS } from "@/data/mock-outings";
import type { CreateOutingInput } from "@/lib/schemas/dineout-schemas";
import type {
  DineoutReservation,
  SquadOutingSession,
  SquadVoteRecord,
} from "@/types/dineout";
import { generateSimulatedSquadVotes } from "./squad-simulator";
import { rankDineoutVenues } from "./venue-scorer";

interface OutingRepositoryState {
  outings: Map<string, SquadOutingSession>;
}

function hydrateInitialOutings(): OutingRepositoryState {
  const outings = new Map<string, SquadOutingSession>();
  for (const seed of MOCK_OUTINGS) {
    const cloned = structuredClone(seed);
    recomputeWinningVenue(cloned);
    outings.set(cloned.id, cloned);
  }
  return { outings };
}

const globalForOutings = globalThis as unknown as {
  __swiggyCampusOutingRepo?: OutingRepositoryState;
};

function getRepo(): OutingRepositoryState {
  if (!globalForOutings.__swiggyCampusOutingRepo) {
    globalForOutings.__swiggyCampusOutingRepo = hydrateInitialOutings();
  }
  return globalForOutings.__swiggyCampusOutingRepo;
}

function recomputeWinningVenue(outing: SquadOutingSession): void {
  if (outing.shortlistedVenues.length === 0) return;

  const counts = new Map<string, number>();
  for (const v of outing.shortlistedVenues) {
    counts.set(v.restaurantId, 0);
  }
  for (const vote of outing.votes) {
    if (counts.has(vote.venueId)) {
      counts.set(vote.venueId, (counts.get(vote.venueId) ?? 0) + 1);
    }
  }

  let bestVenueId = outing.shortlistedVenues[0].restaurantId;
  let bestCount = -1;
  for (const v of outing.shortlistedVenues) {
    const c = counts.get(v.restaurantId) ?? 0;
    if (c > bestCount) {
      bestCount = c;
      bestVenueId = v.restaurantId;
    }
  }

  outing.winningVenueId = bestVenueId;
}

export function listOutings(campusId?: string): SquadOutingSession[] {
  const repo = getRepo();
  const all = Array.from(repo.outings.values());
  if (!campusId) return all;
  return all.filter((o) => o.campusId === campusId);
}

export function getOutingById(outingId: string): SquadOutingSession | null {
  const repo = getRepo();
  return repo.outings.get(outingId) ?? null;
}

export function createOuting(input: CreateOutingInput): SquadOutingSession {
  const repo = getRepo();
  const campus =
    CAMPUSES.find((c) => c.id === input.campusId) ?? CAMPUSES[0];
  const gate =
    campus.gates.find((g) => g.id === input.gateId) ?? campus.gates[0];

  const scored = rankDineoutVenues(
    {
      campusId: campus.id,
      partySize: input.partySize,
      budgetPerHeadINR: input.budgetPerHeadINR,
      vegCount: input.vegCount,
      nonVegCount: input.nonVegCount,
      vibe: input.vibe,
    },
    input.shortlistedVenueIds
  );

  const id = `outing-${Date.now().toString(36)}`;
  const winningVenueId =
    scored[0]?.restaurantId ?? input.shortlistedVenueIds[0];

  const creatorVote: SquadVoteRecord = {
    id: `vote_${Date.now().toString(36)}`,
    studentId: input.creatorId ?? "stu-arjun-24",
    studentName: input.creatorName ?? "Arjun S.",
    hostelBlock:
      input.creatorHostelBlock ?? gate.hostelBlocks[0] ?? "Boys Hostel · Block A",
    roomNumber: "214",
    dietaryTag: input.vegCount >= input.nonVegCount ? "veg" : "non-veg",
    venueId: winningVenueId,
    quip: "Launched the squad poll — vote fast!",
    votedAtIso: new Date().toISOString(),
  };

  const session: SquadOutingSession = {
    id,
    title: input.title,
    campusId: campus.id,
    gateId: gate.id,
    gateName: gate.name,
    occasion: input.occasion,
    vibe: input.vibe,
    rawPrompt: input.rawPrompt,
    partySize: input.partySize,
    budgetPerHeadINR: input.budgetPerHeadINR,
    vegCount: input.vegCount,
    nonVegCount: input.nonVegCount,
    timePreference: input.timePreference,
    preferredDate: input.preferredDate,
    shortlistedVenues: scored,
    votes: [creatorVote],
    winningVenueId,
    status: "voting",
    creatorId: creatorVote.studentId,
    creatorName: creatorVote.studentName,
    createdAtIso: new Date().toISOString(),
  };

  repo.outings.set(session.id, session);
  return session;
}

export function castSquadVote(
  outingId: string,
  params: {
    studentId: string;
    studentName: string;
    hostelBlock: string;
    roomNumber?: string;
    dietaryTag: "veg" | "non-veg";
    venueId: string;
    quip?: string;
  }
): SquadOutingSession | null {
  const repo = getRepo();
  const outing = repo.outings.get(outingId);
  if (!outing) return null;

  const existingIdx = outing.votes.findIndex(
    (v) => v.studentId === params.studentId
  );

  const nextVote: SquadVoteRecord = {
    id:
      existingIdx >= 0
        ? outing.votes[existingIdx].id
        : `vote_${Date.now().toString(36)}`,
    studentId: params.studentId,
    studentName: params.studentName,
    hostelBlock: params.hostelBlock,
    roomNumber: params.roomNumber ?? "214",
    dietaryTag: params.dietaryTag,
    venueId: params.venueId,
    quip: params.quip,
    votedAtIso: new Date().toISOString(),
  };

  if (existingIdx >= 0) {
    outing.votes[existingIdx] = nextVote;
  } else {
    outing.votes.push(nextVote);
  }

  recomputeWinningVenue(outing);
  return outing;
}

export function simulateSquadVotes(
  outingId: string,
  count = 4
): SquadOutingSession | null {
  const repo = getRepo();
  const outing = repo.outings.get(outingId);
  if (!outing) return null;

  const simulated = generateSimulatedSquadVotes(outing, count);
  outing.votes.push(...simulated);
  recomputeWinningVenue(outing);
  return outing;
}

export function saveReservation(
  outingId: string,
  reservation: Omit<DineoutReservation, "bookedAtIso" | "status">
): SquadOutingSession | null {
  const repo = getRepo();
  const outing = repo.outings.get(outingId);
  if (!outing) return null;

  outing.winningVenueId = reservation.restaurantId;
  outing.status = "booked";
  outing.reservation = {
    ...reservation,
    status: "CONFIRMED",
    bookedAtIso: new Date().toISOString(),
  };
  return outing;
}

export function recordStayInFlip(
  outingId: string,
  flippedPoolId: string
): SquadOutingSession | null {
  const repo = getRepo();
  const outing = repo.outings.get(outingId);
  if (!outing) return null;

  outing.flippedPoolId = flippedPoolId;
  outing.status = "flipped_to_pool";
  return outing;
}

export function resetOutingStore(): SquadOutingSession[] {
  globalForOutings.__swiggyCampusOutingRepo = hydrateInitialOutings();
  return Array.from(
    globalForOutings.__swiggyCampusOutingRepo.outings.values()
  );
}
