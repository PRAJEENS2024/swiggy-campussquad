import { NextResponse, type NextRequest } from "next/server";
import { enforceCsrfAndRateLimit } from "@/lib/security/auth-guard";
import { clearAuthSession } from "@/lib/auth/session";

const NO_STORE_HEADERS = {
  "Cache-Control": "no-store, no-cache, must-revalidate, private",
};

export async function POST(req: NextRequest) {
  const blocked = enforceCsrfAndRateLimit(req, "auth:logout", 30, 60_000, true);
  if (blocked) {
    blocked.headers.set("Cache-Control", NO_STORE_HEADERS["Cache-Control"]);
    return blocked;
  }

  await clearAuthSession();
  return NextResponse.json(
    { ok: true, message: "Signed out securely." },
    { status: 200, headers: NO_STORE_HEADERS }
  );
}
