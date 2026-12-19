"use client";

import React, { useState } from "react";
import {
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Mail,
  ShieldCheck,
  Sparkles,
  User,
} from "lucide-react";
import { CAMPUSES } from "@/data/campuses";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import { cn } from "@/lib/utils";
import { SwiggyPinMark } from "@/components/brand/SwiggyLogo";
import { Button } from "@/components/ui/Button";

const JUDGE_DEMO_ROLES = [
  {
    role: "student" as const,
    label: "Demo Student",
    badge: "student",
    hint: "Join pools, add own items, vote",
    email: "aarav.sharma@iitb.ac.in",
    password: "Campus@2026!",
    accent: "border-[#00A86B]/30 bg-[#ECFDF5] text-[#047857]",
  },
  {
    role: "captain" as const,
    label: "Hostel Squad Captain",
    badge: "captain",
    hint: "Checkout, coupons, Dineout book, reset",
    email: "diya.nair@iitb.ac.in",
    password: "Captain@2026!",
    accent: "border-[#FF5200]/30 bg-[#FFF5EF] text-[#C2410C]",
  },
  {
    role: "admin" as const,
    label: "Swiggy Ops Admin",
    badge: "admin",
    hint: "Full RBAC & MCP ops privileges",
    email: "ops.admin@swiggy.com",
    password: "SwiggyOps@2026!",
    accent: "border-[#02060C]/20 bg-[#F3F4F6] text-[#111827]",
  },
];

interface AuthFormPanelProps {
  mode: "login" | "register";
  onModeChange: (mode: "login" | "register") => void;
  onSuccess?: () => void;
}

export function AuthFormPanel({
  mode,
  onModeChange,
  onSuccess,
}: AuthFormPanelProps) {
  const { login, register } = useAuth();
  const { pushToast } = useToast();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [campusId, setCampusId] = useState(CAMPUSES[0]?.id ?? "iit-bombay");
  const [hostelBlock, setHostelBlock] = useState("Hostel 5");
  const [roomNumber, setRoomNumber] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleQuickFill = (presetEmail: string, presetPassword: string) => {
    onModeChange("login");
    setEmail(presetEmail);
    setPassword(presetPassword);
    setErrorMsg(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setIsSubmitting(true);

    try {
      if (mode === "login") {
        const res = await login(email, password);
        if (!res.ok) {
          setErrorMsg(res.error ?? "Sign-in failed.");
          return;
        }
        pushToast({
          title: "Signed in securely",
          description: "AES-256-GCM HttpOnly session cookie issued.",
          tone: "success",
        });
        onSuccess?.();
      } else {
        const res = await register({
          name,
          email,
          password,
          campusId,
          hostelBlock,
          roomNumber: roomNumber || undefined,
        });
        if (!res.ok) {
          setErrorMsg(res.error ?? "Registration failed.");
          return;
        }
        pushToast({
          title: "Campus account created",
          description: "Verified student session started securely.",
          tone: "success",
        });
        onSuccess?.();
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const pwdHasLen = password.length >= 8;
  const pwdHasUpper = /[A-Z]/.test(password);
  const pwdHasNum = /[0-9]/.test(password);
  const pwdHasSpecial = /[^A-Za-z0-9]/.test(password);

  return (
    <div className="space-y-5">
      {/* Authentic Swiggy Header */}
      <div className="flex items-center justify-between border-b border-[#02060C]/10 pb-4">
        <div>
          <h2 className="font-display text-2xl font-extrabold text-[#02060C]">
            {mode === "login" ? "Login" : "Sign up"}
          </h2>
          <p className="mt-1 text-xs text-[#686B78]">
            {mode === "login" ? "or " : "already have an account? "}
            <button
              type="button"
              onClick={() => {
                setErrorMsg(null);
                onModeChange(mode === "login" ? "register" : "login");
              }}
              className="font-bold text-[#FF5200] hover:underline cursor-pointer"
            >
              {mode === "login"
                ? "create a verified campus account"
                : "login to your account"}
            </button>
          </p>
        </div>
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FFF5EF] border border-[#FF5200]/15">
          <SwiggyPinMark size={34} />
        </div>
      </div>

      {/* Form */}
      <form onSubmit={(e) => void handleSubmit(e)} className="space-y-3.5">
        {mode === "register" && (
          <div className="space-y-1">
            <label className="text-[11px] font-bold uppercase tracking-wider text-[#686B78]">
              Full Name
            </label>
            <div className="relative">
              <User className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#686B78]" />
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Rohan Mehta"
                className="w-full rounded-xl border border-[#02060C]/15 bg-white py-2.5 pl-10 pr-3.5 text-sm font-medium text-[#02060C] focus:border-[#FF5200] focus:outline-none"
              />
            </div>
          </div>
        )}

        <div className="space-y-1">
          <label className="text-[11px] font-bold uppercase tracking-wider text-[#686B78]">
            Campus Email (.edu / .ac.in / @swiggy.com)
          </label>
          <div className="relative">
            <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#686B78]" />
            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@iitb.ac.in"
              className="w-full rounded-xl border border-[#02060C]/15 bg-white py-2.5 pl-10 pr-3.5 text-sm font-medium text-[#02060C] focus:border-[#FF5200] focus:outline-none"
            />
          </div>
        </div>

        <div className="space-y-1">
          <label className="text-[11px] font-bold uppercase tracking-wider text-[#686B78]">
            Password
          </label>
          <div className="relative">
            <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#686B78]" />
            <input
              type={showPassword ? "text" : "password"}
              required
              autoComplete={
                mode === "login" ? "current-password" : "new-password"
              }
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-xl border border-[#02060C]/15 bg-white py-2.5 pl-10 pr-10 text-sm font-medium text-[#02060C] focus:border-[#FF5200] focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#686B78] hover:text-[#02060C] cursor-pointer"
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        {mode === "register" && (
          <>
            <div className="grid grid-cols-2 gap-2 text-[11px]">
              {[
                { ok: pwdHasLen, label: "8+ characters" },
                { ok: pwdHasUpper, label: "Uppercase letter" },
                { ok: pwdHasNum, label: "Number (0–9)" },
                { ok: pwdHasSpecial, label: "Special symbol" },
              ].map((rule) => (
                <span
                  key={rule.label}
                  className={cn(
                    "inline-flex items-center gap-1 font-medium",
                    rule.ok ? "text-[#00A86B]" : "text-[#686B78]"
                  )}
                >
                  <CheckCircle2 className="h-3 w-3" />
                  {rule.label}
                </span>
              ))}
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <div className="space-y-1">
                <label className="text-[11px] font-bold uppercase tracking-wider text-[#686B78]">
                  Campus
                </label>
                <select
                  value={campusId}
                  onChange={(e) => setCampusId(e.target.value)}
                  className="w-full rounded-xl border border-[#02060C]/15 bg-white px-3 py-2 text-xs font-semibold text-[#02060C] focus:border-[#FF5200] focus:outline-none"
                >
                  {CAMPUSES.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.shortName}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-bold uppercase tracking-wider text-[#686B78]">
                  Hostel Block
                </label>
                <input
                  type="text"
                  required
                  value={hostelBlock}
                  onChange={(e) => setHostelBlock(e.target.value)}
                  placeholder="Hostel 5"
                  className="w-full rounded-xl border border-[#02060C]/15 bg-white px-3 py-2 text-xs font-semibold text-[#02060C] focus:border-[#FF5200] focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-bold uppercase tracking-wider text-[#686B78]">
                Room Number (optional)
              </label>
              <input
                type="text"
                value={roomNumber}
                onChange={(e) => setRoomNumber(e.target.value)}
                placeholder="Room 304"
                className="w-full rounded-xl border border-[#02060C]/15 bg-white px-3 py-2 text-xs font-semibold text-[#02060C] focus:border-[#FF5200] focus:outline-none"
              />
            </div>
          </>
        )}

        {errorMsg && (
          <div
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700"
          >
            {errorMsg}
          </div>
        )}

        <Button
          type="submit"
          variant="primary"
          size="lg"
          isLoading={isSubmitting}
          className="w-full font-extrabold uppercase tracking-wider text-xs"
        >
          {mode === "login" ? "Continue with Swiggy Security" : "Create Verified Student Account"}
        </Button>

        <p className="flex items-center gap-1.5 text-[11px] text-[#686B78]">
          <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#00A86B]" />
          <span>
            Protected with <strong>scrypt</strong> hashing, AES-256-GCM HttpOnly
            cookies &amp; CSRF origin checks.
          </span>
        </p>
      </form>

      {/* Judge Demo Role Quick-Fill Section */}
      <div className="rounded-2xl border border-[#02060C]/10 bg-[#F9F9FA] p-4 space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-[#02060C]">
            <Sparkles className="h-3.5 w-3.5 text-[#FF5200]" />
            Competition Judge Quick-Fill
          </span>
          <span className="text-[10px] font-semibold text-[#686B78]">
            1-click RBAC test
          </span>
        </div>

        <div className="space-y-2">
          {JUDGE_DEMO_ROLES.map((item) => (
            <button
              key={item.role}
              type="button"
              onClick={() => handleQuickFill(item.email, item.password)}
              className="flex w-full items-center justify-between gap-2 rounded-xl border border-[#02060C]/10 bg-white px-3 py-2 text-left transition hover:border-[#FF5200]/50 hover:shadow-xs cursor-pointer"
            >
              <div className="min-w-0">
                <p className="text-xs font-extrabold text-[#02060C]">
                  {item.label}
                </p>
                <p className="truncate text-[10px] text-[#686B78]">
                  {item.hint}
                </p>
              </div>
              <span
                className={cn(
                  "shrink-0 rounded-full border px-2 py-0.5 font-mono text-[10px] font-bold uppercase",
                  item.accent
                )}
              >
                {item.badge}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
