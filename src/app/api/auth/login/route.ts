import { NextResponse, type NextRequest } from "next/server";
import { loginSchema } from "@/lib/schemas/auth-schemas";
import { enforceCsrfAndRateLimit } from "@/lib/security/auth-guard";
import { sanitizeEmail, toSafeErrorMessage } from "@/lib/security/sanitize";
import { issueRotatedAuthSession } from "@/lib/auth/session";
import { verifyUserCredentialsWithVault } from "@/lib/auth/user-store";

const NO_STORE_HEADERS = {
  "Cache-Control": "no-store, no-cache, must-revalidate, private",
};

export async function POST(req: NextRequest) {
  const blocked = enforceCsrfAndRateLimit(req, "auth:login", 10, 60_000, true);
  if (blocked) {
    blocked.headers.set("Cache-Control", NO_STORE_HEADERS["Cache-Control"]);
    return blocked;
  }

  try {
    const body = await req.json().catch(() => null);
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Invalid email or password",
          code: "INVALID_CREDENTIALS",
        },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const normalizedEmail = sanitizeEmail(parsed.data.email);
    const user = await verifyUserCredentialsWithVault(
      normalizedEmail,
      parsed.data.password
    );
    if (!user) {
      return NextResponse.json(
        {
          error: "Invalid email or password",
          code: "INVALID_CREDENTIALS",
        },
        { status: 401, headers: NO_STORE_HEADERS }
      );
    }

    const session = await issueRotatedAuthSession(user);

    return NextResponse.json(
      {
        user,
        session: {
          sessionId: session.sessionId,
          role: session.role,
          expiresAtMs: session.expiresAtMs,
        },
      },
      { status: 200, headers: NO_STORE_HEADERS }
    );
  } catch (err) {
    return NextResponse.json(
      {
        error: toSafeErrorMessage(err, "Unable to sign in right now."),
        code: "AUTH_ERROR",
      },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
