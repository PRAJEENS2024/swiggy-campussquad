"use client";

import React from "react";
import {
  CheckCircle2,
  Cpu,
  KeyRound,
  Link2,
  LogOut,
  RefreshCw,
  Server,
  ShieldCheck,
  Terminal,
} from "lucide-react";
import { useSwiggyMcp } from "@/context/McpTraceContext";
import { SwiggyPinMark } from "@/components/brand/SwiggyLogo";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

export function McpConnectionPanel({
  oauthNotice,
}: {
  oauthNotice?: string | null;
}) {
  const {
    mode,
    toggleMode,
    authStatus,
    traces,
    avgLatencyMs,
    disconnectSession,
    setDrawerOpen,
  } = useSwiggyMcp();

  return (
    <div className="space-y-4">
      {oauthNotice && (
        <div className="rounded-2xl border border-[#FC8019]/35 bg-[#FFF1E6] px-4 py-3 text-xs font-semibold text-[#1B1E24]">
          {oauthNotice}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Left: Protocol & Connection Overview */}
        <Card warm className="p-5 sm:p-6 lg:col-span-7 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0F1117] text-[#FF5200] shadow-xs">
                <Cpu className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-display text-lg font-extrabold text-[#0F1117]">
                  Swiggy MCP Bridge &amp; OAuth 2.1 PKCE
                </h2>
                <p className="text-xs text-[#4B5563]">
                  Streamable HTTP · JSON-RPC 2.0 · HttpOnly Encrypted Cookies
                </p>
              </div>
            </div>
            <Badge
              variant={
                mode === "live" && authStatus.connected
                  ? "mcp-live"
                  : "mcp-sandbox"
              }
            >
              {mode === "live" && authStatus.connected
                ? "Live Swiggy MCP"
                : "Schema-Authentic Sandbox"}
            </Badge>
          </div>

          {/* Two MCP Server Cards */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-[#FF5200]/25 bg-[#FFF5EF] p-4">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#FF5200]">
                  <SwiggyPinMark size={16} />
                  Swiggy Food MCP
                </span>
                <Badge variant="orange" className="text-[10px]">
                  12 Tools
                </Badge>
              </div>
              <p className="mt-1.5 font-mono text-xs font-semibold text-[#0F1117]">
                {authStatus.foodEndpoint}
              </p>
              <p className="mt-1 text-[11px] text-[#4B5563]">
                Addresses, restaurant search, menus, stateful cart, student
                coupons, UPI checkout &amp; order tracking.
              </p>
            </div>

            <div className="rounded-2xl border border-[#5B3DF5]/25 bg-[#F3F0FF] p-4">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#5B3DF5]">
                  <SwiggyPinMark size={16} tone="violet" />
                  Swiggy Dineout MCP
                </span>
                <Badge variant="dineout" className="text-[10px]">
                  5 Tools
                </Badge>
              </div>
              <p className="mt-1.5 font-mono text-xs font-semibold text-[#0F1117]">
                {authStatus.dineoutEndpoint}
              </p>
              <p className="mt-1 text-[11px] text-[#4B5563]">
                Group venue search, seating capacity, evening table slots,
                bookings &amp; status tracking.
              </p>
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            {authStatus.connected ? (
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => void disconnectSession()}
              >
                <LogOut className="h-3.5 w-3.5" />
                Disconnect Swiggy Session
              </Button>
            ) : (
              <a
                href="/api/mcp/auth/start?server=food&format=redirect"
                className="inline-flex h-9 items-center gap-2 rounded-xl bg-[#0F1117] px-4 text-xs font-semibold text-white transition hover:bg-[#1E2230]"
              >
                <Link2 className="h-3.5 w-3.5 text-[#FF7A1A]" />
                Connect Swiggy Account (OAuth 2.1)
              </a>
            )}

            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={toggleMode}
            >
              <RefreshCw className="h-3.5 w-3.5 text-[#FF5200]" />
              Toggle Mode ({mode === "sandbox" ? "Sandbox" : "Live"})
            </Button>

            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={() => setDrawerOpen(true)}
            >
              <Terminal className="h-3.5 w-3.5" />
              Open Trace Inspector ({traces.length})
            </Button>
          </div>
        </Card>

        {/* Right: Judge Note & Telemetry Summary */}
        <Card className="p-5 sm:p-6 lg:col-span-5 flex flex-col justify-between space-y-4 bg-white">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-[#1BA672]" />
              <h3 className="font-display text-base font-bold text-[#1B1E24]">
                Why Sandbox + Live Failover?
              </h3>
            </div>
            <p className="text-xs leading-relaxed text-[#535665]">
              Swiggy&apos;s production MCP endpoints require authenticated user
              OAuth 2.1 sessions. Our{" "}
              <strong className="text-[#1B1E24]">
                Schema-Authentic Sandbox Engine
              </strong>{" "}
              mirrors all 17 official Food &amp; Dineout tool contracts with
              stateful carts, coupons, and bookings so judges can test the full
              protocol end-to-end with zero credential friction.
            </p>
            <ul className="space-y-1.5 text-xs text-[#1B1E24]">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#1BA672]" />
                <span>AES-256-GCM encrypted HttpOnly cookie storage</span>
              </li>
              <li className="flex items-center gap-2">
                <KeyRound className="h-3.5 w-3.5 shrink-0 text-[#FC8019]" />
                <span>RFC 7636 S256 PKCE + HMAC-SHA256 CSRF state</span>
              </li>
              <li className="flex items-center gap-2">
                <Server className="h-3.5 w-3.5 shrink-0 text-[#6C47FF]" />
                <span>Automatic Live → Sandbox failover if token expires</span>
              </li>
            </ul>
          </div>

          <div className="grid grid-cols-3 gap-2 rounded-2xl border border-[#ECE7E2] bg-[#FFF7F2] p-3 text-center">
            <div>
              <p className="text-[10px] font-bold uppercase text-[#535665]">
                Traces
              </p>
              <p className="font-display text-lg font-extrabold text-[#1B1E24]">
                {traces.length}
              </p>
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase text-[#535665]">
                Avg Latency
              </p>
              <p className="font-display text-lg font-extrabold text-[#1BA672]">
                {avgLatencyMs}ms
              </p>
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase text-[#535665]">
                Auth
              </p>
              <p className="font-display text-sm font-extrabold text-[#1B1E24] mt-0.5">
                {authStatus.connected ? "Active" : "Sandbox"}
              </p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
