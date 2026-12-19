import { NextResponse } from "next/server";
import { getAuthSession } from "@/lib/security/session";
import { DEMO_ACCOUNT_PRESETS, findUserById, toPublicUser } from "@/lib/security/user-store";

export async function GET() {
  const session = await getAuthSession();

  const securityPosture = {
    passwordHashing: "scrypt (16-byte random salt + timingSafeEqual)",
    sessionCookie: "AES-256-GCM + HMAC-SHA256 HttpOnly SameSite=Lax",
    csrfProtection: "Origin/Referer host validation on mutating endpoints",
    rateLimiting: "Sliding-window per-IP (10/min auth, 60/min mutations)",
    rbacRoles: ["student", "captain", "admin"],
    secretMode:
      process.env.AUTH_SESSION_SECRET || process.env.SWIGGY_MCP_SESSION_SECRET
        ? "env-configured"
        : "ephemeral-dev-csprng",
  };

  if (!session) {
    return NextResponse.json({
      authenticated: false,
      user: null,
      security: securityPosture,
      demoAccounts: DEMO_ACCOUNT_PRESETS.map(({ role, label, description, email, badgeText }) => ({
        role,
        label,
        description,
        email,
        badgeText,
      })),
    });
  }

  const record = findUserById(session.userId);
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

  return NextResponse.json({
    authenticated: true,
    user,
    session: {
      sessionId: session.sessionId,
      expiresAtMs: session.expiresAtMs,
      issuedAtMs: session.issuedAtMs,
    },
    security: securityPosture,
  });
}
