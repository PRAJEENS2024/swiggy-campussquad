const ALLOWED_PREFIXES = [
  "/pool",
  "/dineout",
  "/impact",
  "/mcp",
];

/**
 * Strictly validates post-login redirect targets to eliminate open-redirect vulnerabilities.
 * Only allows safe single-slash internal application routes; blocks protocol-relative URLs
 * (`//evil.com`), schemes (`http:`, `javascript:`), backslashes, and control characters.
 */
export function sanitizeRedirectPath(
  raw: string | null | undefined,
  fallback = "/pool"
): string {
  if (!raw || typeof raw !== "string") return fallback;

  const trimmed = raw.trim();
  if (trimmed.length === 0 || trimmed.length > 200) return fallback;

  // Reject backslashes, control chars, newlines, or protocol-relative paths.
  if (
    !trimmed.startsWith("/") ||
    trimmed.startsWith("//") ||
    trimmed.includes("\\") ||
    /[\u0000-\u001F\u007F]/.test(trimmed) ||
    /^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed)
  ) {
    return fallback;
  }

  // Strip query/hash only for prefix checking, preserving safe internal query params if needed.
  const pathname = trimmed.split("?")[0]?.split("#")[0] ?? "";
  if (pathname === "/login" || pathname === "/register") {
    return fallback;
  }

  if (pathname === "/") return "/pool";

  const isAllowed = ALLOWED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
  if (!isAllowed) return fallback;

  return trimmed;
}
