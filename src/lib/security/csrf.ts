import type { NextRequest } from "next/server";

const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);

function normalizeHost(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  try {
    return new URL(trimmed).host.toLowerCase();
  } catch {
    try {
      return new URL(`https://${trimmed}`).host.toLowerCase();
    } catch {
      return null;
    }
  }
}

export interface CsrfCheckResult {
  ok: boolean;
  reason?: string;
}

/**
 * Validates Origin / Referer against the request host, Next.js origin,
 * and Vercel / Netlify deployment URLs for all state-changing HTTP methods.
 */
export function verifyCsrfOrigin(req: NextRequest): CsrfCheckResult {
  if (SAFE_METHODS.has(req.method.toUpperCase())) {
    return { ok: true };
  }

  const expectedHosts = new Set<string>();
  const candidates = [
    req.nextUrl.origin,
    req.headers.get("host"),
    req.headers.get("x-forwarded-host")?.split(",")[0]?.trim(),
    process.env.NEXT_PUBLIC_APP_URL,
    process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : null,
    process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : null,
    process.env.URL, // Netlify production URL
    process.env.DEPLOY_PRIME_URL, // Netlify deploy preview URL
  ];

  for (const candidate of candidates) {
    const normalized = normalizeHost(candidate);
    if (normalized) expectedHosts.add(normalized);
  }

  const originHeader = req.headers.get("origin");
  const refererHeader = req.headers.get("referer");
  const secFetchSite = req.headers.get("sec-fetch-site");

  if (secFetchSite === "cross-site") {
    return { ok: false, reason: "Cross-site request blocked." };
  }

  if (!originHeader && !refererHeader) {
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
