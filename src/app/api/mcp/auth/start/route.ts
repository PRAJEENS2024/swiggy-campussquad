import { NextRequest, NextResponse } from "next/server";
import { discoverSwiggyOAuth } from "@/lib/mcp/oauth-discovery";
import { createSignedOAuthState, generatePkcePair } from "@/lib/mcp/pkce";
import { setPendingPkceState } from "@/lib/mcp/session";
import { requireAuth } from "@/lib/security/auth-guard";
import type { McpServerKey } from "@/types/mcp";

export async function GET(request: NextRequest) {
  const auth = await requireAuth(request, {
    roles: ["student", "captain", "admin"],
    checkCsrf: false,
    rateLimitKey: "mcp:oauth_start",
    rateLimitMax: 20,
  });
  if (!auth.ok) return auth.response;
  const serverParam = request.nextUrl.searchParams.get("server");
  const server: McpServerKey =
    serverParam === "dineout" ? "dineout" : "food";
  const format = request.nextUrl.searchParams.get("format");

  const appUrl =
    process.env.NEXT_PUBLIC_APP_URL?.replace(/\/+$/, "") ||
    request.nextUrl.origin;
  const redirectUri = `${appUrl}/api/mcp/auth/callback`;

  const pkce = generatePkcePair();
  const state = createSignedOAuthState(server);
  const discovery = await discoverSwiggyOAuth(server, redirectUri);

  if (
    !discovery.ok ||
    !discovery.authorizationEndpoint ||
    !discovery.tokenEndpoint
  ) {
    if (format === "redirect") {
      const target = new URL("/mcp", appUrl);
      target.searchParams.set("oauth_status", "discovery_unavailable");
      target.searchParams.set("server", server);
      return NextResponse.redirect(target);
    }

    return NextResponse.json(
      {
        ok: false,
        server,
        redirectUri,
        pkceReady: true,
        discovery,
        action:
          "Upstream Swiggy OAuth 2.1 discovery endpoint is unreachable or gated in this environment. Continue using Schema-Authentic Sandbox Mode or configure SWIGGY_MCP_AUTH_TOKEN in .env.local.",
      },
      { status: 503 }
    );
  }

  const clientId = discovery.clientId ?? "swiggy-campussquad-public-pkce";

  await setPendingPkceState({
    codeVerifier: pkce.codeVerifier,
    state,
    server,
    tokenEndpoint: discovery.tokenEndpoint,
    clientId,
    redirectUri,
    createdAtMs: Date.now(),
  });

  const authUrl = new URL(discovery.authorizationEndpoint);
  authUrl.searchParams.set("response_type", "code");
  authUrl.searchParams.set("client_id", clientId);
  authUrl.searchParams.set("redirect_uri", redirectUri);
  authUrl.searchParams.set("state", state);
  authUrl.searchParams.set("code_challenge", pkce.codeChallenge);
  authUrl.searchParams.set("code_challenge_method", pkce.codeChallengeMethod);
  authUrl.searchParams.set("resource", discovery.resourceUrl);
  if (discovery.scopesSupported.length > 0) {
    authUrl.searchParams.set("scope", discovery.scopesSupported.join(" "));
  }

  if (format === "json") {
    return NextResponse.json(
      {
        ok: true,
        server,
        authorizationUrl: authUrl.toString(),
      },
      { status: 200 }
    );
  }

  return NextResponse.redirect(authUrl.toString());
}
