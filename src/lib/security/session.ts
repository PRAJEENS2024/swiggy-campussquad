import crypto from "node:crypto";
import { cookies } from "next/headers";
import type { AuthSessionPayload, AuthUser } from "@/types/auth";
import { getAuthEncryptionKey, getAuthHmacKey } from "./secrets";

export const AUTH_SESSION_COOKIE_NAME = "swiggy_auth_session";
export const AUTH_PRESENCE_COOKIE_NAME = "swiggy_auth_present";
export const AUTH_SESSION_TTL_SECONDS = 12 * 60 * 60; // 12 hours

const globalForRevocation = globalThis as unknown as {
  __swiggyRevokedSessionIds?: Map<string, number>;
};

const revokedSessions =
  globalForRevocation.__swiggyRevokedSessionIds ?? new Map<string, number>();

if (!globalForRevocation.__swiggyRevokedSessionIds) {
  globalForRevocation.__swiggyRevokedSessionIds = revokedSessions;
}

function pruneRevoked(): void {
  const now = Date.now();
  for (const [sid, expiresAt] of revokedSessions.entries()) {
    if (expiresAt <= now) {
      revokedSessions.delete(sid);
    }
  }
}

export function revokeSessionId(sessionId: string, expiresAtMs: number): void {
  pruneRevoked();
  revokedSessions.set(sessionId, expiresAtMs);
}

export function isSessionRevoked(sessionId: string): boolean {
  pruneRevoked();
  return revokedSessions.has(sessionId);
}

function computeHmac(body: string): string {
  return crypto
    .createHmac("sha256", getAuthHmacKey())
    .update(body)
    .digest("base64url");
}

export function sealAuthPayload(payload: AuthSessionPayload): string {
  const key = getAuthEncryptionKey();
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
  const plaintext = Buffer.from(JSON.stringify(payload), "utf8");
  const encrypted = Buffer.concat([cipher.update(plaintext), cipher.final()]);
  const authTag = cipher.getAuthTag();
  const body = [
    iv.toString("base64url"),
    authTag.toString("base64url"),
    encrypted.toString("base64url"),
  ].join(".");
  const sig = computeHmac(body);
  return `${body}.${sig}`;
}

export function unsealAuthPayload(sealed: string): AuthSessionPayload | null {
  const parts = sealed.split(".");
  if (parts.length !== 4) return null;

  const [ivB64, tagB64, dataB64, sigB64] = parts;
  if (!ivB64 || !tagB64 || !dataB64 || !sigB64) return null;

  try {
    const body = `${ivB64}.${tagB64}.${dataB64}`;
    const expectedSig = computeHmac(body);
    const actualBuf = Buffer.from(sigB64, "base64url");
    const expectedBuf = Buffer.from(expectedSig, "base64url");
    if (
      actualBuf.length !== expectedBuf.length ||
      !crypto.timingSafeEqual(actualBuf, expectedBuf)
    ) {
      return null;
    }

    const key = getAuthEncryptionKey();
    const iv = Buffer.from(ivB64, "base64url");
    const authTag = Buffer.from(tagB64, "base64url");
    const encrypted = Buffer.from(dataB64, "base64url");

    const decipher = crypto.createDecipheriv("aes-256-gcm", key, iv);
    decipher.setAuthTag(authTag);
    const decrypted = Buffer.concat([
      decipher.update(encrypted),
      decipher.final(),
    ]);

    const parsed = JSON.parse(
      decrypted.toString("utf8")
    ) as AuthSessionPayload;
    if (
      !parsed?.sessionId ||
      !parsed?.userId ||
      !parsed?.role ||
      parsed.expiresAtMs <= Date.now() ||
      isSessionRevoked(parsed.sessionId)
    ) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function buildSessionPayload(user: AuthUser): AuthSessionPayload {
  const now = Date.now();
  return {
    sessionId: crypto.randomUUID(),
    userId: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    campusId: user.campusId,
    hostelBlock: user.hostelBlock,
    roomNumber: user.roomNumber,
    verifiedCampusEmail: user.verifiedCampusEmail,
    issuedAtMs: now,
    expiresAtMs: now + AUTH_SESSION_TTL_SECONDS * 1000,
  };
}

export async function getAuthSession(): Promise<AuthSessionPayload | null> {
  const cookieStore = await cookies();
  const raw = cookieStore.get(AUTH_SESSION_COOKIE_NAME)?.value;
  if (!raw) return null;
  return unsealAuthPayload(raw);
}

/**
 * Sets a freshly rotated HttpOnly encrypted session cookie (revoking any previous session).
 */
export async function issueRotatedAuthSession(
  user: AuthUser
): Promise<AuthSessionPayload> {
  const cookieStore = await cookies();
  const existingRaw = cookieStore.get(AUTH_SESSION_COOKIE_NAME)?.value;
  if (existingRaw) {
    const existing = unsealAuthPayload(existingRaw);
    if (existing) {
      revokeSessionId(existing.sessionId, existing.expiresAtMs);
    }
  }

  const fresh = buildSessionPayload(user);
  const sealed = sealAuthPayload(fresh);
  const isProd = process.env.NODE_ENV === "production";

  cookieStore.set(AUTH_SESSION_COOKIE_NAME, sealed, {
    httpOnly: true,
    sameSite: "lax",
    secure: isProd,
    path: "/",
    maxAge: AUTH_SESSION_TTL_SECONDS,
  });

  // Edge middleware presence marker (no sensitive data, just enables lightweight edge gating).
  cookieStore.set(AUTH_PRESENCE_COOKIE_NAME, "1", {
    httpOnly: true,
    sameSite: "lax",
    secure: isProd,
    path: "/",
    maxAge: AUTH_SESSION_TTL_SECONDS,
  });

  return fresh;
}

export async function clearAuthSession(): Promise<void> {
  const cookieStore = await cookies();
  const existingRaw = cookieStore.get(AUTH_SESSION_COOKIE_NAME)?.value;
  if (existingRaw) {
    const existing = unsealAuthPayload(existingRaw);
    if (existing) {
      revokeSessionId(existing.sessionId, existing.expiresAtMs);
    }
  }

  cookieStore.delete(AUTH_SESSION_COOKIE_NAME);
  cookieStore.delete(AUTH_PRESENCE_COOKIE_NAME);
}
