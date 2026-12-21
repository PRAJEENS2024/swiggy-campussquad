import crypto from "node:crypto";
import { cookies } from "next/headers";
import type {
  AuthUser,
  DemoAccountPreset,
  StoredUserRecord,
  UserRole,
} from "@/types/auth";
import {
  hashPassword,
  isCampusEmail,
  verifyPassword,
} from "@/lib/security/password";
import { sanitizeEmail, sanitizeText } from "@/lib/security/sanitize";
import {
  REG_VAULT_COOKIE_NAME,
  sealEdgeJson,
  unsealEdgeJson,
} from "./edge-token";

const VAULT_TTL_SECONDS = 30 * 24 * 60 * 60; // 30 days
const MAX_VAULT_RECORDS = 5;

export const DEMO_ACCOUNT_PRESETS: DemoAccountPreset[] = [
  {
    role: "student",
    label: "Demo Student",
    description: "Join pools, add own items, vote on squad dineouts",
    email: "aarav.sharma@sece.ac.in",
    password: "Campus@2026!",
    badgeText: "student",
  },
  {
    role: "captain",
    label: "Hostel Squad Captain",
    description: "Apply pool coupons, checkout, book tables & reset demos",
    email: "diya.nair@sece.ac.in",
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
      email: "aarav.sharma@sece.ac.in",
      password: "Campus@2026!",
      role: "student",
      campusId: "sece-coimbatore",
      hostelBlock: "Boys Hostel · Block A",
      roomNumber: "Room 304",
    },
    {
      id: "usr-captain-demo",
      name: "Diya Nair",
      email: "diya.nair@sece.ac.in",
      password: "Captain@2026!",
      role: "captain",
      campusId: "sece-coimbatore",
      hostelBlock: "Girls Hostel · Block C",
      roomNumber: "Room 218",
    },
    {
      id: "usr-admin-demo",
      name: "Swiggy Ops Admin",
      email: "ops.admin@swiggy.com",
      password: "SwiggyOps@2026!",
      role: "admin",
      campusId: "sece-coimbatore",
      hostelBlock: "Boys Hostel · Block A",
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

async function readVaultRecords(): Promise<StoredUserRecord[]> {
  try {
    const cookieStore = await cookies();
    const raw = cookieStore.get(REG_VAULT_COOKIE_NAME)?.value;
    if (!raw) return [];
    const records = await unsealEdgeJson<StoredUserRecord[]>(
      raw,
      "swiggy-reg-vault"
    );
    return Array.isArray(records) ? records : [];
  } catch {
    return [];
  }
}

export async function saveRegisteredUserToVault(
  record: StoredUserRecord
): Promise<void> {
  const existing = await readVaultRecords();
  const deduped = existing.filter((r) => r.email !== record.email);
  const next = [...deduped.slice(-(MAX_VAULT_RECORDS - 1)), record];
  const sealed = await sealEdgeJson(next, "swiggy-reg-vault");

  const cookieStore = await cookies();
  cookieStore.set(REG_VAULT_COOKIE_NAME, sealed, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: VAULT_TTL_SECONDS,
  });
}

export function findUserByEmail(email: string): StoredUserRecord | null {
  seedDemoUsers();
  const normalized = sanitizeEmail(email);
  for (const record of usersById.values()) {
    if (record.email === normalized) return record;
  }
  return null;
}

export async function findUserByEmailWithVault(
  email: string
): Promise<StoredUserRecord | null> {
  const local = findUserByEmail(email);
  if (local) return local;

  const normalized = sanitizeEmail(email);
  const vault = await readVaultRecords();
  const found = vault.find((r) => sanitizeEmail(r.email) === normalized) ?? null;
  if (found) {
    usersById.set(found.id, found);
  }
  return found;
}

export function findUserById(userId: string): StoredUserRecord | null {
  seedDemoUsers();
  return usersById.get(userId) ?? null;
}

export async function findUserByIdWithVault(
  userId: string
): Promise<StoredUserRecord | null> {
  const local = findUserById(userId);
  if (local) return local;

  const vault = await readVaultRecords();
  const found = vault.find((r) => r.id === userId) ?? null;
  if (found) {
    usersById.set(found.id, found);
  }
  return found;
}

export function verifyUserCredentials(
  email: string,
  password: string
): AuthUser | null {
  const record = findUserByEmail(email);
  if (!record) return null;
  if (!verifyPassword(password, record.passwordHash)) return null;
  return toPublicUser(record);
}

export async function verifyUserCredentialsWithVault(
  email: string,
  password: string
): Promise<AuthUser | null> {
  const record = await findUserByEmailWithVault(email);
  if (!record) return null;
  if (!verifyPassword(password, record.passwordHash)) return null;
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

export function createUserRecord(input: CreateUserInput): StoredUserRecord {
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
    campusId: sanitizeText(input.campusId, 60) || "sece-coimbatore",
    hostelBlock: sanitizeText(input.hostelBlock, 60) || "Boys Hostel · Block A",
    roomNumber: input.roomNumber
      ? sanitizeText(input.roomNumber, 30)
      : undefined,
    verifiedCampusEmail: isCampusEmail(normalizedEmail),
    createdAtIso: new Date().toISOString(),
    passwordHash: hashPassword(input.password),
  };

  usersById.set(id, record);
  return record;
}

export function createUser(input: CreateUserInput): AuthUser {
  return toPublicUser(createUserRecord(input));
}
