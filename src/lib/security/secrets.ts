import crypto from "node:crypto";

const globalForSecrets = globalThis as unknown as {
  __swiggyEphemeralAuthKey?: string;
  __swiggyEphemeralMcpKey?: string;
};

function isBuildPhase(): boolean {
  return process.env.NEXT_PHASE === "phase-production-build";
}

function resolveSecret(
  envValue: string | undefined,
  globalSlot: "__swiggyEphemeralAuthKey" | "__swiggyEphemeralMcpKey",
  label: string
): string {
  const trimmed = envValue?.trim();
  if (trimmed && trimmed.length >= 16) {
    return trimmed;
  }

  if (process.env.NODE_ENV === "production" && !isBuildPhase()) {
    throw new Error(
      `Missing required production secret: ${label} (must be at least 16 characters).`
    );
  }

  // During local dev or static Next.js build pre-rendering, generate a secure ephemeral key.
  if (!globalForSecrets[globalSlot]) {
    globalForSecrets[globalSlot] = crypto.randomBytes(32).toString("hex");
  }
  return globalForSecrets[globalSlot]!;
}

export function isProductionSecretConfigured(): boolean {
  const auth = process.env.AUTH_SESSION_SECRET?.trim() ?? "";
  const mcp = process.env.SWIGGY_MCP_SESSION_SECRET?.trim() ?? "";
  return auth.length >= 16 || mcp.length >= 16;
}

export function getAuthEncryptionKey(): Buffer {
  const secret = resolveSecret(
    process.env.AUTH_SESSION_SECRET ?? process.env.SWIGGY_MCP_SESSION_SECRET,
    "__swiggyEphemeralAuthKey",
    "AUTH_SESSION_SECRET"
  );
  return crypto.createHash("sha256").update(`auth:${secret}`).digest();
}

export function getAuthHmacKey(): Buffer {
  const secret = resolveSecret(
    process.env.AUTH_SESSION_SECRET ?? process.env.SWIGGY_MCP_SESSION_SECRET,
    "__swiggyEphemeralAuthKey",
    "AUTH_SESSION_SECRET"
  );
  return crypto.createHash("sha256").update(`hmac:${secret}`).digest();
}

export function getMcpEncryptionKey(): Buffer {
  const secret = resolveSecret(
    process.env.SWIGGY_MCP_SESSION_SECRET ?? process.env.AUTH_SESSION_SECRET,
    "__swiggyEphemeralMcpKey",
    "SWIGGY_MCP_SESSION_SECRET"
  );
  return crypto.createHash("sha256").update(`mcp:${secret}`).digest();
}
