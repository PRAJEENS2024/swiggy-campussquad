import { NextRequest, NextResponse } from "next/server";
import { resetOutingStore } from "@/lib/dineout/outing-store";
import { resetSandboxStore } from "@/lib/mcp/sandbox-store";
import { resetPoolStore } from "@/lib/pool/pool-store";
import { requireAuth } from "@/lib/security/auth-guard";

export async function POST(request: NextRequest) {
  // Restricted strictly to captain or admin roles.
  const auth = await requireAuth(request, {
    roles: ["captain", "admin"],
    rateLimitKey: "demo:reset",
    rateLimitMax: 15,
  });
  if (!auth.ok) return auth.response;

  const pools = resetPoolStore();
  const outings = resetOutingStore();
  resetSandboxStore();

  return NextResponse.json(
    {
      ok: true,
      message:
        "Restored seeded Hostel Pool-Drops, Squad Outings, and Swiggy MCP Sandbox state.",
      resetBy: {
        userId: auth.session.userId,
        role: auth.session.role,
      },
      counts: {
        pools: pools.length,
        outings: outings.length,
      },
      timestampIso: new Date().toISOString(),
    },
    {
      status: 200,
      headers: { "Cache-Control": "no-store, private" },
    }
  );
}
