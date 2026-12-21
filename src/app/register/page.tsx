"use client";

import React, { Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, CheckCircle2 } from "lucide-react";
import { sanitizeRedirectPath } from "@/lib/security/redirect";
import {
  SwiggyBannerLogo,
  SwiggyBrandLockup,
} from "@/components/brand/SwiggyLogo";
import { AuthFormPanel } from "@/components/auth/AuthFormPanel";

function RegisterFormWithRedirect() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const safeNext = sanitizeRedirectPath(searchParams.get("next"), "/pool");

  return (
    <AuthFormPanel
      mode="register"
      onModeChange={(nextMode) => {
        if (nextMode === "login") {
          router.push(`/login?next=${encodeURIComponent(safeNext)}`);
        }
      }}
      onSuccess={() => {
        router.replace(safeNext);
        router.refresh();
      }}
    />
  );
}

export default function RegisterPage() {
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
            Create Campus Account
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
                Verify your college email &amp; join your hostel squad.
              </h1>
              <p className="text-sm text-white/90 leading-relaxed">
                New accounts automatically receive verified student perks,
                ₹0-delivery Pool-Drop eligibility, encrypted serverless session
                persistence, and least-privilege RBAC protection.
              </p>
            </div>

            <div className="mt-8 rounded-2xl bg-black/15 p-4 backdrop-blur-xs space-y-2 text-xs">
              <p className="font-extrabold uppercase tracking-wider text-white">
                What you unlock instantly
              </p>
              <ul className="space-y-1.5 text-white/90 text-[11px]">
                <li className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                  Split delivery fees &amp; unlock ₹150+ MOV coupons
                </li>
                <li className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                  Vote in live Squad Dineout polls
                </li>
                <li className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                  Student Rewards + ₹200 DineCash credit
                </li>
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
              <RegisterFormWithRedirect />
            </Suspense>
          </div>
        </div>
      </div>
    </div>
  );
}
