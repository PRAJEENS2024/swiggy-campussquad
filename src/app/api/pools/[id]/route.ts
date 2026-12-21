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
import { requireAuth } from "@/lib/security/auth-guard";
import { sanitizeText } from "@/lib/security/sanitize";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(request: NextRequest, context: RouteContext) {
  const auth = await requireAuth(request, {
    roles: ["student", "captain", "admin"],
    checkCsrf: false,
    rateLimitKey: "pools:get",
    rateLimitMax: 120,
  });
  if (!auth.ok) return auth.response;

  const { id } = await context.params;
  const pool = getPoolById(id);

  if (!pool) {
    return NextResponse.json(
      { error: `Pool "${id}" not found` },
      { status: 404, headers: { "Cache-Control": "no-store, private" } }
    );
  }

  return NextResponse.json(
    {
      pool,
      paidStudentIds: getPaidStudentIds(id),
    },
    {
      status: 200,
      headers: { "Cache-Control": "no-store, private" },
    }
  );
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  const auth = await requireAuth(request, {
    roles: ["student", "captain", "admin"],
    rateLimitKey: "pools:patch",
    rateLimitMax: 60,
  });
  if (!auth.ok) return auth.response;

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
      { error: "Invalid JSON payload", code: "BAD_REQUEST" },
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

  const session = auth.session;
  const isPrivileged = session.role === "captain" || session.role === "admin";
  const isPoolCreator = existing.participants.some(
    (p) => p.isCaptain && p.studentId === session.userId
  );
  const canLeadPool = isPrivileged || isPoolCreator;

  const action = parsed.data;
  let updated = existing;

  switch (action.action) {
    case "upsert_item": {
      // Students can only modify their own cart items unless captain/admin.
      const targetStudentId = isPrivileged ? action.studentId : session.userId;
      const targetName = isPrivileged
        ? sanitizeText(action.studentName, 80)
        : session.name;
      const targetBlock = isPrivileged
        ? sanitizeText(action.hostelBlock, 60)
        : session.hostelBlock;

      updated =
        upsertParticipantItem(id, {
          studentId: targetStudentId,
          studentName: targetName,
          hostelBlock: targetBlock,
          roomNumber: isPrivileged
            ? action.roomNumber
              ? sanitizeText(action.roomNumber, 30)
              : undefined
            : session.roomNumber,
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
      if (!canLeadPool) {
        return NextResponse.json(
          {
            error:
              "Forbidden: only the pool creator, captain, or admin can force-apply coupons.",
            code: "FORBIDDEN",
          },
          { status: 403 }
        );
      }
      updated =
        updatePoolCoupon(
          id,
          sanitizeText(action.couponCode, 40),
          action.discountINR
        ) ?? existing;
      break;
    }
    case "toggle_upi": {
      if (!canLeadPool && action.studentId !== session.userId) {
        return NextResponse.json(
          {
            error: "Forbidden: you can only update your own UPI payment status.",
            code: "FORBIDDEN",
          },
          { status: 403 }
        );
      }
      updated = toggleParticipantUpiStatus(id, action.studentId) ?? existing;
      break;
    }
    case "toggle_collected": {
      if (!canLeadPool && action.studentId !== session.userId) {
        return NextResponse.json(
          {
            error:
              "Forbidden: you can only mark your own bag as collected.",
            code: "FORBIDDEN",
          },
          { status: 403 }
        );
      }
      updated = toggleParticipantCollected(id, action.studentId) ?? existing;
      break;
    }
    case "checkout": {
      if (!canLeadPool) {
        return NextResponse.json(
          {
            error:
              "Forbidden: only the pool creator, captain, or admin can trigger consolidated checkout.",
            code: "FORBIDDEN",
          },
          { status: 403 }
        );
      }
      updated =
        markPoolOrdered(id, {
          orderId: sanitizeText(action.orderId, 40),
          paymentMethod: sanitizeText(action.paymentMethod, 40),
          riderName: action.riderName
            ? sanitizeText(action.riderName, 60)
            : undefined,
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
