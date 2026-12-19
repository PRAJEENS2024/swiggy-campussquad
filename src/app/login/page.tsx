"use client";

import React from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { SwiggyBrandLockup } from "@/components/brand/SwiggyLogo";
import { AuthFormPanel } from "@/components/auth/AuthFormPanel";

export default function LoginPage() {
  const router = useRouter();

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-[#F9F9FA] px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl space-y-5">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#686B78] hover:text-[#FF5200] transition"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to CampusSquad Home
        </Link>

        <div className="grid grid-cols-1 overflow-hidden rounded-3xl border border-[#02060C]/10 bg-white shadow-xl lg:grid-cols-12">
          {/* Authentic Swiggy Orange Side Panel */}
          <div className="relative flex flex-col justify-between bg-[#FF5200] p-7 sm:p-9 text-white lg:col-span-5">
            <div className="space-y-4">
              <SwiggyBrandLockup theme="dark" />
              <h1 className="font-display text-3xl font-extrabold leading-tight tracking-tight">
                Sign in to unlock Hostel Pool-Drops &amp; Squad Dineout.
              </h1>
              <p className="text-sm text-white/90 leading-relaxed">
                Verified campus accounts protect every shared cart, vote,
                coupon checkout, and Dineout table reservation with RBAC
                authorization.
              </p>
            </div>

            <div className="mt-8 rounded-2xl bg-black/15 p-4 backdrop-blur-xs space-y-2 text-xs">
              <p className="inline-flex items-center gap-1.5 font-extrabold uppercase tracking-wider text-white">
                <ShieldCheck className="h-4 w-4" />
                Defense-in-Depth Auth
              </p>
              <ul className="space-y-1 text-white/90 text-[11px]">
                <li>• scrypt password hashing + timingSafeEqual</li>
                <li>• AES-256-GCM + HMAC HttpOnly session cookies</li>
                <li>• CSRF origin checks &amp; per-IP rate limiting</li>
              </ul>
            </div>
          </div>

          {/* Crisp White Form Panel */}
          <div className="p-6 sm:p-9 lg:col-span-7">
            <AuthFormPanel
              mode="login"
              onModeChange={(next) => {
                if (next === "register") router.push("/register");
              }}
              onSuccess={() => router.push("/")}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
