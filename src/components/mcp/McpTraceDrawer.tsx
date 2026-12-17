"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Activity,
  ExternalLink,
  Link2,
  LogOut,
  Play,
  RefreshCw,
  Terminal,
  Trash2,
} from "lucide-react";
import { useCampus } from "@/context/CampusContext";
import { useSwiggyMcp } from "@/context/McpTraceContext";
import { cn } from "@/lib/utils";
import type { McpServerKey } from "@/types/mcp";
import { SwiggyPinMark } from "@/components/brand/SwiggyLogo";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { SlideOver } from "@/components/ui/Drawer";
import { McpTraceCard } from "./McpTraceCard";

type ServerFilter = "all" | McpServerKey;

export function McpTraceDrawer() {
  const { selectedCampus } = useCampus();
  const {
    traces,
    isDrawerOpen,
    setDrawerOpen,
    isInvoking,
    mode,
    toggleMode,
    authStatus,
    avgLatencyMs,
    invokeTool,
    disconnectSession,
    clearTraces,
  } = useSwiggyMcp();

  const [serverFilter, setServerFilter] = useState<ServerFilter>("all");

  const filteredTraces = useMemo(() => {
    if (serverFilter === "all") return traces;
    return traces.filter((t) => t.server === serverFilter);
  }, [traces, serverFilter]);

  const handleSamplePing = async () => {
    if (serverFilter === "dineout") {
      await invokeTool("dineout", "search_restaurants_dineout", {
        campusId: selectedCampus.id,
        partySize: 6,
        vegPreference: "mixed",
      });
      return;
    }

    await invokeTool("food", "get_addresses", {
      campusId: selectedCampus.id,
    });
  };

  return (
    <SlideOver
      isOpen={isDrawerOpen}
      onClose={() => setDrawerOpen(false)}
      title="Swiggy MCP Protocol Inspector"
      subtitle="Streamable HTTP • JSON-RPC 2.0 • OAuth 2.1 PKCE"
    >
      <div className="space-y-4">
        {/* Live Obsidian Metrics Header */}
        <div className="surface-obsidian grid grid-cols-3 gap-2 rounded-2xl border border-white/10 p-3.5 text-white shadow-md">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-white/60">
              Calls
            </p>
            <p className="mt-0.5 font-display text-lg font-extrabold text-white">
              {traces.length}
            </p>
          </div>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-white/60">
              Avg Latency
            </p>
            <p className="mt-0.5 font-display text-lg font-extrabold text-[#34D399]">
              {avgLatencyMs}ms
            </p>
          </div>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-white/60">
              Mode
            </p>
            <div className="mt-1">
              <Badge
                variant={mode === "live" ? "mcp-live" : "mcp-sandbox"}
                className="text-[10px]"
              >
                {mode === "live" ? "LIVE" : "SANDBOX"}
              </Badge>
            </div>
          </div>
        </div>

        {/* Mode Toggle & OAuth Connection Actions */}
        <div className="rounded-2xl border border-[#E5E7EB] bg-white p-3.5 space-y-3 shadow-xs">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <SwiggyPinMark size={20} />
              <span className="text-xs font-bold text-[#0F1117]">
                {authStatus.connected
                  ? "Swiggy OAuth 2.1 Connected"
                  : "Schema-Authentic Sandbox Active"}
              </span>
            </div>
            <button
              type="button"
              onClick={toggleMode}
              className="inline-flex items-center gap-1 rounded-lg border border-[#E5E7EB] bg-[#F7F6F2] px-2.5 py-1 text-[11px] font-semibold text-[#0F1117] hover:border-[#FF5200]/50 cursor-pointer"
            >
              <RefreshCw className="h-3 w-3 text-[#FF5200]" />
              {mode === "sandbox" ? "Switch to Live" : "Use Sandbox"}
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {authStatus.connected ? (
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => void disconnectSession()}
              >
                <LogOut className="h-3.5 w-3.5" />
                Disconnect
              </Button>
            ) : (
              <a
                href="/api/mcp/auth/start?server=food&format=redirect"
                className="inline-flex h-8 items-center gap-1.5 rounded-xl bg-[#0F1117] px-3 text-xs font-semibold text-white transition hover:bg-[#1E2230]"
              >
                <Link2 className="h-3.5 w-3.5 text-[#FF7A1A]" />
                Connect Swiggy Account
              </a>
            )}

            <Button
              type="button"
              size="sm"
              variant="primary"
              isLoading={isInvoking}
              onClick={() => void handleSamplePing()}
            >
              <Play className="h-3.5 w-3.5" />
              Run Sample Ping
            </Button>
          </div>
        </div>

        {/* Server Filter & Playground Link */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1 rounded-xl border border-[#E5E7EB] bg-white p-1">
            {(["all", "food", "dineout"] as const).map((filterKey) => (
              <button
                key={filterKey}
                type="button"
                aria-pressed={serverFilter === filterKey}
                onClick={() => setServerFilter(filterKey)}
                className={cn(
                  "rounded-lg px-2.5 py-1 text-xs font-semibold capitalize transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5200] cursor-pointer",
                  serverFilter === filterKey
                    ? filterKey === "dineout"
                      ? "bg-[#5B3DF5] text-white"
                      : "bg-[#FF5200] text-white"
                    : "text-[#4B5563] hover:text-[#0F1117]"
                )}
              >
                {filterKey}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5">
            <Link
              href="/mcp"
              onClick={() => setDrawerOpen(false)}
              className="inline-flex items-center gap-1 rounded-lg border border-[#E5E7EB] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#0F1117] hover:border-[#FF5200]/50"
            >
              <span>Playground</span>
              <ExternalLink className="h-3 w-3 text-[#FF5200]" />
            </Link>
            {traces.length > 0 && (
              <button
                type="button"
                onClick={clearTraces}
                aria-label="Clear traces"
                className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#ECE7E2] bg-white text-[#535665] hover:text-red-600 cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Trace Timeline */}
        <div className="space-y-2.5">
          {filteredTraces.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#ECE7E2] bg-white p-6 text-center">
              <Terminal className="mx-auto h-6 w-6 text-[#535665]/60" />
              <p className="mt-2 text-xs font-semibold text-[#1B1E24]">
                No {serverFilter === "all" ? "" : `${serverFilter} `}traces yet
              </p>
              <p className="mt-1 text-[11px] text-[#535665]">
                Click &ldquo;Run Sample Ping&rdquo; above or open the{" "}
                <Link
                  href="/mcp"
                  onClick={() => setDrawerOpen(false)}
                  className="font-semibold text-[#FC8019] underline"
                >
                  MCP Playground
                </Link>{" "}
                to execute live JSON-RPC calls.
              </p>
            </div>
          ) : (
            filteredTraces.map((trace, index) => (
              <McpTraceCard
                key={trace.id}
                trace={trace}
                defaultExpanded={index === 0}
              />
            ))
          )}
        </div>
      </div>
    </SlideOver>
  );
}
