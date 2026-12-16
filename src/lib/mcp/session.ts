import crypto from "node:crypto";
import { cookies } from "next/headers";
import type { McpOAuthSession, McpServerKey } from "@/types/mcp";

export const MCP_SESSION_COOKIE_NAME = "swiggy_mcp_session";
export const MCP_PKCE_COOKIE_NAME = "swiggy_mcp_pkce";

const DEFAULT_DEV_SECRET = "swiggy-campussquad-dev-only-secret-change-me";

function deriveAesKey(): Buffer {
  const secret =
    process.env.SWIGGY_MCP_SESSION_SECRET?.trim() || DEFAULT_DEV_SECRET;
  return crypto.createHash("sha256").update(secret).digest();
}

function sealPayload(value: unknown): string {
  const key = deriveAesKey();
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
  const plaintext = Buffer.from(JSON.stringify(value), "utf8");
  const encrypted = Buffer.concat([cipher.update(plaintext), cipher.final()]);
  const authTag = cipher.getAuthTag();
  return [
    iv.toString("base64url"),
    authTag.toString("base64url"),
    encrypted.toString("base64url"),
  ].join(".");
}

function unsealPayload<T>(sealed: string): T | null {
  const parts = sealed.split(".");
  if (parts.length !== 3) return null;

  const [ivB64, tagB64, dataB64] = parts;
  if (!ivB64 || !tagB64 || !dataB64) return null;

  try {
    const key = deriveAesKey();
    const iv = Buffer.from(ivB64, "base64url");
    const authTag = Buffer.from(tagB64, "base64url");
    const encrypted = Buffer.from(dataB64, "base64url");

    const decipher = crypto.createDecipheriv("aes-256-gcm", key, iv);
    decipher.setAuthTag(authTag);
    const decrypted = Buffer.concat([
      decipher.update(encrypted),
      decipher.final(),
    ]);
    return JSON.parse(decrypted.toString("utf8")) as T;
  } catch {
    return null;
  }
}

export interface PendingPkceCookieState {
  codeVerifier: string;
  state: string;
  server: McpServerKey;
  tokenEndpoint: string;
  clientId: string;
  redirectUri: string;
  createdAtMs: number;
}

export async function getMcpSession(): Promise<McpOAuthSession | null> {
  const cookieStore = await cookies();
  const raw = cookieStore.get(MCP_SESSION_COOKIE_NAME)?.value;
  if (!raw) return null;

  const session = unsealPayload<McpOAuthSession>(raw);
  if (!session || !session.accessToken) return null;

  return session;
}

export async function setMcpSession(session: McpOAuthSession): Promise<void> {
  const cookieStore = await cookies();
  const maxAgeSeconds = Math.max(
    60,
    Math.floor((session.expiresAtMs - Date.now()) / 1000)
  );

  cookieStore.set(MCP_SESSION_COOKIE_NAME, sealPayload(session), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: maxAgeSeconds,
  });
}

export async function clearMcpSession(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(MCP_SESSION_COOKIE_NAME);
  cookieStore.delete(MCP_PKCE_COOKIE_NAME);
}

export async function setPendingPkceState(
  pkceState: PendingPkceCookieState
): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(MCP_PKCE_COOKIE_NAME, sealPayload(pkceState), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 15 * 60,
  });
}

export async function getPendingPkceState(): Promise<PendingPkceCookieState | null> {
  const cookieStore = await cookies();
  const raw = cookieStore.get(MCP_PKCE_COOKIE_NAME)?.value;
  if (!raw) return null;
  const parsed = unsealPayload<PendingPkceCookieState>(raw);
  if (!parsed) return null;
  if (Date.now() - parsed.createdAtMs > 15 * 60 * 1000) return null;
  return parsed;
}

export async function clearPendingPkceState(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(MCP_PKCE_COOKIE_NAME);
}

/**
 * Resolves the active Bearer token either from HttpOnly OAuth session cookie
 * or an explicit server-side SWIGGY_MCP_AUTH_TOKEN env override.
 */
export async function resolveLiveAccessToken(): Promise<{
  token: string | null;
  source: "oauth_cookie" | "env_token" | "none";
  expired: boolean;
  expiresAtIso?: string;
}> {
  const session = await getMcpSession();
  if (session) {
    const expired = Date.now() >= session.expiresAtMs;
    return {
      token: expired ? null : session.accessToken,
      source: "oauth_cookie",
      expired,
      expiresAtIso: new Date(session.expiresAtMs).toISOString(),
    };
  }

  const envToken = process.env.SWIGGY_MCP_AUTH_TOKEN?.trim();
  if (envToken) {
    return {
      token: envToken,
      source: "env_token",
      expired: false,
    };
  }

  return {
    token: null,
    source: "none",
    expired: false,
  };
}
