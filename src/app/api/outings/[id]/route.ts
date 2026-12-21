import { NextRequest, NextResponse } from "next/server";
import {
  castSquadVote,
  getOutingById,
  recordStayInFlip,
  saveReservation,
  simulateSquadVotes,
} from "@/lib/dineout/outing-store";
import { outingPatchActionSchema } from "@/lib/schemas/dineout-schemas";
import { requireAuth } from "@/lib/security/auth-guard";
import { sanitizeText } from "@/lib/security/sanitize";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(request: NextRequest, context: RouteContext) {
  const auth = await requireAuth(request, {
    roles: ["student", "captain", "admin"],
    checkCsrf: false,
    rateLimitKey: "outings:get",
    rateLimitMax: 120,
  });
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const outing = getOutingById(id);

  if (!outing) {
    return NextResponse.json(
      { error: `Outing "${id}" not found` },
      { status: 404, headers: { "Cache-Control": "no-store, private" } }
    );
  }

  return NextResponse.json(
    { outing },
    {
      status: 200,
      headers: { "Cache-Control": "no-store, private" },
    }
  );
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  const auth = await requireAuth(request, {
    roles: ["student", "captain", "admin"],
    rateLimitKey: "outings:patch",
    rateLimitMax: 60,
  });
  if (!auth.ok) return auth.response;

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
      { error: "Invalid JSON payload", code: "BAD_REQUEST" },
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

  const session = auth.session;
  const isPrivileged = session.role === "captain" || session.role === "admin";
  const isCreator =
    Boolean(existing.creatorId) && existing.creatorId === session.userId;
  const canFinalizeOuting = isPrivileged || isCreator;

  const action = parsed.data;
  let updated = existing;

  switch (action.action) {
    case "vote": {
      // Strictly bind vote identity to authenticated server session (1 vote per user ID).
      updated =
        castSquadVote(id, {
          studentId: session.userId,
          studentName: session.name,
          hostelBlock: session.hostelBlock,
          roomNumber: session.roomNumber,
          dietaryTag: action.dietaryTag,
          venueId: action.venueId,
          quip: action.quip ? sanitizeText(action.quip, 140) : undefined,
        }) ?? existing;
      break;
    }
    case "simulate_votes": {
      updated = simulateSquadVotes(id, action.count) ?? existing;
      break;
    }
    case "confirm_booking": {
      if (!canFinalizeOuting) {
        return NextResponse.json(
          {
            error:
              "Forbidden: only the outing creator, captain, or admin can book the squad table.",
            code: "FORBIDDEN",
          },
          { status: 403 }
        );
      }
      updated =
        saveReservation(id, {
          bookingId: sanitizeText(action.bookingId, 40),
          confirmationCode: sanitizeText(action.confirmationCode, 24),
          restaurantId: action.restaurantId,
          restaurantName: sanitizeText(action.restaurantName, 100),
          slotId: action.slotId,
          timeLabel: sanitizeText(action.timeLabel, 40),
          partySize: action.partySize,
          guestName: sanitizeText(action.guestName || session.name, 80),
          instantDiscountPercent: action.instantDiscountPercent,
          specialRequest: action.specialRequest
            ? sanitizeText(action.specialRequest, 180)
            : undefined,
        }) ?? existing;
      break;
    }
    case "flip_to_pool": {
      if (!canFinalizeOuting) {
        return NextResponse.json(
          {
            error:
              "Forbidden: only the outing creator, captain, or admin can trigger Stay-In Hostel Party Flip.",
            code: "FORBIDDEN",
          },
          { status: 403 }
        );
      }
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
