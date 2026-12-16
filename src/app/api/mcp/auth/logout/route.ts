import { NextResponse } from "next/server";
import { resetSandboxStore } from "@/lib/mcp/sandbox-store";
import { clearMcpSession } from "@/lib/mcp/session";

export async function POST() {
  await clearMcpSession();
  resetSandboxStore();

  return NextResponse.json(
    {
      ok: true,
      connected: false,
      message: "Swiggy MCP session disconnected and sandbox state reset.",
    },
    { status: 200 }
  );
}
