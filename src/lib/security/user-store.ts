import crypto from "node:crypto";
import type {
  AuthUser,
  DemoAccountPreset,
  StoredUserRecord,
  UserRole,
} from "@/types/auth";
import { hashPassword, isCampusEmail, verifyPassword } from "./password";
import { sanitizeEmail, sanitizeText } from "./sanitize";

/**
 * Competition Judge Demo Role Quick-Fill Accounts.
 * Passwords satisfy the strong password policy and are stored solely as scrypt hashes server-side.
 */
export const DEMO_ACCOUNT_PRESETS: DemoAccountPreset[] = [
  {
    role: "student",
    label: "Demo Student",
    description: "Join pools, add own items, vote on squad dineouts",
    email: "aarav.sharma@iitb.ac.in",
    password: "Campus@2026!",
    badgeText: "student",
  },
  {
    role: "captain",
    label: "Hostel Squad Captain",
    description: "Apply pool coupons, checkout, book tables & reset demos",
    email: "diya.nair@iitb.ac.in",
    password: "Captain@2026!",
    badgeText: "captain",
  },
  {
    role: "admin",
    label: "Swiggy Ops Admin",
    description: "Full RBAC privileges, MCP tools & sandbox controls",
    email: "ops.admin@swiggy.com",
    password: "SwiggyOps@2026!",
    badgeText: "admin",
  },
];

const globalForUsers = globalThis as unknown as {
  __swiggyUsersById?: Map<string, StoredUserRecord>;
  __swiggyUsersSeeded?: boolean;
};

const usersById =
  globalForUsers.__swiggyUsersById ?? new Map<string, StoredUserRecord>();

if (!globalForUsers.__swiggyUsersById) {
  globalForUsers.__swiggyUsersById = usersById;
}

function seedDemoUsers(): void {
  if (globalForUsers.__swiggyUsersSeeded) return;

  const seeds: Array<{
    id: string;
    name: string;
    email: string;
    password: string;
    role: UserRole;
    campusId: string;
    hostelBlock: string;
    roomNumber?: string;
  }> = [
    {
      id: "usr-student-demo",
      name: "Aarav Sharma",
      email: "aarav.sharma@iitb.ac.in",
      password: "Campus@2026!",
      role: "student",
      campusId: "iit-bombay",
      hostelBlock: "Hostel 5",
      roomNumber: "Room 304",
    },
    {
      id: "usr-captain-demo",
      name: "Diya Nair",
      email: "diya.nair@iitb.ac.in",
      password: "Captain@2026!",
      role: "captain",
      campusId: "iit-bombay",
      hostelBlock: "Hostel 10",
      roomNumber: "Room 218",
    },
    {
      id: "usr-admin-demo",
      name: "Swiggy Ops Admin",
      email: "ops.admin@swiggy.com",
      password: "SwiggyOps@2026!",
      role: "admin",
      campusId: "iit-bombay",
      hostelBlock: "Campus Command",
      roomNumber: "HQ-01",
    },
  ];

  for (const s of seeds) {
    usersById.set(s.id, {
      id: s.id,
      name: s.name,
      email: sanitizeEmail(s.email),
      role: s.role,
      campusId: s.campusId,
      hostelBlock: s.hostelBlock,
      roomNumber: s.roomNumber,
      verifiedCampusEmail: isCampusEmail(s.email),
      createdAtIso: new Date().toISOString(),
      passwordHash: hashPassword(s.password),
    });
  }

  globalForUsers.__swiggyUsersSeeded = true;
}

export function toPublicUser(record: StoredUserRecord): AuthUser {
  const { passwordHash: _ignored, ...safeUser } = record;
  void _ignored;
  return safeUser;
}

export function findUserByEmail(email: string): StoredUserRecord | null {
  seedDemoUsers();
  const normalized = sanitizeEmail(email);
  for (const record of usersById.values()) {
    if (record.email === normalized) return record;
  }
  return null;
}

export function findUserById(userId: string): StoredUserRecord | null {
  seedDemoUsers();
  return usersById.get(userId) ?? null;
}

export function verifyUserCredentials(
  email: string,
  password: string
): AuthUser | null {
  const record = findUserByEmail(email);
  if (!record) return null;
  const ok = verifyPassword(password, record.passwordHash);
  if (!ok) return null;
  return toPublicUser(record);
}

export interface CreateUserInput {
  name: string;
  email: string;
  password: string;
  campusId: string;
  hostelBlock: string;
  roomNumber?: string;
}

export function createUser(input: CreateUserInput): AuthUser {
  seedDemoUsers();
  const normalizedEmail = sanitizeEmail(input.email);
  if (findUserByEmail(normalizedEmail)) {
    throw new Error("EMAIL_EXISTS");
  }

  const id = `usr-${crypto.randomUUID().slice(0, 8)}`;
  const record: StoredUserRecord = {
    id,
    name: sanitizeText(input.name, 80),
    email: normalizedEmail,
    // Public registration strictly assigns least-privilege "student" role.
    role: "student",
    campusId: sanitizeText(input.campusId, 60) || "iit-bombay",
    hostelBlock: sanitizeText(input.hostelBlock, 60) || "Hostel Block A",
    roomNumber: input.roomNumber
      ? sanitizeText(input.roomNumber, 30)
      : undefined,
    verifiedCampusEmail: isCampusEmail(normalizedEmail),
    createdAtIso: new Date().toISOString(),
    passwordHash: hashPassword(input.password),
  };

  usersById.set(id, record);
  return toPublicUser(record);
}
