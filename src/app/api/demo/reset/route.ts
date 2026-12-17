import { NextResponse } from "next/server";
import { resetOutingStore } from "@/lib/dineout/outing-store";
import { resetSandboxStore } from "@/lib/mcp/sandbox-store";
import { resetPoolStore } from "@/lib/pool/pool-store";

export async function POST() {
  const pools = resetPoolStore();
  const outings = resetOutingStore();
  resetSandboxStore();

  return NextResponse.json(
    {
      ok: true,
      message:
        "Restored seeded Hostel Pool-Drops, Squad Outings, and Swiggy MCP Sandbox state.",
      counts: {
        pools: pools.length,
        outings: outings.length,
      },
      timestampIso: new Date().toISOString(),
    },
    { status: 200 }
  );
}
