import crypto from "node:crypto";
import type { McpServerKey } from "@/types/mcp";

const DEFAULT_DEV_SECRET = "swiggy-campussquad-dev-only-secret-change-me";

function getSigningSecret(): string {
  return process.env.SWIGGY_MCP_SESSION_SECRET?.trim() || DEFAULT_DEV_SECRET;
}

export function base64UrlEncode(input: Buffer): string {
  return input
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/g, "");
}

export interface PkcePair {
  codeVerifier: string;
  codeChallenge: string;
  codeChallengeMethod: "S256";
}

/**
 * Generates a cryptographically secure OAuth 2.1 PKCE verifier & S256 challenge.
 */
export function generatePkcePair(): PkcePair {
  const codeVerifier = base64UrlEncode(crypto.randomBytes(48));
  const digest = crypto.createHash("sha256").update(codeVerifier).digest();
  const codeChallenge = base64UrlEncode(digest);

  return {
    codeVerifier,
    codeChallenge,
    codeChallengeMethod: "S256",
  };
}

export interface SignedOAuthStatePayload {
  nonce: string;
  server: McpServerKey;
  issuedAtMs: number;
}

/**
 * Signs an OAuth CSRF state payload with HMAC-SHA256.
 */
export function createSignedOAuthState(server: McpServerKey): string {
  const payload: SignedOAuthStatePayload = {
    nonce: base64UrlEncode(crypto.randomBytes(16)),
    server,
    issuedAtMs: Date.now(),
  };

  const encoded = base64UrlEncode(Buffer.from(JSON.stringify(payload), "utf8"));
  const sig = base64UrlEncode(
    crypto.createHmac("sha256", getSigningSecret()).update(encoded).digest()
  );

  return `${encoded}.${sig}`;
}

/**
 * Verifies an HMAC-SHA256 OAuth state token and enforces a 15-minute TTL.
 */
export function verifySignedOAuthState(
  token: string,
  maxAgeMs = 15 * 60 * 1000
): SignedOAuthStatePayload | null {
  const parts = token.split(".");
  if (parts.length !== 2) return null;

  const [encoded, providedSig] = parts;
  if (!encoded || !providedSig) return null;

  const expectedSig = base64UrlEncode(
    crypto.createHmac("sha256", getSigningSecret()).update(encoded).digest()
  );

  const a = Buffer.from(providedSig, "utf8");
  const b = Buffer.from(expectedSig, "utf8");
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return null;
  }

  try {
    const rawJson = Buffer.from(
      encoded.replace(/-/g, "+").replace(/_/g, "/"),
      "base64"
    ).toString("utf8");
    const parsed = JSON.parse(rawJson) as SignedOAuthStatePayload;
    if (!parsed.nonce || !parsed.issuedAtMs) return null;
    if (Date.now() - parsed.issuedAtMs > maxAgeMs) return null;
    return parsed;
  } catch {
    return null;
  }
}
