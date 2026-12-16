import type { McpServerKey } from "@/types/mcp";
import { getServerEndpointUrl } from "./registry";

export interface OAuthProtectedResourceMetadata {
  resource?: string;
  authorization_servers?: string[];
  scopes_supported?: string[];
}

export interface OAuthAuthorizationServerMetadata {
  issuer?: string;
  authorization_endpoint?: string;
  token_endpoint?: string;
  registration_endpoint?: string;
  scopes_supported?: string[];
  code_challenge_methods_supported?: string[];
}

export interface OAuthDiscoveryResult {
  ok: boolean;
  server: McpServerKey;
  resourceUrl: string;
  authorizationServer?: string;
  authorizationEndpoint?: string;
  tokenEndpoint?: string;
  registrationEndpoint?: string;
  clientId?: string;
  scopesSupported: string[];
  errorReason?: string;
}

async function fetchJsonWithTimeout<T>(
  url: string,
  init?: RequestInit,
  timeoutMs = 4500
): Promise<T | null> {
  try {
    const res = await fetch(url, {
      ...init,
      signal: AbortSignal.timeout(timeoutMs),
      headers: {
        Accept: "application/json",
        ...(init?.headers ?? {}),
      },
      cache: "no-store",
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

/**
 * Discovers OAuth 2.1 Protected Resource + Authorization Server metadata
 * for Swiggy MCP endpoints and attempts Dynamic Client Registration (RFC 7591).
 */
export async function discoverSwiggyOAuth(
  server: McpServerKey,
  redirectUri: string
): Promise<OAuthDiscoveryResult> {
  const resourceUrl = getServerEndpointUrl(server);
  let origin: string;

  try {
    origin = new URL(resourceUrl).origin;
  } catch {
    return {
      ok: false,
      server,
      resourceUrl,
      scopesSupported: [],
      errorReason: `Invalid MCP endpoint URL: ${resourceUrl}`,
    };
  }

  // 1. RFC 9728 Protected Resource Metadata
  const protectedMeta =
    (await fetchJsonWithTimeout<OAuthProtectedResourceMetadata>(
      `${origin}/.well-known/oauth-protected-resource`
    )) ??
    (await fetchJsonWithTimeout<OAuthProtectedResourceMetadata>(
      `${resourceUrl}/.well-known/oauth-protected-resource`
    ));

  const authServerBase =
    protectedMeta?.authorization_servers?.[0]?.replace(/\/+$/, "") ?? origin;

  // 2. RFC 8414 Authorization Server Metadata
  const authServerMeta =
    (await fetchJsonWithTimeout<OAuthAuthorizationServerMetadata>(
      `${authServerBase}/.well-known/oauth-authorization-server`
    )) ??
    (await fetchJsonWithTimeout<OAuthAuthorizationServerMetadata>(
      `${authServerBase}/.well-known/openid-configuration`
    ));

  if (
    !authServerMeta?.authorization_endpoint ||
    !authServerMeta?.token_endpoint
  ) {
    return {
      ok: false,
      server,
      resourceUrl,
      authorizationServer: authServerBase,
      scopesSupported: protectedMeta?.scopes_supported ?? [],
      errorReason:
        "Swiggy OAuth 2.1 authorization metadata is unreachable or gated from this environment. Sandbox Mode remains active with full schema parity.",
    };
  }

  // 3. RFC 7591 Dynamic Client Registration (if advertised)
  let clientId: string | undefined;
  if (authServerMeta.registration_endpoint) {
    const regResult = await fetchJsonWithTimeout<{ client_id?: string }>(
      authServerMeta.registration_endpoint,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          client_name: "Swiggy CampusSquad",
          redirect_uris: [redirectUri],
          grant_types: ["authorization_code", "refresh_token"],
          response_types: ["code"],
          token_endpoint_auth_method: "none",
        }),
      }
    );
    clientId = regResult?.client_id;
  }

  return {
    ok: true,
    server,
    resourceUrl,
    authorizationServer: authServerBase,
    authorizationEndpoint: authServerMeta.authorization_endpoint,
    tokenEndpoint: authServerMeta.token_endpoint,
    registrationEndpoint: authServerMeta.registration_endpoint,
    clientId: clientId ?? "swiggy-campussquad-public-pkce",
    scopesSupported:
      authServerMeta.scopes_supported ??
      protectedMeta?.scopes_supported ?? ["mcp:tools"],
  };
}
