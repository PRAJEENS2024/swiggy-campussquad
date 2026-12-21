import { NextResponse, type NextRequest } from "next/server";
import { registerSchema } from "@/lib/schemas/auth-schemas";
import { enforceCsrfAndRateLimit } from "@/lib/security/auth-guard";
import { sanitizeEmail, toSafeErrorMessage } from "@/lib/security/sanitize";
import { issueRotatedAuthSession } from "@/lib/auth/session";
import {
  createUserRecord,
  findUserByEmailWithVault,
  saveRegisteredUserToVault,
  toPublicUser,
} from "@/lib/auth/user-store";

const NO_STORE_HEADERS = {
  "Cache-Control": "no-store, no-cache, must-revalidate, private",
};

export async function POST(req: NextRequest) {
  const blocked = enforceCsrfAndRateLimit(
    req,
    "auth:register",
    10,
    60_000,
    true
  );
  if (blocked) {
    blocked.headers.set("Cache-Control", NO_STORE_HEADERS["Cache-Control"]);
    return blocked;
  }

  try {
    const body = await req.json().catch(() => null);
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message ?? "Invalid registration details.",
          code: "VALIDATION_ERROR",
          issues: parsed.error.issues.map((i) => ({
            field: i.path.join("."),
            message: i.message,
          })),
        },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const normalizedEmail = sanitizeEmail(parsed.data.email);
    const existing = await findUserByEmailWithVault(normalizedEmail);
    if (existing) {
      return NextResponse.json(
        {
          error: "An account with this campus email already exists.",
          code: "EMAIL_EXISTS",
        },
        { status: 409, headers: NO_STORE_HEADERS }
      );
    }

    const record = createUserRecord({
      ...parsed.data,
      email: normalizedEmail,
    });
    await saveRegisteredUserToVault(record);
    const user = toPublicUser(record);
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
      { status: 201, headers: NO_STORE_HEADERS }
    );
  } catch (err) {
    if (err instanceof Error && err.message === "EMAIL_EXISTS") {
      return NextResponse.json(
        {
          error: "An account with this campus email already exists.",
          code: "EMAIL_EXISTS",
        },
        { status: 409, headers: NO_STORE_HEADERS }
      );
    }

    return NextResponse.json(
      {
        error: toSafeErrorMessage(err, "Unable to register account right now."),
        code: "REGISTER_ERROR",
      },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
