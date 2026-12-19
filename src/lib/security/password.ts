import crypto from "node:crypto";

const KEY_LENGTH = 64;
const SALT_BYTES = 16;

const SCRYPT_PARAMS: crypto.ScryptOptions = {
  N: 16384,
  r: 8,
  p: 1,
};

/**
 * Hashes a plaintext password using Node's native crypto.scrypt with a unique 16-byte random salt.
 * Stored format: `scrypt$<saltHex>$<derivedHex>`
 */
export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(SALT_BYTES);
  const derived = crypto.scryptSync(password, salt, KEY_LENGTH, SCRYPT_PARAMS);
  return `scrypt$${salt.toString("hex")}$${derived.toString("hex")}`;
}

/**
 * Constant-time password verification using crypto.timingSafeEqual.
 */
export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split("$");
  if (parts.length !== 3 || parts[0] !== "scrypt") {
    return false;
  }
  const [, saltHex, hashHex] = parts;
  if (!saltHex || !hashHex) return false;

  try {
    const salt = Buffer.from(saltHex, "hex");
    const expected = Buffer.from(hashHex, "hex");
    if (salt.length !== SALT_BYTES || expected.length !== KEY_LENGTH) {
      return false;
    }
    const candidate = crypto.scryptSync(
      password,
      salt,
      KEY_LENGTH,
      SCRYPT_PARAMS
    );
    return crypto.timingSafeEqual(expected, candidate);
  } catch {
    return false;
  }
}

export function isCampusEmail(email: string): boolean {
  const lower = email.toLowerCase();
  return (
    lower.endsWith(".edu") ||
    lower.endsWith(".ac.in") ||
    lower.endsWith(".edu.in") ||
    lower.endsWith("@swiggy.com")
  );
}
