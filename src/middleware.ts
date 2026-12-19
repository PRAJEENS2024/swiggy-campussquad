import { NextResponse, type NextRequest } from "next/server";

const AUTH_COOKIE = "swiggy_auth_session";
const PRESENCE_COOKIE = "swiggy_auth_present";
const MUTATING_METHODS = new Set(["POST", "PUT", "PATCH", "DELETE"]);

const PUBLIC_API_PREFIXES = [
  "/api/health",
  "/api/auth/login",
  "/api/auth/register",
  "/api/auth/logout",
  "/api/auth/me",
  "/api/mcp/status",
  "/api/mcp/tools",
  "/api/mcp/invoke", // Read-only discovery tools allowed; mutating tools gated inside handler
  "/api/mcp/auth/",
  "/api/impact/summary",
];

function isPublicApi(pathname: string): boolean {
  return PUBLIC_API_PREFIXES.some((prefix) => pathname.startsWith(prefix));
}

function attachSecurityHeaders(res: NextResponse): NextResponse {
  res.headers.set("X-Frame-Options", "DENY");
  res.headers.set("X-Content-Type-Options", "nosniff");
  res.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  res.headers.set("X-Permitted-Cross-Domain-Policies", "none");
  res.headers.set("Cross-Origin-Opener-Policy", "same-origin");
  return res;
}

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const method = req.method.toUpperCase();

  const hasSessionCookie =
    Boolean(req.cookies.get(AUTH_COOKIE)?.value) ||
    Boolean(req.cookies.get(PRESENCE_COOKIE)?.value);

  // Lightweight edge pre-gate for mutating API routes; full cryptographic RBAC runs in route handlers.
  if (
    pathname.startsWith("/api/") &&
    MUTATING_METHODS.has(method) &&
    !isPublicApi(pathname) &&
    !hasSessionCookie
  ) {
    return attachSecurityHeaders(
      NextResponse.json(
        {
          error: "Authentication required. Please sign in to continue.",
          code: "UNAUTHORIZED",
        },
        { status: 401 }
      )
    );
  }

  return attachSecurityHeaders(NextResponse.next());
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|icon.svg).*)"],
};
