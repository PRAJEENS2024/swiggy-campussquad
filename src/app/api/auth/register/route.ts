import { NextResponse, type NextRequest } from "next/server";
import { registerSchema } from "@/lib/schemas/auth-schemas";
import { enforceCsrfAndRateLimit } from "@/lib/security/auth-guard";
import { toSafeErrorMessage } from "@/lib/security/sanitize";
import { issueRotatedAuthSession } from "@/lib/security/session";
import { createUser } from "@/lib/security/user-store";

export async function POST(req: NextRequest) {
  const blocked = enforceCsrfAndRateLimit(
    req,
    "auth:register",
    10,
    60_000,
    true
  );
  if (blocked) return blocked;

  try {
    const body = await req.json().catch(() => null);
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message ?? "Invalid registration details.",
          code: "VALIDATION_ERROR",
          issues: parsed.error.issues.map((i) => ({
            field: i.path.join("."),
            message: i.message,
          })),
        },
        { status: 400 }
      );
    }

    const user = createUser(parsed.data);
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
      { status: 201 }
    );
  } catch (err) {
    if (err instanceof Error && err.message === "EMAIL_EXISTS") {
      return NextResponse.json(
        {
          error: "An account with this campus email already exists.",
          code: "EMAIL_EXISTS",
        },
        { status: 409 }
      );
    }

    return NextResponse.json(
      {
        error: toSafeErrorMessage(err, "Unable to register account right now."),
        code: "REGISTER_ERROR",
      },
      { status: 500 }
    );
  }
}
