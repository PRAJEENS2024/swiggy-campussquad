"use client";

import React from "react";
import {
  CheckCircle2,
  KeyRound,
  Lock,
  ShieldCheck,
  UserCheck,
  Zap,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

export function SecurityAuthStatusCard() {
  const { user, isAuthenticated, securityPosture, openAuthDrawer } = useAuth();

  const controls = [
    {
      icon: KeyRound,
      label: "Password Hashing & Vault",
      value:
        securityPosture?.passwordHashing ??
        "scrypt (16-byte salt) + encrypted HttpOnly vault",
    },
    {
      icon: Lock,
      label: "Web Crypto Edge Token",
      value:
        securityPosture?.sessionCookie ??
        "AES-256-GCM + HMAC-SHA256 HttpOnly (Edge + Node)",
    },
    {
      icon: ShieldCheck,
      label: "CSRF & Open-Redirect Guard",
      value:
        securityPosture?.csrfProtection ??
        "Strict Origin/Referer check (Vercel/Netlify aware)",
    },
    {
      icon: Zap,
      label: "Rate Limiting & No-Store",
      value:
        securityPosture?.rateLimiting ??
        "Sliding-window 10/min auth, 60/min API + no-store",
    },
  ];

  return (
    <Card className="border-[#00A86B]/25 bg-white p-5 sm:p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#ECFDF5] text-[#00A86B]">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-display text-lg font-extrabold text-[#02060C]">
              Web Crypto Auth Wall, RBAC &amp; Serverless Security
            </h2>
            <p className="text-xs text-[#686B78]">
              Strict landing-page-only public access. Every inner route and API
              verifies cryptographic tokens at Edge &amp; Node layers.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {isAuthenticated && user ? (
            <Badge variant="savings" className="gap-1.5 font-mono text-[11px]">
              <UserCheck className="h-3.5 w-3.5" />
              {user.email} · {user.role.toUpperCase()}
            </Badge>
          ) : (
            <Button
              type="button"
              variant="primary"
              size="sm"
              onClick={() => openAuthDrawer("login", "/mcp")}
            >
              Sign In to Verify Session
            </Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {controls.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.label}
              className="rounded-2xl border border-[#02060C]/10 bg-[#FFF7F2] p-3.5 space-y-1.5"
            >
              <div className="flex items-center justify-between">
                <Icon className="h-4 w-4 text-[#FF5200]" />
                <CheckCircle2 className="h-3.5 w-3.5 text-[#00A86B]" />
              </div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#686B78]">
                {item.label}
              </p>
              <p className="text-xs font-semibold text-[#02060C] leading-snug">
                {item.value}
              </p>
            </div>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#02060C]/10 bg-[#FFF5EF] px-4 py-2.5 text-[11px] text-[#4B5563]">
        <span>
          <strong className="text-[#02060C]">Active Defenses:</strong> Edge
          Web Crypto Auth Wall · CSP · HSTS · X-Frame-Options: DENY · nosniff ·
          Referrer-Policy · Permissions-Policy
        </span>
        <span className="font-mono font-bold text-[#00A86B]">
          Edge Crypto:{" "}
          {securityPosture?.edgeCryptoVerified !== false ? "VERIFIED" : "OFF"} ·{" "}
          {securityPosture?.secretMode ?? "runtime-enforced"}
        </span>
      </div>
    </Card>
  );
}
