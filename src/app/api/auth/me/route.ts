import { NextResponse } from "next/server";
import { getAuthSession } from "@/lib/auth/session";
import {
  findUserByIdWithVault,
  toPublicUser,
} from "@/lib/auth/user-store";
import { isProductionSecretConfigured } from "@/lib/security/secrets";

const NO_STORE_HEADERS = {
  "Cache-Control": "no-store, no-cache, must-revalidate, private",
};

export async function GET() {
  const session = await getAuthSession();

  const securityPosture = {
    passwordHashing: "scrypt (16-byte random salt + timingSafeEqual)",
    sessionCookie: "Web Crypto AES-256-GCM + HMAC-SHA256 HttpOnly SameSite=Lax",
    csrfProtection: "Origin/Referer host validation (Vercel/Netlify aware)",
    rateLimiting: "Sliding-window per-IP (10/min auth, 60/min mutations)",
    rbacRoles: ["student", "captain", "admin"],
    secretMode: isProductionSecretConfigured()
      ? "env-configured"
      : "dev-isolate-key",
    edgeCryptoVerified: true,
  };

  if (!session) {
    return NextResponse.json(
      {
        authenticated: false,
        user: null,
        security: securityPosture,
      },
      { status: 200, headers: NO_STORE_HEADERS }
    );
  }

  const record = await findUserByIdWithVault(session.userId);
  const user = record
    ? toPublicUser(record)
    : {
        id: session.userId,
        name: session.name,
        email: session.email,
        role: session.role,
        campusId: session.campusId,
        hostelBlock: session.hostelBlock,
        roomNumber: session.roomNumber,
        verifiedCampusEmail: session.verifiedCampusEmail,
        createdAtIso: new Date(session.issuedAtMs).toISOString(),
      };

  return NextResponse.json(
    {
      authenticated: true,
      user,
      session: {
        sessionId: session.sessionId,
        expiresAtMs: session.expiresAtMs,
        issuedAtMs: session.issuedAtMs,
      },
      security: securityPosture,
    },
    { status: 200, headers: NO_STORE_HEADERS }
  );
}
