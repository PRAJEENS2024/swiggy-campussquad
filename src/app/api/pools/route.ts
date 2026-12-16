import { NextRequest, NextResponse } from "next/server";
import { createPool, listPools } from "@/lib/pool/pool-store";
import { createPoolSchema } from "@/lib/schemas/pool-schemas";

export async function GET(request: NextRequest) {
  const campusId = request.nextUrl.searchParams.get("campusId") ?? undefined;
  const gateId = request.nextUrl.searchParams.get("gateId") ?? undefined;

  const pools = listPools({ campusId, gateId });
  return NextResponse.json(
    {
      count: pools.length,
      pools,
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

  const pool = createPool(parsed.data);
  return NextResponse.json(
    {
      ok: true,
      pool,
    },
    { status: 201 }
  );
}
