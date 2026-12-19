import type { NextRequest } from "next/server";

const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);

function normalizeHost(raw: string | null): string | null {
  if (!raw) return null;
  try {
    return new URL(raw).host.toLowerCase();
  } catch {
    return null;
  }
}

export interface CsrfCheckResult {
  ok: boolean;
  reason?: string;
}

/**
 * Validates Origin / Referer against the request host (and configured NEXT_PUBLIC_APP_URL)
 * for all state-changing HTTP methods.
 */
export function verifyCsrfOrigin(req: NextRequest): CsrfCheckResult {
  if (SAFE_METHODS.has(req.method.toUpperCase())) {
    return { ok: true };
  }

  const expectedHosts = new Set<string>();
  const requestHost = req.headers.get("host")?.toLowerCase();
  const forwardedHost = req.headers.get("x-forwarded-host")?.split(",")[0]?.trim().toLowerCase();
  const configuredAppHost = normalizeHost(process.env.NEXT_PUBLIC_APP_URL ?? null);

  if (requestHost) expectedHosts.add(requestHost);
  if (forwardedHost) expectedHosts.add(forwardedHost);
  if (configuredAppHost) expectedHosts.add(configuredAppHost);

  const originHeader = req.headers.get("origin");
  const refererHeader = req.headers.get("referer");

  // Allow non-browser server-to-server / curl calls only if explicitly no Origin & no Referer in dev;
  // in production, require same-origin Fetch Metadata or Origin/Referer.
  if (!originHeader && !refererHeader) {
    const secFetchSite = req.headers.get("sec-fetch-site");
    if (secFetchSite === "cross-site") {
      return { ok: false, reason: "Cross-site request blocked." };
    }
    if (process.env.NODE_ENV !== "production") {
      return { ok: true };
    }
    if (secFetchSite === "same-origin" || secFetchSite === "same-site") {
      return { ok: true };
    }
    return { ok: false, reason: "Missing Origin/Referer header." };
  }

  const sourceHost = normalizeHost(originHeader) ?? normalizeHost(refererHeader);
  if (!sourceHost || !expectedHosts.has(sourceHost)) {
    return {
      ok: false,
      reason: "CSRF origin mismatch detected.",
    };
  }

  return { ok: true };
}
