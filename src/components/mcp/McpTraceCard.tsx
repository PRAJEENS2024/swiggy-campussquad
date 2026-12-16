"use client";

import React, { useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  XCircle,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { McpTraceEntry } from "@/types/mcp";
import { Badge } from "@/components/ui/Badge";
import { McpJsonViewer } from "./McpJsonViewer";

interface McpTraceCardProps {
  trace: McpTraceEntry;
  defaultExpanded?: boolean;
}

export function McpTraceCard({
  trace,
  defaultExpanded = false,
}: McpTraceCardProps) {
  const [expanded, setExpanded] = useState(defaultExpanded);
  const [activeTab, setActiveTab] = useState<"request" | "response">("response");

  const formattedTime = React.useMemo(() => {
    try {
      return new Date(trace.startedAtIso).toLocaleTimeString("en-IN", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      });
    } catch {
      return trace.startedAtIso;
    }
  }, [trace.startedAtIso]);

  return (
    <div className="rounded-2xl border border-[#ECE7E2] bg-white p-3.5 shadow-xs transition hover:border-[#FC8019]/40">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-start gap-2 min-w-0">
          {trace.status === "error" ? (
            <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
          ) : trace.status === "fallback_sandbox" ? (
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
          ) : (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#1BA672]" />
          )}

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <Badge
                variant={trace.server === "dineout" ? "dineout" : "orange"}
                className="px-2 py-0 text-[10px]"
              >
                {trace.server === "dineout" ? "Dineout" : "Food"}
              </Badge>
              <code className="truncate font-mono text-xs font-bold text-[#1B1E24]">
                {trace.tool}
              </code>
              <Badge
                variant={
                  trace.executedMode === "live" ? "mcp-live" : "mcp-sandbox"
                }
                className="px-2 py-0 text-[10px]"
              >
                {trace.executedMode === "live" ? "LIVE" : "SANDBOX"}
              </Badge>
            </div>
            <p className="mt-1 text-xs text-[#535665]">{trace.summary}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          aria-expanded={expanded}
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#FFF7F2] text-[#535665] transition hover:bg-[#FFF1E6] hover:text-[#FC8019] cursor-pointer"
        >
          {expanded ? (
            <ChevronUp className="h-4 w-4" />
          ) : (
            <ChevronDown className="h-4 w-4" />
          )}
        </button>
      </div>

      <div className="mt-2.5 flex items-center justify-between gap-2 text-[11px] text-[#535665]">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1 rounded-full bg-[#FFF7F2] px-2 py-0.5 font-mono font-semibold text-[#1B1E24]">
            <Clock className="h-3 w-3 text-[#FC8019]" />
            {trace.latencyMs}ms
          </span>
          <span className="font-mono text-[10px] text-[#535665]">
            {trace.traceId}
          </span>
        </div>
        <span>{formattedTime}</span>
      </div>

      {trace.fallbackReason && (
        <div className="mt-2 rounded-xl border border-amber-200 bg-amber-50 px-2.5 py-1.5 text-[11px] font-medium text-amber-800">
          {trace.fallbackReason}
        </div>
      )}

      {expanded && (
        <div className="mt-3 space-y-2 border-t border-[#ECE7E2] pt-3">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setActiveTab("request")}
              className={cn(
                "rounded-lg px-2.5 py-1 text-[11px] font-semibold transition cursor-pointer",
                activeTab === "request"
                  ? "bg-[#1B1E24] text-white"
                  : "bg-[#FFF7F2] text-[#535665] hover:text-[#1B1E24]"
              )}
            >
              JSON-RPC Request
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("response")}
              className={cn(
                "rounded-lg px-2.5 py-1 text-[11px] font-semibold transition cursor-pointer",
                activeTab === "response"
                  ? "bg-[#1B1E24] text-white"
                  : "bg-[#FFF7F2] text-[#535665] hover:text-[#1B1E24]"
              )}
            >
              JSON-RPC Response
            </button>
          </div>

          {activeTab === "request" ? (
            <McpJsonViewer
              label={`POST ${trace.endpointUrl}`}
              data={trace.jsonRpcRequest}
            />
          ) : (
            <McpJsonViewer
              label={`Response (${trace.latencyMs}ms)`}
              data={trace.jsonRpcResponse}
            />
          )}
        </div>
      )}
    </div>
  );
}
