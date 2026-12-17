import { NextRequest, NextResponse } from "next/server";
import {
  castSquadVote,
  getOutingById,
  recordStayInFlip,
  saveReservation,
  simulateSquadVotes,
} from "@/lib/dineout/outing-store";
import { outingPatchActionSchema } from "@/lib/schemas/dineout-schemas";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(_request: NextRequest, context: RouteContext) {
  const { id } = await context.params;
  const outing = getOutingById(id);

  if (!outing) {
    return NextResponse.json(
      { error: `Outing "${id}" not found` },
      { status: 404 }
    );
  }

  return NextResponse.json({ outing }, { status: 200 });
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  const { id } = await context.params;
  const existing = getOutingById(id);

  if (!existing) {
    return NextResponse.json(
      { error: `Outing "${id}" not found` },
      { status: 404 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON payload" },
      { status: 400 }
    );
  }

  const parsed = outingPatchActionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: parsed.error.issues[0]?.message ?? "Invalid outing mutation",
        issues: parsed.error.issues,
      },
      { status: 400 }
    );
  }

  const action = parsed.data;
  let updated = existing;

  switch (action.action) {
    case "vote": {
      updated =
        castSquadVote(id, {
          studentId: action.studentId,
          studentName: action.studentName,
          hostelBlock: action.hostelBlock,
          roomNumber: action.roomNumber,
          dietaryTag: action.dietaryTag,
          venueId: action.venueId,
          quip: action.quip,
        }) ?? existing;
      break;
    }
    case "simulate_votes": {
      updated = simulateSquadVotes(id, action.count) ?? existing;
      break;
    }
    case "confirm_booking": {
      updated =
        saveReservation(id, {
          bookingId: action.bookingId,
          confirmationCode: action.confirmationCode,
          restaurantId: action.restaurantId,
          restaurantName: action.restaurantName,
          slotId: action.slotId,
          timeLabel: action.timeLabel,
          partySize: action.partySize,
          guestName: action.guestName,
          instantDiscountPercent: action.instantDiscountPercent,
          specialRequest: action.specialRequest,
        }) ?? existing;
      break;
    }
    case "flip_to_pool": {
      updated = recordStayInFlip(id, action.flippedPoolId) ?? existing;
      break;
    }
  }

  return NextResponse.json(
    {
      ok: true,
      outing: updated,
    },
    { status: 200 }
  );
}
