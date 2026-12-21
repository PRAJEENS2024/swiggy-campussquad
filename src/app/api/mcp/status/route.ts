import { NextRequest, NextResponse } from "next/server";
import { getServerEndpointUrl, getToolsForServer } from "@/lib/mcp/registry";
import { getMcpSession, resolveLiveAccessToken } from "@/lib/mcp/session";
import { requireAuth } from "@/lib/security/auth-guard";
import type { McpAuthStatus } from "@/types/mcp";

export async function GET(request: NextRequest) {
  const authGuard = await requireAuth(request, {
    roles: ["student", "captain", "admin"],
    checkCsrf: false,
    rateLimitKey: "mcp:status",
    rateLimitMax: 120,
  });
  if (!authGuard.ok) return authGuard.response;
  const auth = await resolveLiveAccessToken();
  const session = await getMcpSession();

  const foodTools = getToolsForServer("food");
  const dineoutTools = getToolsForServer("dineout");

  const statusPayload: McpAuthStatus & {
    toolCounts: { food: number; dineout: number; total: number };
    sessionExpired: boolean;
  } = {
    connected: Boolean(auth.token),
    hasLiveToken: Boolean(auth.token),
    expiresAtIso: auth.expiresAtIso,
    connectedServers: auth.token
      ? session
        ? [session.server]
        : ["food", "dineout"]
      : [],
    authMethod:
      auth.source === "oauth_cookie"
        ? "oauth2.1_pkce"
        : auth.source === "env_token"
        ? "env_token"
        : "none",
    foodEndpoint: getServerEndpointUrl("food"),
    dineoutEndpoint: getServerEndpointUrl("dineout"),
    defaultMode: process.env.SWIGGY_MCP_MODE === "live" ? "live" : "sandbox",
    toolCounts: {
      food: foodTools.length,
      dineout: dineoutTools.length,
      total: foodTools.length + dineoutTools.length,
    },
    sessionExpired: auth.expired,
  };

  return NextResponse.json(statusPayload, {
    status: 200,
    headers: { "Cache-Control": "no-store, private" },
  });
}
