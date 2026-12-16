import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { invokeSwiggyMcpTool } from "@/lib/mcp/router";

const invokePayloadSchema = z.object({
  server: z.enum(["food", "dineout"]),
  tool: z.string().min(1),
  arguments: z.record(z.string(), z.unknown()).optional().default({}),
  mode: z.enum(["live", "sandbox"]).optional(),
});

export async function POST(request: NextRequest) {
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

  const result = await invokeSwiggyMcpTool({
    server: parsed.data.server,
    tool: parsed.data.tool,
    arguments: parsed.data.arguments,
    mode: parsed.data.mode,
  });

  return NextResponse.json(result, {
    status: result.ok ? 200 : 422,
  });
}
