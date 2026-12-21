import { NextResponse, type NextRequest } from "next/server";
import {
  AUTH_COOKIE_NAME,
  verifyEdgeSessionToken,
} from "@/lib/auth/edge-token";
import { sanitizeRedirectPath } from "@/lib/security/redirect";

const PROTECTED_PAGE_PREFIXES = ["/pool", "/dineout", "/impact", "/mcp"];
const AUTH_PAGE_PATHS = new Set(["/login", "/register"]);

const PUBLIC_API_PREFIXES = [
  "/api/health",
  "/api/auth/login",
  "/api/auth/register",
  "/api/auth/logout",
  "/api/auth/me",
];

const PROTECTED_API_PREFIXES = [
  "/api/pools",
  "/api/outings",
  "/api/impact",
  "/api/mcp",
  "/api/demo",
];

function matchesPrefix(pathname: string, prefixes: string[]): boolean {
  return prefixes.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
}

function attachSecurityHeaders(
  res: NextResponse,
  noStore = false
): NextResponse {
  res.headers.set("X-Frame-Options", "DENY");
  res.headers.set("X-Content-Type-Options", "nosniff");
  res.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  res.headers.set("X-Permitted-Cross-Domain-Policies", "none");
  res.headers.set("Cross-Origin-Opener-Policy", "same-origin");
  if (noStore) {
    res.headers.set(
      "Cache-Control",
      "no-store, no-cache, must-revalidate, private"
    );
  }
  return res;
}

export async function middleware(req: NextRequest) {
  const { pathname, search } = req.nextUrl;
  const sessionToken = req.cookies.get(AUTH_COOKIE_NAME)?.value;

  const isPublicApi = matchesPrefix(pathname, PUBLIC_API_PREFIXES);
  const isProtectedApi =
    !isPublicApi &&
    (matchesPrefix(pathname, PROTECTED_API_PREFIXES) ||
      pathname.startsWith("/api/"));
  const isProtectedPage = matchesPrefix(pathname, PROTECTED_PAGE_PREFIXES);
  const isAuthPage = AUTH_PAGE_PATHS.has(pathname);

  // Skip cryptographic work on pure public landing `/` and public health/auth routes unless checking auth pages.
  if (!isProtectedApi && !isProtectedPage && !isAuthPage) {
    return attachSecurityHeaders(NextResponse.next());
  }

  const verifiedClaims = await verifyEdgeSessionToken(sessionToken);

  // 1. Authenticated user visiting /login or /register -> redirect cleanly to sanitized `next` or /pool.
  if (isAuthPage && verifiedClaims) {
    const safeNext = sanitizeRedirectPath(
      req.nextUrl.searchParams.get("next"),
      "/pool"
    );
    return attachSecurityHeaders(
      NextResponse.redirect(new URL(safeNext, req.url)),
      true
    );
  }

  // 2. Unauthenticated request to any protected API -> strict 401 JSON.
  if (isProtectedApi && !verifiedClaims) {
    return attachSecurityHeaders(
      NextResponse.json(
        {
          error: "Authentication required. Please sign in to continue.",
          code: "UNAUTHORIZED",
        },
        { status: 401 }
      ),
      true
    );
  }

  // 3. Unauthenticated visit to any protected page -> 307 redirect to /login?next=<safePath>.
  if (isProtectedPage && !verifiedClaims) {
    const requestedPath = `${pathname}${search}`;
    const safeNext = sanitizeRedirectPath(requestedPath, "/pool");
    const loginUrl = new URL("/login", req.url);
    loginUrl.searchParams.set("next", safeNext);
    return attachSecurityHeaders(NextResponse.redirect(loginUrl, 307), true);
  }

  return attachSecurityHeaders(
    NextResponse.next(),
    isProtectedApi || isProtectedPage
  );
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|icon.svg|assets/).*)",
  ],
};
