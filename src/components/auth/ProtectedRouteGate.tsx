"use client";

import React, { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Lock } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { sanitizeRedirectPath } from "@/lib/security/redirect";
import { SwiggyPinMark } from "@/components/brand/SwiggyLogo";

interface ProtectedRouteGateProps {
  children: React.ReactNode;
}

/**
 * Client-side defense-in-depth auth handoff gate complementing Edge Middleware.
 * Renders a clean branded Swiggy check screen during session hydration and redirects
 * unauthenticated visitors to `/login?next=<sanitizedPath>`.
 */
export function ProtectedRouteGate({ children }: ProtectedRouteGateProps) {
  const { isAuthenticated, isLoading } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      const safeNext = sanitizeRedirectPath(pathname, "/pool");
      router.replace(`/login?next=${encodeURIComponent(safeNext)}`);
    }
  }, [isAuthenticated, isLoading, pathname, router]);

  if (isLoading || !isAuthenticated) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center px-4 py-16 text-center">
        <div className="mb-4 animate-pulse drop-shadow-[0_10px_20px_rgba(255,82,0,0.3)]">
          <SwiggyPinMark size={52} />
        </div>
        <div className="inline-flex items-center gap-1.5 rounded-full border border-[#FF5200]/20 bg-[#FFF5EF] px-3 py-1 text-xs font-bold text-[#FF5200]">
          <Lock className="h-3.5 w-3.5" />
          <span>
            {isLoading
              ? "Verifying encrypted Swiggy session..."
              : "Redirecting to Swiggy Sign In..."}
          </span>
        </div>
        <p className="mt-2 text-xs text-[#686B78]">
          Protected workspace — sign in with your verified campus account.
        </p>
      </div>
    );
  }

  return <>{children}</>;
}
