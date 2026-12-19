"use client";

import React from "react";
import Link from "next/link";
import { LogOut, ShieldCheck, UserCheck } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import { SwiggyBannerLogo } from "@/components/brand/SwiggyLogo";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { SlideOver } from "@/components/ui/Drawer";
import { AuthFormPanel } from "./AuthFormPanel";

export function AuthDrawer() {
  const {
    user,
    isAuthenticated,
    isAuthDrawerOpen,
    authDrawerMode,
    setAuthDrawerMode,
    closeAuthDrawer,
    logout,
  } = useAuth();
  const { showToast } = useToast();

  const handleLogout = async () => {
    await logout();
    closeAuthDrawer();
    showToast("Signed out", {
      description: "Your server session has been revoked.",
      tone: "info",
    });
  };

  return (
    <SlideOver
      isOpen={isAuthDrawerOpen}
      onClose={closeAuthDrawer}
      title={isAuthenticated ? "Campus Account & Security" : "Swiggy CampusSquad Auth"}
      subtitle="Verified RBAC roles · AES-256-GCM HttpOnly session"
    >
      <div className="mb-4 flex items-center justify-between rounded-2xl bg-[#FF5200] px-4 py-3 text-white shadow-sm">
        <SwiggyBannerLogo className="border-white/25 shadow-none" />
        <span className="rounded-full bg-white/20 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-white">
          Secure Auth
        </span>
      </div>

      {isAuthenticated && user ? (
        <div className="space-y-5">
          <div className="rounded-2xl border border-[#02060C]/10 bg-[#FFF5EF] p-4 space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FF5200] text-lg font-extrabold text-white shadow-sm">
                  {user.name.slice(0, 1).toUpperCase()}
                </div>
                <div>
                  <h3 className="font-display text-base font-extrabold text-[#02060C]">
                    {user.name}
                  </h3>
                  <p className="text-xs text-[#686B78]">{user.email}</p>
                </div>
              </div>
              <Badge variant="savings" className="uppercase font-mono text-[10px]">
                {user.role}
              </Badge>
            </div>

            <div className="grid grid-cols-2 gap-2 border-t border-[#FF5200]/15 pt-3 text-xs">
              <div>
                <p className="text-[10px] font-bold uppercase text-[#686B78]">
                  Hostel Block
                </p>
                <p className="font-bold text-[#02060C]">
                  {user.hostelBlock}
                  {user.roomNumber ? ` · ${user.roomNumber}` : ""}
                </p>
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase text-[#686B78]">
                  Email Status
                </p>
                <p className="inline-flex items-center gap-1 font-bold text-[#00A86B]">
                  <UserCheck className="h-3.5 w-3.5" />
                  {user.verifiedCampusEmail ? "Verified .edu" : "Standard"}
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-[#02060C]/10 bg-white p-4 space-y-2 text-xs text-[#4B5563]">
            <p className="inline-flex items-center gap-1.5 font-bold text-[#02060C]">
              <ShieldCheck className="h-4 w-4 text-[#00A86B]" />
              Active Role Permissions ({user.role})
            </p>
            <ul className="list-disc pl-5 space-y-1 text-[11px]">
              <li>Join pools, add/edit your own items, vote on outings</li>
              {(user.role === "captain" || user.role === "admin") && (
                <>
                  <li>Force-apply pool coupons &amp; trigger gate checkout</li>
                  <li>Book Dineout tables &amp; run Stay-In Hostel Party Flip</li>
                  <li>Reset seeded demo state via /api/demo/reset</li>
                </>
              )}
              {user.role === "admin" && (
                <li>Full administrative Swiggy MCP &amp; Ops access</li>
              )}
            </ul>
          </div>

          <div className="flex flex-col gap-2">
            <Link href="/mcp" onClick={closeAuthDrawer}>
              <Button variant="outline" size="md" className="w-full">
                Inspect Security &amp; MCP Status
              </Button>
            </Link>
            <Button
              type="button"
              variant="secondary"
              size="md"
              className="w-full"
              onClick={() => void handleLogout()}
            >
              <LogOut className="h-4 w-4" />
              Sign Out &amp; Revoke Session
            </Button>
          </div>
        </div>
      ) : (
        <AuthFormPanel
          mode={authDrawerMode}
          onModeChange={setAuthDrawerMode}
          onSuccess={closeAuthDrawer}
        />
      )}
    </SlideOver>
  );
}
