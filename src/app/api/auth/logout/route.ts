import { NextResponse, type NextRequest } from "next/server";
import { enforceCsrfAndRateLimit } from "@/lib/security/auth-guard";
import { clearAuthSession } from "@/lib/security/session";

export async function POST(req: NextRequest) {
  const blocked = enforceCsrfAndRateLimit(req, "auth:logout", 30, 60_000, true);
  if (blocked) return blocked;

  await clearAuthSession();
  return NextResponse.json({ ok: true, message: "Signed out securely." });
}
