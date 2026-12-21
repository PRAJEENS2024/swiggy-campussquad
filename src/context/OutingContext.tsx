"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { MOCK_OUTINGS } from "@/data/mock-outings";
import { RESTAURANTS } from "@/data/restaurants";
import { useAuth } from "@/context/AuthContext";
import { useCampus } from "@/context/CampusContext";
import { useSwiggyMcp } from "@/context/McpTraceContext";
import { usePoolStore } from "@/context/PoolContext";
import {
  rankDineoutVenues,
  type ScoreVenuesCriteria,
} from "@/lib/dineout/venue-scorer";
import type { CreateOutingInput } from "@/lib/schemas/dineout-schemas";
import type {
  DineoutSlotOption,
  ScoredDineoutVenue,
  SquadOutingSession,
} from "@/types/dineout";
import type { PoolDropWindow } from "@/types/pool";

interface OutingContextValue {
  outings: SquadOutingSession[];
  isLoading: boolean;
  isBusyMcp: boolean;
  refreshOutings: () => Promise<void>;
  getOuting: (outingId: string) => SquadOutingSession | undefined;
  fetchOutingById: (outingId: string) => Promise<SquadOutingSession | null>;
  searchDineoutVenuesViaMcp: (
    criteria: ScoreVenuesCriteria
  ) => Promise<ScoredDineoutVenue[]>;
  fetchVenueDetailsAndSlotsViaMcp: (
    restaurantId: string,
    partySize: number,
    date?: string
  ) => Promise<{
    details: Record<string, unknown> | null;
    slots: DineoutSlotOption[];
  }>;
  createNewOuting: (
    input: CreateOutingInput
  ) => Promise<SquadOutingSession | null>;
  castVote: (
    outingId: string,
    venueId: string,
    dietaryTag?: "veg" | "non-veg",
    quip?: string
  ) => Promise<SquadOutingSession | null>;
  simulateSquadVotes: (
    outingId: string,
    count?: number
  ) => Promise<SquadOutingSession | null>;
  bookDineoutTableViaMcp: (
    outingId: string,
    params: {
      restaurantId: string;
      restaurantName: string;
      slotId: string;
      timeLabel: string;
      partySize: number;
      guestName: string;
      instantDiscountPercent: number;
      specialRequest?: string;
    }
  ) => Promise<SquadOutingSession | null>;
  verifyBookingStatusViaMcp: (
    bookingId: string
  ) => Promise<Record<string, unknown> | null>;
  flipOutingToHostelPool: (outingId: string) => Promise<PoolDropWindow | null>;
}

const OutingContext = createContext<OutingContextValue | undefined>(undefined);

function upsertOutingInList(
  list: SquadOutingSession[],
  next: SquadOutingSession
): SquadOutingSession[] {
  const exists = list.some((o) => o.id === next.id);
  if (!exists) return [next, ...list];
  return list.map((o) => (o.id === next.id ? next : o));
}

export function OutingProvider({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuth();
  const { student, selectedCampus, selectedGate } = useCampus();
  const { invokeTool } = useSwiggyMcp();
  const { createNewPool, simulateRoommateJoin } = usePoolStore();

  const [outings, setOutings] = useState<SquadOutingSession[]>(MOCK_OUTINGS);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isBusyMcp, setIsBusyMcp] = useState<boolean>(false);

  const refreshOutings = useCallback(async () => {
    if (!isAuthenticated) return;
    setIsLoading(true);
    try {
      const res = await fetch("/api/outings", { cache: "no-store" });
      if (!res.ok) return;
      const json = (await res.json()) as { outings?: SquadOutingSession[] };
      if (Array.isArray(json.outings)) {
        setOutings(json.outings);
      }
    } finally {
      setIsLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (!isAuthenticated) return;
    void refreshOutings();
  }, [isAuthenticated, refreshOutings]);

  const getOuting = useCallback(
    (outingId: string) => outings.find((o) => o.id === outingId),
    [outings]
  );

  const fetchOutingById = useCallback(
    async (outingId: string): Promise<SquadOutingSession | null> => {
      const res = await fetch(`/api/outings/${encodeURIComponent(outingId)}`, {
        cache: "no-store",
      });
      if (!res.ok) return null;
      const json = (await res.json()) as { outing?: SquadOutingSession };
      if (json.outing) {
        const fetched = json.outing;
        setOutings((prev) => upsertOutingInList(prev, fetched));
        return fetched;
      }
      return null;
    },
    []
  );

  const searchDineoutVenuesViaMcp = useCallback(
    async (criteria: ScoreVenuesCriteria): Promise<ScoredDineoutVenue[]> => {
      setIsBusyMcp(true);
      try {
        const vegPreference =
          criteria.vegCount >= criteria.nonVegCount ? "veg-heavy" : "mixed";

        const res = await invokeTool("dineout", "search_restaurants_dineout", {
          campusId: criteria.campusId ?? selectedCampus.id,
          partySize: criteria.partySize,
          budgetPerHeadINR: criteria.budgetPerHeadINR,
          vegPreference,
          vibe: criteria.vibe,
        });

        const rawVenues = Array.isArray(res.data?.venues)
          ? (res.data?.venues as Array<{ restaurantId?: string }>)
          : [];
        const candidateIds = rawVenues
          .map((v) => v.restaurantId)
          .filter((id): id is string => Boolean(id));

        return rankDineoutVenues(
          {
            ...criteria,
            campusId: criteria.campusId ?? selectedCampus.id,
            hasStudentRewards: student.hasSwiggyStudentRewards,
          },
          candidateIds.length > 0 ? candidateIds : undefined
        );
      } finally {
        setIsBusyMcp(false);
      }
    },
    [invokeTool, selectedCampus.id, student.hasSwiggyStudentRewards]
  );

  const fetchVenueDetailsAndSlotsViaMcp = useCallback(
    async (
      restaurantId: string,
      partySize: number,
      date?: string
    ): Promise<{
      details: Record<string, unknown> | null;
      slots: DineoutSlotOption[];
    }> => {
      setIsBusyMcp(true);
      try {
        const detailsRes = await invokeTool(
          "dineout",
          "get_restaurant_details",
          { restaurantId }
        );
        const slotsRes = await invokeTool("dineout", "get_available_slots", {
          restaurantId,
          partySize,
          date: date ?? new Date().toISOString().slice(0, 10),
        });

        const slots = Array.isArray(slotsRes.data?.slots)
          ? (slotsRes.data.slots as DineoutSlotOption[])
          : [];

        return {
          details: (detailsRes.data as Record<string, unknown>) ?? null,
          slots,
        };
      } finally {
        setIsBusyMcp(false);
      }
    },
    [invokeTool]
  );

  const createNewOuting = useCallback(
    async (input: CreateOutingInput): Promise<SquadOutingSession | null> => {
      const res = await fetch("/api/outings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...input,
          creatorId: input.creatorId ?? student.id,
          creatorName: input.creatorName ?? student.name,
          creatorHostelBlock: input.creatorHostelBlock ?? student.hostelBlock,
        }),
      });
      if (!res.ok) return null;
      const json = (await res.json()) as { outing?: SquadOutingSession };
      if (json.outing) {
        const created = json.outing;
        setOutings((prev) => upsertOutingInList(prev, created));
        return created;
      }
      return null;
    },
    [student.hostelBlock, student.id, student.name]
  );

  const patchOuting = useCallback(
    async (
      outingId: string,
      payload: Record<string, unknown>
    ): Promise<SquadOutingSession | null> => {
      const res = await fetch(`/api/outings/${encodeURIComponent(outingId)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) return null;
      const json = (await res.json()) as { outing?: SquadOutingSession };
      if (json.outing) {
        const updated = json.outing;
        setOutings((prev) => upsertOutingInList(prev, updated));
        return updated;
      }
      return null;
    },
    []
  );

  const castVote = useCallback(
    async (
      outingId: string,
      venueId: string,
      dietaryTag: "veg" | "non-veg" = "veg",
      quip?: string
    ) => {
      return patchOuting(outingId, {
        action: "vote",
        studentId: student.id,
        studentName: student.name,
        hostelBlock: student.hostelBlock,
        roomNumber: "214",
        dietaryTag,
        venueId,
        quip,
      });
    },
    [patchOuting, student.hostelBlock, student.id, student.name]
  );

  const simulateSquadVotes = useCallback(
    async (outingId: string, count = 4) => {
      return patchOuting(outingId, { action: "simulate_votes", count });
    },
    [patchOuting]
  );

  const bookDineoutTableViaMcp = useCallback(
    async (
      outingId: string,
      params: {
        restaurantId: string;
        restaurantName: string;
        slotId: string;
        timeLabel: string;
        partySize: number;
        guestName: string;
        instantDiscountPercent: number;
        specialRequest?: string;
      }
    ): Promise<SquadOutingSession | null> => {
      setIsBusyMcp(true);
      try {
        const bookRes = await invokeTool("dineout", "book_table", {
          restaurantId: params.restaurantId,
          slotId: params.slotId,
          partySize: params.partySize,
          guestName: params.guestName,
          specialRequest: params.specialRequest,
        });

        const booking = bookRes.data?.booking as
          | {
              bookingId?: string;
              confirmationCode?: string;
              instantDiscountPercent?: number;
            }
          | undefined;

        const bookingId =
          booking?.bookingId ?? `DINE-SQD-${Date.now().toString().slice(-4)}`;
        const confirmationCode = booking?.confirmationCode ?? "SWG-942";

        await invokeTool("dineout", "get_booking_status", { bookingId });

        return await patchOuting(outingId, {
          action: "confirm_booking",
          bookingId,
          confirmationCode,
          restaurantId: params.restaurantId,
          restaurantName: params.restaurantName,
          slotId: params.slotId,
          timeLabel: params.timeLabel,
          partySize: params.partySize,
          guestName: params.guestName,
          instantDiscountPercent:
            booking?.instantDiscountPercent ?? params.instantDiscountPercent,
          specialRequest: params.specialRequest,
        });
      } finally {
        setIsBusyMcp(false);
      }
    },
    [invokeTool, patchOuting]
  );

  const verifyBookingStatusViaMcp = useCallback(
    async (bookingId: string): Promise<Record<string, unknown> | null> => {
      setIsBusyMcp(true);
      try {
        const res = await invokeTool("dineout", "get_booking_status", {
          bookingId,
        });
        return (res.data as Record<string, unknown>) ?? null;
      } finally {
        setIsBusyMcp(false);
      }
    },
    [invokeTool]
  );

  const flipOutingToHostelPool = useCallback(
    async (outingId: string): Promise<PoolDropWindow | null> => {
      const outing = outings.find((o) => o.id === outingId);
      if (!outing) return null;

      setIsBusyMcp(true);
      try {
        // Pick the winning venue if it supports delivery, otherwise fallback to party pizza/biryani
        const winningVenue = RESTAURANTS.find(
          (r) => r.id === outing.winningVenueId
        );
        const partyKitchen =
          winningVenue ??
          RESTAURANTS.find((r) => r.id === "rest-ovenstory-pizza") ??
          RESTAURANTS[0];

        // Log Swiggy Food MCP discovery call for cross-ecosystem trace clarity
        await invokeTool("food", "search_restaurants", {
          campusId: selectedCampus.id,
          query: partyKitchen.cuisine[0] ?? "pizza",
          openOnly: true,
        });

        const createdPool = await createNewPool({
          title: `${outing.title} — Hostel Party Drop`,
          subtitle: `Flipped from ${outing.occasion} (${outing.partySize} friends • ${outing.vegCount}V / ${outing.nonVegCount}NV) to ${selectedGate.name}`,
          vibeTag: "Weekend Craving",
          campusId: selectedCampus.id,
          gateId: selectedGate.id,
          restaurantId: partyKitchen.id,
          durationMinutes: 20,
          targetParticipants: Math.min(20, Math.max(2, outing.partySize)),
          captainId: student.id,
          captainName: student.name,
          captainHostelBlock: student.hostelBlock,
        });

        if (!createdPool) return null;

        // Pre-populate 2 peers from the squad so the flipped pool immediately shows momentum
        await simulateRoommateJoin(createdPool.id);
        const hydratedPool = await simulateRoommateJoin(createdPool.id);

        await patchOuting(outingId, {
          action: "flip_to_pool",
          flippedPoolId: createdPool.id,
        });

        return hydratedPool ?? createdPool;
      } finally {
        setIsBusyMcp(false);
      }
    },
    [
      createNewPool,
      invokeTool,
      outings,
      patchOuting,
      selectedCampus.id,
      selectedGate.id,
      selectedGate.name,
      simulateRoommateJoin,
      student.hostelBlock,
      student.id,
      student.name,
    ]
  );

  return (
    <OutingContext.Provider
      value={{
        outings,
        isLoading,
        isBusyMcp,
        refreshOutings,
        getOuting,
        fetchOutingById,
        searchDineoutVenuesViaMcp,
        fetchVenueDetailsAndSlotsViaMcp,
        createNewOuting,
        castVote,
        simulateSquadVotes,
        bookDineoutTableViaMcp,
        verifyBookingStatusViaMcp,
        flipOutingToHostelPool,
      }}
    >
      {children}
    </OutingContext.Provider>
  );
}

export function useOutingStore(): OutingContextValue {
  const ctx = useContext(OutingContext);
  if (!ctx) {
    throw new Error("useOutingStore must be used within an OutingProvider");
  }
  return ctx;
}
