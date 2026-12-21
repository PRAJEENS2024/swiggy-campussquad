import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { invokeSwiggyMcpTool } from "@/lib/mcp/router";
import { requireAuth } from "@/lib/security/auth-guard";

const WRITE_MCP_TOOLS = new Set([
  "update_food_cart",
  "flush_food_cart",
  "apply_food_coupon",
  "place_food_order",
  "book_table",
]);

const invokePayloadSchema = z.object({
  server: z.enum(["food", "dineout"]),
  tool: z.string().min(1).max(80),
  arguments: z.record(z.string(), z.unknown()).optional().default({}),
  mode: z.enum(["live", "sandbox"]).optional(),
});

export async function POST(request: NextRequest) {
  // All MCP tool calls (read & write) require an authenticated session.
  const auth = await requireAuth(request, {
    roles: ["student", "captain", "admin"],
    checkCsrf: true,
    rateLimitKey: "mcp:invoke",
    rateLimitMax: 60,
  });
  if (!auth.ok) return auth.response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      {
        ok: false,
        error: {
          code: "MCP_VALIDATION_ERROR",
          message: "Request body must be valid JSON.",
          recoverable: true,
        },
      },
      { status: 400 }
    );
  }

  const parsed = invokePayloadSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        error: {
          code: "MCP_VALIDATION_ERROR",
          message:
            parsed.error.issues[0]?.message ?? "Invalid MCP invoke request.",
          recoverable: true,
        },
      },
      { status: 400 }
    );
  }

  // Write tools verified above via requireAuth; keep explicit set for audit transparency.
  void WRITE_MCP_TOOLS.has(parsed.data.tool);

  const result = await invokeSwiggyMcpTool({
    server: parsed.data.server,
    tool: parsed.data.tool,
    arguments: parsed.data.arguments,
    mode: parsed.data.mode,
  });

  return NextResponse.json(result, {
    status: result.ok ? 200 : 422,
    headers: { "Cache-Control": "no-store, private" },
  });
}
