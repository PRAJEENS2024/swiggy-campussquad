"use client";

import React from "react";
import {
  CheckCircle2,
  Clock,
  RefreshCw,
  Server,
  Terminal,
  Trash2,
} from "lucide-react";
import { useCampus } from "@/context/CampusContext";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { SlideOver } from "@/components/ui/Drawer";

export function McpTraceDrawer() {
  const {
    isMcpDrawerOpen,
    setMcpDrawerOpen,
    mcpMode,
    toggleMcpMode,
    mcpTraces,
    clearMcpTraces,
  } = useCampus();

  return (
    <SlideOver
      isOpen={isMcpDrawerOpen}
      onClose={() => setMcpDrawerOpen(false)}
      title="Swiggy MCP Telemetry"
      subtitle="Real-time JSON-RPC tool trace for Food & Dineout MCP servers"
    >
      <div className="space-y-4">
        {/* Mode Switcher Card */}
        <div className="rounded-2xl border border-[#ECE7E2] bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Server className="h-4 w-4 text-[#FC8019]" />
              <span className="font-display text-sm font-bold text-[#1B1E24]">
                Execution Mode
              </span>
            </div>
            <Badge variant={mcpMode === "live" ? "mcp-live" : "mcp-sandbox"}>
              {mcpMode === "live" ? "Live MCP" : "Sandbox Demo"}
            </Badge>
          </div>
          <p className="mt-1.5 text-xs text-[#535665]">
            {mcpMode === "sandbox"
              ? "Deterministic local sandbox mirroring Swiggy Food & Dineout MCP schemas."
              : "Connected to live Swiggy MCP endpoints with automatic sandbox fallback."}
          </p>
          <div className="mt-3 flex items-center justify-between gap-2">
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={toggleMcpMode}
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Switch to {mcpMode === "sandbox" ? "Live MCP" : "Sandbox"}
            </Button>
            {mcpTraces.length > 0 && (
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={clearMcpTraces}
              >
                <Trash2 className="h-3.5 w-3.5" />
                Clear
              </Button>
            )}
          </div>
        </div>

        {/* Endpoint Health Summary */}
        <div className="grid grid-cols-2 gap-2.5">
          <div className="rounded-xl border border-[#ECE7E2] bg-[#FFF7F2] p-3">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#FC8019]">
              Food MCP
            </p>
            <p className="mt-0.5 truncate font-mono text-[11px] text-[#1B1E24]">
              mcp.swiggy.com/food
            </p>
          </div>
          <div className="rounded-xl border border-[#ECE7E2] bg-[#F1EDFF]/60 p-3">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#6C47FF]">
              Dineout MCP
            </p>
            <p className="mt-0.5 truncate font-mono text-[11px] text-[#1B1E24]">
              mcp.swiggy.com/dineout
            </p>
          </div>
        </div>

        {/* Trace Timeline */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#535665]">
              Tool Call Trace ({mcpTraces.length})
            </h3>
            <span className="text-[11px] text-[#535665]">
              Step 2 wires live RPC calls
            </span>
          </div>

          {mcpTraces.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#ECE7E2] bg-white p-6 text-center">
              <Terminal className="mx-auto h-6 w-6 text-[#535665]/60" />
              <p className="mt-2 text-xs font-semibold text-[#1B1E24]">
                No MCP traces recorded yet
              </p>
              <p className="mt-1 text-[11px] text-[#535665]">
                Interact with Hostel Pool-Drop or Squad Dineout to inspect live
                tool calls here.
              </p>
            </div>
          ) : (
            mcpTraces.map((trace) => (
              <div
                key={trace.id}
                className="rounded-2xl border border-[#ECE7E2] bg-white p-3.5 shadow-xs space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#1BA672]" />
                    <code className="truncate font-mono text-xs font-bold text-[#1B1E24]">
                      {trace.toolName}
                    </code>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <Badge
                      variant={
                        trace.server === "dineout" ? "dineout" : "orange"
                      }
                      className="text-[10px]"
                    >
                      {trace.server}
                    </Badge>
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#535665]">
                      <Clock className="h-3 w-3" />
                      {trace.latencyMs}ms
                    </span>
                  </div>
                </div>
                <p className="text-xs text-[#535665]">{trace.responseSummary}</p>
                <pre className="overflow-x-auto rounded-xl bg-[#1B1E24] p-2.5 font-mono text-[11px] text-[#FFF7F2]">
                  {JSON.stringify(trace.requestPayload, null, 2)}
                </pre>
              </div>
            ))
          )}
        </div>
      </div>
    </SlideOver>
  );
}
