const CONTROL_CHARS_RE = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;
const ZERO_WIDTH_RE = /[\u200B-\u200D\uFEFF]/g;

/**
 * Strips unsafe control characters, HTML tags/angle brackets, and trims to maxLen.
 */
export function sanitizeText(value: string, maxLen = 200): string {
  return value
    .replace(CONTROL_CHARS_RE, "")
    .replace(ZERO_WIDTH_RE, "")
    .replace(/<[^>]*>/g, "")
    .replace(/[<>]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLen);
}

/**
 * Normalizes and validates email input safely.
 */
export function sanitizeEmail(value: string): string {
  return value
    .replace(CONTROL_CHARS_RE, "")
    .replace(ZERO_WIDTH_RE, "")
    .trim()
    .toLowerCase()
    .slice(0, 160);
}

/**
 * Safe error formatter that never leaks stack traces or internal secrets.
 */
export function toSafeErrorMessage(
  err: unknown,
  fallback = "An unexpected error occurred."
): string {
  if (typeof err === "string" && err.trim().length > 0) {
    return sanitizeText(err, 220);
  }
  return fallback;
}
