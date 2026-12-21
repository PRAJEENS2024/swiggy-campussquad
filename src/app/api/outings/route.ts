import { NextRequest, NextResponse } from "next/server";
import { createOuting, listOutings } from "@/lib/dineout/outing-store";
import { createOutingSchema } from "@/lib/schemas/dineout-schemas";
import { requireAuth } from "@/lib/security/auth-guard";
import { sanitizeText } from "@/lib/security/sanitize";

export async function GET(request: NextRequest) {
  const auth = await requireAuth(request, {
    roles: ["student", "captain", "admin"],
    checkCsrf: false,
    rateLimitKey: "outings:list",
    rateLimitMax: 120,
  });
  if (!auth.ok) return auth.response;

  const campusId = request.nextUrl.searchParams.get("campusId") ?? undefined;
  const outings = listOutings(campusId);

  return NextResponse.json(
    {
      count: outings.length,
      outings,
    },
    {
      status: 200,
      headers: { "Cache-Control": "no-store, private" },
    }
  );
}

export async function POST(request: NextRequest) {
  const auth = await requireAuth(request, {
    roles: ["student", "captain", "admin"],
    rateLimitKey: "outings:create",
    rateLimitMax: 30,
  });
  if (!auth.ok) return auth.response;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON payload", code: "BAD_REQUEST" },
      { status: 400 }
    );
  }

  const parsed = createOutingSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: parsed.error.issues[0]?.message ?? "Invalid outing payload",
        issues: parsed.error.issues,
      },
      { status: 400 }
    );
  }

  // Derive creator identity strictly from the verified server session.
  const outing = createOuting({
    ...parsed.data,
    title: sanitizeText(parsed.data.title, 70),
    rawPrompt: sanitizeText(parsed.data.rawPrompt, 280),
    creatorId: auth.session.userId,
    creatorName: auth.session.name,
    creatorHostelBlock: auth.session.hostelBlock,
  });
  return NextResponse.json(
    {
      ok: true,
      outing,
    },
    { status: 201 }
  );
}
