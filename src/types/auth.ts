export type UserRole = "student" | "captain" | "admin";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  campusId: string;
  hostelBlock: string;
  roomNumber?: string;
  verifiedCampusEmail: boolean;
  createdAtIso: string;
}

export interface StoredUserRecord extends AuthUser {
  passwordHash: string;
}

export interface AuthSessionPayload {
  sessionId: string;
  userId: string;
  email: string;
  name: string;
  role: UserRole;
  campusId: string;
  hostelBlock: string;
  roomNumber?: string;
  verifiedCampusEmail: boolean;
  issuedAtMs: number;
  expiresAtMs: number;
}

export interface DemoAccountPreset {
  role: UserRole;
  label: string;
  description: string;
  email: string;
  password: string;
  badgeText: string;
}
