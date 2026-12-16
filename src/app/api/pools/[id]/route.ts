import { NextRequest, NextResponse } from "next/server";
import {
  getPaidStudentIds,
  getPoolById,
  markPoolOrdered,
  simulateRoommateJoin,
  toggleParticipantCollected,
  toggleParticipantUpiStatus,
  updatePoolCoupon,
  upsertParticipantItem,
} from "@/lib/pool/pool-store";
import { poolPatchActionSchema } from "@/lib/schemas/pool-schemas";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(_request: NextRequest, context: RouteContext) {
  const { id } = await context.params;
  const pool = getPoolById(id);

  if (!pool) {
    return NextResponse.json(
      { error: `Pool "${id}" not found` },
      { status: 404 }
    );
  }

  return NextResponse.json(
    {
      pool,
      paidStudentIds: getPaidStudentIds(id),
    },
    { status: 200 }
  );
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  const { id } = await context.params;
  const existing = getPoolById(id);

  if (!existing) {
    return NextResponse.json(
      { error: `Pool "${id}" not found` },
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

  const parsed = poolPatchActionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: parsed.error.issues[0]?.message ?? "Invalid pool update action",
        issues: parsed.error.issues,
      },
      { status: 400 }
    );
  }

  const action = parsed.data;
  let updated = existing;

  switch (action.action) {
    case "upsert_item": {
      updated =
        upsertParticipantItem(id, {
          studentId: action.studentId,
          studentName: action.studentName,
          hostelBlock: action.hostelBlock,
          roomNumber: action.roomNumber,
          menuItemId: action.menuItemId,
          quantityDelta: action.quantityDelta,
        }) ?? existing;
      break;
    }
    case "simulate_join": {
      updated = simulateRoommateJoin(id) ?? existing;
      break;
    }
    case "apply_coupon": {
      updated =
        updatePoolCoupon(id, action.couponCode, action.discountINR) ?? existing;
      break;
    }
    case "toggle_upi": {
      updated = toggleParticipantUpiStatus(id, action.studentId) ?? existing;
      break;
    }
    case "toggle_collected": {
      updated = toggleParticipantCollected(id, action.studentId) ?? existing;
      break;
    }
    case "checkout": {
      updated =
        markPoolOrdered(id, {
          orderId: action.orderId,
          paymentMethod: action.paymentMethod,
          riderName: action.riderName,
          etaMinutes: action.etaMinutes,
        }) ?? existing;
      break;
    }
  }

  return NextResponse.json(
    {
      ok: true,
      pool: updated,
      paidStudentIds: getPaidStudentIds(id),
    },
    { status: 200 }
  );
}
