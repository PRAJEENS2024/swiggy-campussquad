import { NextResponse, type NextRequest } from "next/server";
import { loginSchema } from "@/lib/schemas/auth-schemas";
import { enforceCsrfAndRateLimit } from "@/lib/security/auth-guard";
import { toSafeErrorMessage } from "@/lib/security/sanitize";
import { issueRotatedAuthSession } from "@/lib/security/session";
import { verifyUserCredentials } from "@/lib/security/user-store";

export async function POST(req: NextRequest) {
  const blocked = enforceCsrfAndRateLimit(req, "auth:login", 10, 60_000, true);
  if (blocked) return blocked;

  try {
    const body = await req.json().catch(() => null);
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message ?? "Invalid login credentials.",
          code: "VALIDATION_ERROR",
        },
        { status: 400 }
      );
    }

    const user = verifyUserCredentials(parsed.data.email, parsed.data.password);
    if (!user) {
      return NextResponse.json(
        {
          error: "Invalid email or password.",
          code: "INVALID_CREDENTIALS",
        },
        { status: 401 }
      );
    }

    const session = await issueRotatedAuthSession(user);

    return NextResponse.json({
      user,
      session: {
        sessionId: session.sessionId,
        role: session.role,
        expiresAtMs: session.expiresAtMs,
      },
    });
  } catch (err) {
    return NextResponse.json(
      {
        error: toSafeErrorMessage(err, "Unable to sign in right now."),
        code: "AUTH_ERROR",
      },
      { status: 500 }
    );
  }
}
