import { NextRequest, NextResponse } from "next/server";
import { createPool, listPools } from "@/lib/pool/pool-store";
import { createPoolSchema } from "@/lib/schemas/pool-schemas";
import { requireAuth } from "@/lib/security/auth-guard";
import { sanitizeText } from "@/lib/security/sanitize";

export async function GET(request: NextRequest) {
  const auth = await requireAuth(request, {
    roles: ["student", "captain", "admin"],
    checkCsrf: false,
    rateLimitKey: "pools:list",
    rateLimitMax: 120,
  });
  if (!auth.ok) return auth.response;

  const campusId = request.nextUrl.searchParams.get("campusId") ?? undefined;
  const gateId = request.nextUrl.searchParams.get("gateId") ?? undefined;

  const pools = listPools({ campusId, gateId });
  return NextResponse.json(
    {
      count: pools.length,
      pools,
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
    rateLimitKey: "pools:create",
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

  const parsed = createPoolSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: parsed.error.issues[0]?.message ?? "Invalid pool parameters",
        issues: parsed.error.issues,
      },
      { status: 400 }
    );
  }

  // Never trust client-supplied identity; derive strictly from verified server session.
  const pool = createPool({
    ...parsed.data,
    title: sanitizeText(parsed.data.title, 60),
    subtitle: parsed.data.subtitle
      ? sanitizeText(parsed.data.subtitle, 120)
      : undefined,
    captainId: auth.session.userId,
    captainName: auth.session.name,
    captainHostelBlock: auth.session.hostelBlock,
  });
  return NextResponse.json(
    {
      ok: true,
      pool,
    },
    { status: 201 }
  );
}
