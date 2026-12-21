import { cookies } from "next/headers";
import type { AuthSessionPayload, AuthUser } from "@/types/auth";
import {
  AUTH_COOKIE_NAME,
  AUTH_PRESENCE_COOKIE_NAME,
  SESSION_TTL_SECONDS,
  signEdgeSessionToken,
  verifyEdgeSessionToken,
  type EdgeSessionClaims,
} from "./edge-token";

export {
  AUTH_COOKIE_NAME as AUTH_SESSION_COOKIE_NAME,
  AUTH_PRESENCE_COOKIE_NAME,
  SESSION_TTL_SECONDS as AUTH_SESSION_TTL_SECONDS,
};

const globalForRevocation = globalThis as unknown as {
  __swiggyRevokedJtis?: Map<string, number>;
};

const revokedJtis =
  globalForRevocation.__swiggyRevokedJtis ?? new Map<string, number>();

if (!globalForRevocation.__swiggyRevokedJtis) {
  globalForRevocation.__swiggyRevokedJtis = revokedJtis;
}

function pruneRevoked(): void {
  const nowMs = Date.now();
  for (const [jti, expMs] of revokedJtis.entries()) {
    if (expMs <= nowMs) {
      revokedJtis.delete(jti);
    }
  }
}

export function revokeSessionId(sessionId: string, expiresAtMs: number): void {
  pruneRevoked();
  revokedJtis.set(sessionId, expiresAtMs);
}

export function isSessionRevoked(sessionId: string): boolean {
  pruneRevoked();
  return revokedJtis.has(sessionId);
}

function claimsToPayload(claims: EdgeSessionClaims): AuthSessionPayload {
  return {
    sessionId: claims.jti,
    userId: claims.sub,
    email: claims.email,
    name: claims.name,
    role: claims.role,
    campusId: claims.campusId,
    hostelBlock: claims.hostelBlock,
    roomNumber: claims.hostelRoom,
    verifiedCampusEmail: claims.verifiedCampusEmail,
    issuedAtMs: claims.iat * 1000,
    expiresAtMs: claims.exp * 1000,
  };
}

/**
 * Cryptographically verifies the stateless Web Crypto `swiggy_auth_session` cookie
 * and checks the server-side revocation map.
 */
export async function getAuthSession(): Promise<AuthSessionPayload | null> {
  const cookieStore = await cookies();
  const raw = cookieStore.get(AUTH_COOKIE_NAME)?.value;
  if (!raw) return null;

  const claims = await verifyEdgeSessionToken(raw);
  if (!claims || isSessionRevoked(claims.jti)) return null;

  return claimsToPayload(claims);
}

/**
 * Rotates the user's session by revoking any prior `jti` and issuing a fresh
 * Web Crypto AES-256-GCM + HMAC-SHA256 HttpOnly cookie.
 */
export async function issueRotatedAuthSession(
  user: AuthUser
): Promise<AuthSessionPayload> {
  const cookieStore = await cookies();
  const existingRaw = cookieStore.get(AUTH_COOKIE_NAME)?.value;
  if (existingRaw) {
    const existing = await verifyEdgeSessionToken(existingRaw);
    if (existing) {
      revokeSessionId(existing.jti, existing.exp * 1000);
    }
  }

  const { token, claims } = await signEdgeSessionToken(
    {
      sub: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      campusId: user.campusId,
      hostelBlock: user.hostelBlock,
      hostelRoom: user.roomNumber,
      verifiedCampusEmail: user.verifiedCampusEmail,
    },
    SESSION_TTL_SECONDS
  );

  const isProd = process.env.NODE_ENV === "production";

  cookieStore.set(AUTH_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: isProd,
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });

  cookieStore.set(AUTH_PRESENCE_COOKIE_NAME, "1", {
    httpOnly: true,
    sameSite: "lax",
    secure: isProd,
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });

  return claimsToPayload(claims);
}

/**
 * Revokes the current session `jti` and clears auth cookies completely.
 * (Preserves `swiggy_reg_vault` so registered serverless users can sign back in!)
 */
export async function clearAuthSession(): Promise<void> {
  const cookieStore = await cookies();
  const existingRaw = cookieStore.get(AUTH_COOKIE_NAME)?.value;
  if (existingRaw) {
    const existing = await verifyEdgeSessionToken(existingRaw);
    if (existing) {
      revokeSessionId(existing.jti, existing.exp * 1000);
    }
  }

  const isProd = process.env.NODE_ENV === "production";
  cookieStore.set(AUTH_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: isProd,
    path: "/",
    maxAge: 0,
  });
  cookieStore.set(AUTH_PRESENCE_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: isProd,
    path: "/",
    maxAge: 0,
  });
}
