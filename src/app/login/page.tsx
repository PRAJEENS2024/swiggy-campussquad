"use client";

import React, { Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { sanitizeRedirectPath } from "@/lib/security/redirect";
import {
  SwiggyBannerLogo,
  SwiggyBrandLockup,
} from "@/components/brand/SwiggyLogo";
import { AuthFormPanel } from "@/components/auth/AuthFormPanel";

function LoginFormWithRedirect() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const safeNext = sanitizeRedirectPath(searchParams.get("next"), "/pool");

  return (
    <AuthFormPanel
      mode="login"
      onModeChange={(nextMode) => {
        if (nextMode === "register") {
          router.push(`/register?next=${encodeURIComponent(safeNext)}`);
        }
      }}
      onSuccess={() => {
        router.replace(safeNext);
        router.refresh();
      }}
    />
  );
}

export default function LoginPage() {
  return (
    <div className="min-h-[calc(100vh-4.5rem)] bg-[#FFF7F2]">
      {/* Seamless #FF5200 top band flowing directly from orange Navbar */}
      <div className="swiggy-hero-canvas py-6 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-5xl flex items-center justify-between gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-white/25 transition"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to CampusSquad Home
          </Link>
          <span className="rounded-full bg-white/15 px-3 py-1 text-[11px] font-bold text-white">
            Manual Verified Sign-In
          </span>
        </div>
      </div>

      <div className="relative z-10 mx-auto max-w-5xl px-4 pt-8 pb-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 overflow-hidden rounded-3xl border border-[#FF5200]/15 bg-white shadow-2xl lg:grid-cols-12">
          {/* Authentic Swiggy Orange Side Panel */}
          <div className="relative flex flex-col justify-between bg-[#FF5200] p-7 sm:p-9 text-white lg:col-span-5">
            <div className="space-y-4">
              <SwiggyBannerLogo />
              <SwiggyBrandLockup theme="dark" />
              <h1 className="font-display text-3xl font-extrabold leading-tight tracking-tight">
                Sign in to unlock Hostel Pool-Drops &amp; Squad Dineout.
              </h1>
              <p className="text-sm text-white/90 leading-relaxed">
                Enter your campus email and password to authenticate securely.
                Every shared cart, vote, coupon checkout, and table booking is
                protected by Web Crypto Edge middleware and server-side RBAC.
              </p>
            </div>

            <div className="mt-8 rounded-2xl bg-black/15 p-4 backdrop-blur-xs space-y-2 text-xs">
              <p className="inline-flex items-center gap-1.5 font-extrabold uppercase tracking-wider text-white">
                <ShieldCheck className="h-4 w-4" />
                Defense-in-Depth Auth
              </p>
              <ul className="space-y-1 text-white/90 text-[11px]">
                <li>• scrypt password hashing + timingSafeEqual</li>
                <li>• Web Crypto AES-256-GCM + HMAC HttpOnly cookies</li>
                <li>• CSRF origin checks &amp; per-IP rate limiting</li>
              </ul>
            </div>
          </div>

          {/* Crisp White Form Panel */}
          <div className="p-6 sm:p-9 lg:col-span-7">
            <Suspense
              fallback={
                <div className="h-64 rounded-2xl bg-[#FFF7F2] animate-pulse" />
              }
            >
              <LoginFormWithRedirect />
            </Suspense>
          </div>
        </div>
      </div>
    </div>
  );
}
