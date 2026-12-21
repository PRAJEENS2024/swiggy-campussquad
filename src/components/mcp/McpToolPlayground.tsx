"use client";

import React, { useMemo, useState } from "react";
import {
  CheckCircle2,
  Clock,
  Play,
  Sparkles,
  Terminal,
  Wand2,
} from "lucide-react";
import { ALL_SWIGGY_MCP_TOOLS } from "@/lib/mcp/registry";
import { useSwiggyMcp } from "@/context/McpTraceContext";
import { cn } from "@/lib/utils";
import type {
  McpInvocationResult,
  McpServerKey,
  McpToolDefinition,
} from "@/types/mcp";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { McpJsonViewer } from "./McpJsonViewer";

interface FeaturedQuickAction {
  label: string;
  server: McpServerKey;
  tool: string;
  args: Record<string, unknown>;
}

const FEATURED_PRESETS: FeaturedQuickAction[] = [
  {
    label: "SECE Hostel Addresses",
    server: "food",
    tool: "get_addresses",
    args: { campusId: "sece-coimbatore" },
  },
  {
    label: "Late-Night Biryani Search",
    server: "food",
    tool: "search_restaurants",
    args: { query: "biryani", campusId: "sece-coimbatore", openOnly: true },
  },
  {
    label: "Fetch High-AOV Pool Coupons",
    server: "food",
    tool: "fetch_food_coupons",
    args: {
      restaurantId: "rest-behrouz-royal",
      cartTotalINR: 1076,
      studentVerified: true,
    },
  },
  {
    label: "Squad Dineout Slots for 8",
    server: "dineout",
    tool: "get_available_slots",
    args: {
      restaurantId: "rest-social-table",
      partySize: 8,
      date: "2026-12-16",
    },
  },
];

export function McpToolPlayground() {
  const { invokeTool, isInvoking, mode, setDrawerOpen } = useSwiggyMcp();

  const [serverFilter, setServerFilter] = useState<"all" | McpServerKey>("all");
  const [selectedTool, setSelectedTool] = useState<McpToolDefinition>(
    ALL_SWIGGY_MCP_TOOLS[0]
  );
  const [argsText, setArgsText] = useState<string>(
    JSON.stringify(
      ALL_SWIGGY_MCP_TOOLS[0].samplePresets[0]?.arguments ?? {},
      null,
      2
    )
  );
  const [jsonError, setJsonError] = useState<string | null>(null);
  const [lastResult, setLastResult] = useState<McpInvocationResult | null>(
    null
  );

  const visibleTools = useMemo(() => {
    if (serverFilter === "all") return ALL_SWIGGY_MCP_TOOLS;
    return ALL_SWIGGY_MCP_TOOLS.filter((t) => t.server === serverFilter);
  }, [serverFilter]);

  const handleSelectTool = (tool: McpToolDefinition) => {
    setSelectedTool(tool);
    const defaultArgs = tool.samplePresets[0]?.arguments ?? {};
    setArgsText(JSON.stringify(defaultArgs, null, 2));
    setJsonError(null);
  };

  const handleRunTool = async (
    server: McpServerKey,
    toolName: string,
    args: Record<string, unknown>
  ) => {
    setJsonError(null);
    const result = await invokeTool(server, toolName, args, mode);
    setLastResult(result);
  };

  const handleRunCurrent = async () => {
    let parsedArgs: Record<string, unknown>;
    try {
      const raw = JSON.parse(argsText || "{}") as unknown;
      if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
        setJsonError("Arguments must be a JSON object.");
        return;
      }
      parsedArgs = raw as Record<string, unknown>;
    } catch {
      setJsonError("Invalid JSON syntax in tool arguments.");
      return;
    }

    await handleRunTool(selectedTool.server, selectedTool.name, parsedArgs);
  };

  const handleFeaturedPreset = async (preset: FeaturedQuickAction) => {
    const matched = ALL_SWIGGY_MCP_TOOLS.find(
      (t) => t.server === preset.server && t.name === preset.tool
    );
    if (matched) {
      setSelectedTool(matched);
    }
    setArgsText(JSON.stringify(preset.args, null, 2));
    await handleRunTool(preset.server, preset.tool, preset.args);
  };

  return (
    <div className="space-y-5">
      {/* 1-Click Campus Judge Presets */}
      <Card warm className="p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-[#FC8019]" />
            <h2 className="font-display text-sm font-extrabold text-[#1B1E24]">
              1-Click Campus Scenario Presets
            </h2>
          </div>
          <span className="text-[11px] text-[#535665]">
            Every run syncs live into the MCP Trace Inspector
          </span>
        </div>

        <div className="flex flex-wrap gap-2">
          {FEATURED_PRESETS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              disabled={isInvoking}
              onClick={() => void handleFeaturedPreset(preset)}
              className={cn(
                "inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition cursor-pointer disabled:opacity-50",
                preset.server === "dineout"
                  ? "border-[#6C47FF]/30 bg-[#F1EDFF]/70 text-[#4F2FE0] hover:bg-[#F1EDFF]"
                  : "border-[#FC8019]/30 bg-[#FFF1E6]/75 text-[#B95000] hover:bg-[#FFF1E6]"
              )}
            >
              <Play className="h-3 w-3 fill-current" />
              <span>{preset.label}</span>
            </button>
          ))}
        </div>
      </Card>

      {/* Main Split: Tool Catalog (Left) + Runner & Output (Right) */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Tool Catalog */}
        <Card className="p-4 lg:col-span-5 flex flex-col max-h-[680px]">
          <div className="flex items-center justify-between gap-2 border-b border-[#ECE7E2] pb-3">
            <h3 className="font-display text-sm font-extrabold text-[#1B1E24]">
              Registered Tools ({visibleTools.length})
            </h3>
            <div className="flex items-center gap-1 rounded-xl border border-[#ECE7E2] bg-[#FFF7F2] p-0.5">
              {(["all", "food", "dineout"] as const).map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setServerFilter(key)}
                  className={cn(
                    "rounded-lg px-2 py-1 text-[11px] font-semibold capitalize transition cursor-pointer",
                    serverFilter === key
                      ? key === "dineout"
                        ? "bg-[#6C47FF] text-white"
                        : "bg-[#FC8019] text-white"
                      : "text-[#535665] hover:text-[#1B1E24]"
                  )}
                >
                  {key}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-3 flex-1 space-y-2 overflow-y-auto pr-1">
            {visibleTools.map((tool) => {
              const isSelected =
                selectedTool.server === tool.server &&
                selectedTool.name === tool.name;
              return (
                <button
                  key={`${tool.server}-${tool.name}`}
                  type="button"
                  onClick={() => handleSelectTool(tool)}
                  className={cn(
                    "w-full rounded-xl border p-3 text-left transition cursor-pointer",
                    isSelected
                      ? tool.server === "dineout"
                        ? "border-[#6C47FF] bg-[#F1EDFF]/60"
                        : "border-[#FC8019] bg-[#FFF7F2]"
                      : "border-[#ECE7E2] bg-white hover:border-[#FC8019]/40"
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <code className="font-mono text-xs font-bold text-[#1B1E24]">
                      {tool.name}
                    </code>
                    <div className="flex items-center gap-1">
                      <Badge
                        variant={tool.server === "dineout" ? "dineout" : "orange"}
                        className="px-1.5 py-0 text-[10px]"
                      >
                        {tool.server}
                      </Badge>
                      <Badge variant="neutral" className="px-1.5 py-0 text-[10px]">
                        {tool.stage}
                      </Badge>
                    </div>
                  </div>
                  <p className="mt-1 text-[11px] text-[#535665] line-clamp-2">
                    {tool.description}
                  </p>
                </button>
              );
            })}
          </div>
        </Card>

        {/* Live Runner */}
        <Card className="p-5 lg:col-span-7 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#ECE7E2] pb-3">
            <div>
              <div className="flex items-center gap-2">
                <Badge
                  variant={
                    selectedTool.server === "dineout" ? "dineout" : "orange"
                  }
                >
                  {selectedTool.server === "dineout"
                    ? "Swiggy Dineout MCP"
                    : "Swiggy Food MCP"}
                </Badge>
                <code className="font-mono text-sm font-extrabold text-[#1B1E24]">
                  {selectedTool.name}
                </code>
              </div>
              <p className="mt-1 text-xs text-[#535665]">
                {selectedTool.description}
              </p>
            </div>
            <Button
              type="button"
              size="md"
              variant={
                selectedTool.server === "dineout" ? "dineout" : "primary"
              }
              isLoading={isInvoking}
              onClick={() => void handleRunCurrent()}
            >
              <Play className="h-4 w-4" />
              Invoke Tool
            </Button>
          </div>

          {/* Schema Hint */}
          <div className="rounded-xl border border-[#ECE7E2] bg-[#FFF7F2] p-3 space-y-1.5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#535665]">
              Input Schema Parameters
            </p>
            <div className="space-y-1">
              {Object.entries(selectedTool.inputSchemaSummary).map(
                ([field, desc]) => (
                  <p key={field} className="text-[11px] text-[#1B1E24]">
                    <code className="font-mono font-bold text-[#FC8019]">
                      {field}
                    </code>
                    : <span className="text-[#535665]">{desc}</span>
                  </p>
                )
              )}
            </div>
          </div>

          {/* Tool Presets & JSON Editor */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="text-xs font-bold text-[#1B1E24]">
                JSON-RPC Arguments
              </label>
              <div className="flex flex-wrap gap-1.5">
                {selectedTool.samplePresets.map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => {
                      setArgsText(JSON.stringify(preset.arguments, null, 2));
                      setJsonError(null);
                    }}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#ECE7E2] bg-white px-2 py-1 text-[11px] font-semibold text-[#535665] hover:border-[#FC8019]/50 hover:text-[#1B1E24] cursor-pointer"
                  >
                    <Wand2 className="h-3 w-3 text-[#FC8019]" />
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            <textarea
              value={argsText}
              onChange={(e) => setArgsText(e.target.value)}
              rows={6}
              spellCheck={false}
              className="w-full rounded-2xl border border-[#2C313C] bg-[#1B1E24] p-3 font-mono text-xs text-[#FFF7F2] focus:border-[#FC8019] focus:outline-none"
            />
            {jsonError && (
              <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">
                {jsonError}
              </p>
            )}
          </div>

          {/* Live Response Output */}
          {lastResult ? (
            <div className="space-y-3 border-t border-[#ECE7E2] pt-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <CheckCircle2
                    className={cn(
                      "h-4 w-4",
                      lastResult.ok ? "text-[#1BA672]" : "text-red-600"
                    )}
                  />
                  <span className="text-xs font-bold text-[#1B1E24]">
                    {lastResult.summary}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Badge
                    variant={
                      lastResult.executedMode === "live"
                        ? "mcp-live"
                        : "mcp-sandbox"
                    }
                  >
                    {lastResult.executedMode.toUpperCase()}
                  </Badge>
                  <span className="inline-flex items-center gap-1 text-xs font-mono font-semibold text-[#535665]">
                    <Clock className="h-3.5 w-3.5 text-[#FC8019]" />
                    {lastResult.latencyMs}ms
                  </span>
                  <button
                    type="button"
                    onClick={() => setDrawerOpen(true)}
                    className="text-xs font-semibold text-[#FC8019] underline cursor-pointer"
                  >
                    Inspect in Drawer
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 xl:grid-cols-2">
                <McpJsonViewer
                  label="JSON-RPC Request"
                  data={lastResult.jsonRpcRequest}
                  maxHeightClass="max-h-72"
                />
                <McpJsonViewer
                  label="JSON-RPC Response"
                  data={lastResult.jsonRpcResponse}
                  maxHeightClass="max-h-72"
                />
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-[#ECE7E2] bg-[#FFF7F2]/60 p-6 text-center">
              <Terminal className="mx-auto h-6 w-6 text-[#535665]/70" />
              <p className="mt-2 text-xs font-semibold text-[#1B1E24]">
                Ready to execute Swiggy MCP tool calls
              </p>
              <p className="mt-1 text-[11px] text-[#535665]">
                Click a 1-click preset above or hit &ldquo;Invoke Tool&rdquo;
                to inspect live JSON-RPC payloads.
              </p>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
