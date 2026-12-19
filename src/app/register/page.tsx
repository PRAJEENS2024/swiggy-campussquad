"use client";

import React from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, CheckCircle2 } from "lucide-react";
import { SwiggyBrandLockup } from "@/components/brand/SwiggyLogo";
import { AuthFormPanel } from "@/components/auth/AuthFormPanel";

export default function RegisterPage() {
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
                Verify your college email &amp; join your hostel squad.
              </h1>
              <p className="text-sm text-white/90 leading-relaxed">
                New accounts automatically receive verified student perks,
                ₹0-delivery Pool-Drop eligibility, and least-privilege RBAC
                protection.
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
            <AuthFormPanel
              mode="register"
              onModeChange={(next) => {
                if (next === "login") router.push("/login");
              }}
              onSuccess={() => router.push("/")}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
