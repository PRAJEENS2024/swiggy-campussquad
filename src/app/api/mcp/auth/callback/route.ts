import { NextRequest, NextResponse } from "next/server";
import { verifySignedOAuthState } from "@/lib/mcp/pkce";
import {
  clearPendingPkceState,
  getPendingPkceState,
  setMcpSession,
} from "@/lib/mcp/session";

export async function GET(request: NextRequest) {
  const appUrl =
    process.env.NEXT_PUBLIC_APP_URL?.replace(/\/+$/, "") ||
    request.nextUrl.origin;

  const code = request.nextUrl.searchParams.get("code");
  const state = request.nextUrl.searchParams.get("state");
  const oauthError = request.nextUrl.searchParams.get("error");

  if (oauthError) {
    await clearPendingPkceState();
    return NextResponse.redirect(
      `${appUrl}/mcp?connected=false&error=${encodeURIComponent(oauthError)}`
    );
  }

  if (!code || !state) {
    return NextResponse.redirect(
      `${appUrl}/mcp?connected=false&error=missing_code_or_state`
    );
  }

  const verifiedState = verifySignedOAuthState(state);
  const pendingPkce = await getPendingPkceState();

  if (
    !verifiedState ||
    !pendingPkce ||
    pendingPkce.state !== state
  ) {
    await clearPendingPkceState();
    return NextResponse.redirect(
      `${appUrl}/mcp?connected=false&error=invalid_oauth_state`
    );
  }

  try {
    const body = new URLSearchParams({
      grant_type: "authorization_code",
      code,
      redirect_uri: pendingPkce.redirectUri,
      client_id: pendingPkce.clientId,
      code_verifier: pendingPkce.codeVerifier,
    });

    const tokenRes = await fetch(pendingPkce.tokenEndpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        Accept: "application/json",
      },
      body: body.toString(),
      signal: AbortSignal.timeout(8000),
      cache: "no-store",
    });

    const tokenJson = (await tokenRes.json().catch(() => null)) as {
      access_token?: string;
      refresh_token?: string;
      token_type?: string;
      scope?: string;
      expires_in?: number;
      error?: string;
    } | null;

    await clearPendingPkceState();

    if (!tokenRes.ok || !tokenJson?.access_token) {
      return NextResponse.redirect(
        `${appUrl}/mcp?connected=false&error=${encodeURIComponent(
          tokenJson?.error ?? "token_exchange_failed"
        )}`
      );
    }

    const expiresInSeconds = tokenJson.expires_in ?? 3600;
    await setMcpSession({
      accessToken: tokenJson.access_token,
      refreshToken: tokenJson.refresh_token,
      tokenType: tokenJson.token_type ?? "Bearer",
      scope: tokenJson.scope,
      expiresAtMs: Date.now() + expiresInSeconds * 1000,
      connectedAtIso: new Date().toISOString(),
      server: pendingPkce.server,
    });

    return NextResponse.redirect(
      `${appUrl}/mcp?connected=true&server=${pendingPkce.server}`
    );
  } catch {
    await clearPendingPkceState();
    return NextResponse.redirect(
      `${appUrl}/mcp?connected=false&error=token_exchange_network_error`
    );
  }
}
