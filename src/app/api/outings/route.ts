import { NextRequest, NextResponse } from "next/server";
import { createOuting, listOutings } from "@/lib/dineout/outing-store";
import { createOutingSchema } from "@/lib/schemas/dineout-schemas";

export async function GET(request: NextRequest) {
  const campusId = request.nextUrl.searchParams.get("campusId") ?? undefined;
  const outings = listOutings(campusId);

  return NextResponse.json(
    {
      count: outings.length,
      outings,
    },
    { status: 200 }
  );
}

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON payload" },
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

  const outing = createOuting(parsed.data);
  return NextResponse.json(
    {
      ok: true,
      outing,
    },
    { status: 201 }
  );
}
