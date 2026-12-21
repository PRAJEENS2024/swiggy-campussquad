import type { UserRole } from "@/types/auth";

export const AUTH_COOKIE_NAME = "swiggy_auth_session";
export const AUTH_PRESENCE_COOKIE_NAME = "swiggy_auth_present";
export const REG_VAULT_COOKIE_NAME = "swiggy_reg_vault";
export const SESSION_TTL_SECONDS = 12 * 60 * 60; // 12 hours

export interface EdgeSessionClaims {
  jti: string;
  sub: string;
  email: string;
  name: string;
  role: UserRole;
  campusId: string;
  hostelBlock: string;
  hostelRoom?: string;
  verifiedCampusEmail: boolean;
  iat: number; // unix seconds
  exp: number; // unix seconds
}

const VALID_ROLES: ReadonlySet<string> = new Set([
  "student",
  "captain",
  "admin",
]);

const encoder = new TextEncoder();
const decoder = new TextDecoder();

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function base64UrlToBytes(input: string): Uint8Array | null {
  try {
    const normalized = input.replace(/-/g, "+").replace(/_/g, "/");
    const padLen = (4 - (normalized.length % 4)) % 4;
    const padded = normalized + "=".repeat(padLen);
    const binary = atob(padded);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
  } catch {
    return null;
  }
}

function toArrayBuffer(bytes: Uint8Array): ArrayBuffer {
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  return copy.buffer;
}

function constantTimeEqual(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a[i] ^ b[i];
  }
  return diff === 0;
}

function resolveRawSecret(): string | null {
  const configured =
    process.env.AUTH_SESSION_SECRET?.trim() ||
    process.env.SWIGGY_MCP_SESSION_SECRET?.trim();
  if (configured && configured.length >= 16) {
    return configured;
  }

  // Allow non-production local dev isolates (Edge Middleware + Node) to share a consistent key.
  if (process.env.NODE_ENV !== "production") {
    return "swiggy-campussquad-local-development-only-ephemeral-key";
  }

  // Fail closed in production when strong secret is missing.
  return null;
}

async function importHmacKey(purpose: string): Promise<CryptoKey | null> {
  const secret = resolveRawSecret();
  if (!secret) return null;

  const keyMaterial = await globalThis.crypto.subtle.digest(
    "SHA-256",
    encoder.encode(`${purpose}:${secret}`)
  );

  return globalThis.crypto.subtle.importKey(
    "raw",
    keyMaterial,
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"]
  );
}

async function importAesKey(purpose: string): Promise<CryptoKey | null> {
  const secret = resolveRawSecret();
  if (!secret) return null;

  const keyMaterial = await globalThis.crypto.subtle.digest(
    "SHA-256",
    encoder.encode(`${purpose}:${secret}`)
  );

  return globalThis.crypto.subtle.importKey(
    "raw",
    keyMaterial,
    { name: "AES-GCM" },
    false,
    ["encrypt", "decrypt"]
  );
}

/**
 * Signs & encrypts session claims using Web Crypto AES-256-GCM + HMAC-SHA256.
 * Runs identically in Vercel Edge Runtime and Node.js 18+/20+/22+.
 * Token format: `v2.<iv>.<ciphertext>.<hmac>`
 */
export async function signEdgeSessionToken(
  claims: Omit<EdgeSessionClaims, "jti" | "iat" | "exp">,
  ttlSeconds = SESSION_TTL_SECONDS
): Promise<{ token: string; claims: EdgeSessionClaims }> {
  const aesKey = await importAesKey("swiggy-auth-aes");
  const hmacKey = await importHmacKey("swiggy-auth-hmac");
  if (!aesKey || !hmacKey) {
    throw new Error(
      "Missing AUTH_SESSION_SECRET (minimum 16 characters required in production)."
    );
  }

  const nowSec = Math.floor(Date.now() / 1000);
  const fullClaims: EdgeSessionClaims = {
    ...claims,
    jti: globalThis.crypto.randomUUID(),
    iat: nowSec,
    exp: nowSec + ttlSeconds,
  };

  const iv = globalThis.crypto.getRandomValues(new Uint8Array(12));
  const plaintext = encoder.encode(JSON.stringify(fullClaims));
  const encryptedBuf = await globalThis.crypto.subtle.encrypt(
    { name: "AES-GCM", iv: toArrayBuffer(iv) },
    aesKey,
    toArrayBuffer(plaintext)
  );

  const ivB64 = bytesToBase64Url(iv);
  const ctB64 = bytesToBase64Url(new Uint8Array(encryptedBuf));
  const signingInput = `v2.${ivB64}.${ctB64}`;

  const sigBuf = await globalThis.crypto.subtle.sign(
    "HMAC",
    hmacKey,
    encoder.encode(signingInput)
  );
  const sigB64 = bytesToBase64Url(new Uint8Array(sigBuf));

  return {
    token: `${signingInput}.${sigB64}`,
    claims: fullClaims,
  };
}

/**
 * Cryptographically verifies and decrypts a `v2` session token using Web Crypto.
 * Validates HMAC signature in constant time, AES-GCM tag, schema, `iat`, and `exp`.
 */
export async function verifyEdgeSessionToken(
  token: string | undefined | null
): Promise<EdgeSessionClaims | null> {
  if (!token || typeof token !== "string") return null;

  const parts = token.split(".");
  if (parts.length !== 4 || parts[0] !== "v2") return null;

  const [, ivB64, ctB64, sigB64] = parts;
  if (!ivB64 || !ctB64 || !sigB64) return null;

  const hmacKey = await importHmacKey("swiggy-auth-hmac");
  const aesKey = await importAesKey("swiggy-auth-aes");
  if (!hmacKey || !aesKey) return null;

  const sigBytes = base64UrlToBytes(sigB64);
  const ivBytes = base64UrlToBytes(ivB64);
  const ctBytes = base64UrlToBytes(ctB64);
  if (!sigBytes || !ivBytes || !ctBytes || ivBytes.length !== 12) return null;

  try {
    const signingInput = `v2.${ivB64}.${ctB64}`;
    const expectedSigBuf = await globalThis.crypto.subtle.sign(
      "HMAC",
      hmacKey,
      encoder.encode(signingInput)
    );
    if (!constantTimeEqual(sigBytes, new Uint8Array(expectedSigBuf))) {
      return null;
    }

    const decryptedBuf = await globalThis.crypto.subtle.decrypt(
      { name: "AES-GCM", iv: toArrayBuffer(ivBytes) },
      aesKey,
      toArrayBuffer(ctBytes)
    );

    const parsed = JSON.parse(
      decoder.decode(decryptedBuf)
    ) as Partial<EdgeSessionClaims>;

    const nowSec = Math.floor(Date.now() / 1000);
    if (
      !parsed.jti ||
      !parsed.sub ||
      !parsed.email ||
      !parsed.name ||
      !parsed.role ||
      !VALID_ROLES.has(parsed.role) ||
      typeof parsed.iat !== "number" ||
      typeof parsed.exp !== "number" ||
      parsed.exp <= nowSec ||
      parsed.iat > nowSec + 60
    ) {
      return null;
    }

    return parsed as EdgeSessionClaims;
  } catch {
    return null;
  }
}

/**
 * Encrypts an arbitrary small JSON payload (e.g., serverless credential vault cookie)
 * using Web Crypto AES-256-GCM + HMAC-SHA256.
 */
export async function sealEdgeJson(
  payload: unknown,
  purpose = "swiggy-vault"
): Promise<string> {
  const aesKey = await importAesKey(`${purpose}-aes`);
  const hmacKey = await importHmacKey(`${purpose}-hmac`);
  if (!aesKey || !hmacKey) {
    throw new Error(
      "Missing AUTH_SESSION_SECRET (minimum 16 characters required in production)."
    );
  }

  const iv = globalThis.crypto.getRandomValues(new Uint8Array(12));
  const plaintext = encoder.encode(JSON.stringify(payload));
  const encryptedBuf = await globalThis.crypto.subtle.encrypt(
    { name: "AES-GCM", iv: toArrayBuffer(iv) },
    aesKey,
    toArrayBuffer(plaintext)
  );
  const body = `v1.${bytesToBase64Url(iv)}.${bytesToBase64Url(
    new Uint8Array(encryptedBuf)
  )}`;
  const sigBuf = await globalThis.crypto.subtle.sign(
    "HMAC",
    hmacKey,
    encoder.encode(body)
  );
  return `${body}.${bytesToBase64Url(new Uint8Array(sigBuf))}`;
}

export async function unsealEdgeJson<T>(
  sealed: string | undefined | null,
  purpose = "swiggy-vault"
): Promise<T | null> {
  if (!sealed) return null;
  const parts = sealed.split(".");
  if (parts.length !== 4 || parts[0] !== "v1") return null;
  const [, ivB64, ctB64, sigB64] = parts;
  if (!ivB64 || !ctB64 || !sigB64) return null;

  const aesKey = await importAesKey(`${purpose}-aes`);
  const hmacKey = await importHmacKey(`${purpose}-hmac`);
  if (!aesKey || !hmacKey) return null;

  const ivBytes = base64UrlToBytes(ivB64);
  const ctBytes = base64UrlToBytes(ctB64);
  const sigBytes = base64UrlToBytes(sigB64);
  if (!ivBytes || !ctBytes || !sigBytes || ivBytes.length !== 12) return null;

  try {
    const body = `v1.${ivB64}.${ctB64}`;
    const expectedSigBuf = await globalThis.crypto.subtle.sign(
      "HMAC",
      hmacKey,
      encoder.encode(body)
    );
    if (!constantTimeEqual(sigBytes, new Uint8Array(expectedSigBuf))) {
      return null;
    }
    const decryptedBuf = await globalThis.crypto.subtle.decrypt(
      { name: "AES-GCM", iv: toArrayBuffer(ivBytes) },
      aesKey,
      toArrayBuffer(ctBytes)
    );
    return JSON.parse(decoder.decode(decryptedBuf)) as T;
  } catch {
    return null;
  }
}
