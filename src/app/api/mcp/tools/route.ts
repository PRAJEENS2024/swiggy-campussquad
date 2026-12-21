import { NextRequest, NextResponse } from "next/server";
import {
  ALL_SWIGGY_MCP_TOOLS,
  getToolsForServer,
  getToolsGroupedByStage,
} from "@/lib/mcp/registry";
import { requireAuth } from "@/lib/security/auth-guard";
import type { McpServerKey } from "@/types/mcp";

export async function GET(request: NextRequest) {
  const auth = await requireAuth(request, {
    roles: ["student", "captain", "admin"],
    checkCsrf: false,
    rateLimitKey: "mcp:tools",
    rateLimitMax: 120,
  });
  if (!auth.ok) return auth.response;
  const serverParam = request.nextUrl.searchParams.get("server");

  if (serverParam && serverParam !== "food" && serverParam !== "dineout") {
    return NextResponse.json(
      {
        error: "Invalid server filter. Expected 'food' or 'dineout'.",
      },
      { status: 400 }
    );
  }

  const server = (serverParam as McpServerKey | null) ?? undefined;
  const tools = server ? getToolsForServer(server) : ALL_SWIGGY_MCP_TOOLS;

  return NextResponse.json(
    {
      server: server ?? "all",
      count: tools.length,
      tools,
      byStage: getToolsGroupedByStage(server),
    },
    {
      status: 200,
      headers: { "Cache-Control": "no-store, private" },
    }
  );
}
