import { NextResponse, type NextRequest } from "next/server";
import type { AuthSessionPayload, UserRole } from "@/types/auth";
import { verifyCsrfOrigin } from "./csrf";
import { checkRateLimit, getClientIp } from "./rate-limit";
import { getAuthSession } from "./session";

export interface RequireAuthOptions {
  roles?: UserRole[];
  checkCsrf?: boolean;
  rateLimitKey?: string;
  rateLimitMax?: number;
  rateLimitWindowMs?: number;
}

export type AuthGuardResult =
  | { ok: true; session: AuthSessionPayload }
  | { ok: false; response: NextResponse };

export function enforceCsrfAndRateLimit(
  req: NextRequest,
  rateLimitKey: string,
  rateLimitMax = 60,
  rateLimitWindowMs = 60_000,
  checkCsrf = true
): NextResponse | null {
  if (checkCsrf) {
    const csrf = verifyCsrfOrigin(req);
    if (!csrf.ok) {
      return NextResponse.json(
        {
          error: csrf.reason ?? "Forbidden: CSRF origin validation failed.",
          code: "CSRF_FORBIDDEN",
        },
        { status: 403 }
      );
    }
  }

  const ip = getClientIp(req);
  const rl = checkRateLimit(`${rateLimitKey}:${ip}`, rateLimitMax, rateLimitWindowMs);
  if (!rl.allowed) {
    return NextResponse.json(
      {
        error: "Too many requests. Please wait before trying again.",
        code: "RATE_LIMITED",
        retryAfterSeconds: rl.retryAfterSeconds,
      },
      {
        status: 429,
        headers: {
          "Retry-After": String(rl.retryAfterSeconds),
          "X-RateLimit-Limit": String(rl.limit),
          "X-RateLimit-Remaining": "0",
        },
      }
    );
  }

  return null;
}

/**
 * Defense-in-depth server authorization guard invoked at the top of API handlers.
 * Validates CSRF origin, sliding-window rate limits, encrypted HttpOnly session, and RBAC roles.
 */
export async function requireAuth(
  req: NextRequest,
  options: RequireAuthOptions = {}
): Promise<AuthGuardResult> {
  const {
    roles,
    checkCsrf = true,
    rateLimitKey = `api:${req.nextUrl.pathname}`,
    rateLimitMax = 60,
    rateLimitWindowMs = 60_000,
  } = options;

  const preflightError = enforceCsrfAndRateLimit(
    req,
    rateLimitKey,
    rateLimitMax,
    rateLimitWindowMs,
    checkCsrf
  );
  if (preflightError) {
    return { ok: false, response: preflightError };
  }

  const session = await getAuthSession();
  if (!session) {
    return {
      ok: false,
      response: NextResponse.json(
        {
          error: "Authentication required. Please sign in to continue.",
          code: "UNAUTHORIZED",
        },
        { status: 401 }
      ),
    };
  }

  if (roles && roles.length > 0 && !roles.includes(session.role)) {
    return {
      ok: false,
      response: NextResponse.json(
        {
          error: `Forbidden: requires role ${roles.join(" or ")}.`,
          code: "FORBIDDEN",
          currentRole: session.role,
        },
        { status: 403 }
      ),
    };
  }

  return { ok: true, session };
}
