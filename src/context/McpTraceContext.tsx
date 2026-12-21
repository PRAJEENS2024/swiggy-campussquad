"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useAuth } from "@/context/AuthContext";
import type {
  McpAuthStatus,
  McpExecutionMode,
  McpInvocationResult,
  McpServerKey,
  McpTraceEntry,
} from "@/types/mcp";

interface McpTraceContextValue {
  traces: McpTraceEntry[];
  unreadCount: number;
  isDrawerOpen: boolean;
  isInvoking: boolean;
  mode: McpExecutionMode;
  authStatus: McpAuthStatus;
  avgLatencyMs: number;
  setDrawerOpen: (open: boolean) => void;
  setMode: (mode: McpExecutionMode) => void;
  toggleMode: () => void;
  invokeTool: (
    server: McpServerKey,
    tool: string,
    args?: Record<string, unknown>,
    modeOverride?: McpExecutionMode
  ) => Promise<McpInvocationResult>;
  refreshAuthStatus: () => Promise<void>;
  disconnectSession: () => Promise<void>;
  clearTraces: () => void;
}

const DEFAULT_AUTH_STATUS: McpAuthStatus = {
  connected: false,
  hasLiveToken: false,
  connectedServers: [],
  authMethod: "none",
  foodEndpoint: "https://mcp.swiggy.com/food",
  dineoutEndpoint: "https://mcp.swiggy.com/dineout",
  defaultMode: "sandbox",
};

const INITIAL_SEED_TRACES: McpTraceEntry[] = [
  {
    id: "seed_tr_01",
    traceId: "tr_seed_food_01",
    server: "food",
    tool: "get_addresses",
    requestedMode: "sandbox",
    executedMode: "sandbox",
    status: "success",
    endpointUrl: "https://mcp.swiggy.com/food",
    latencyMs: 38,
    startedAtIso: "2026-12-16T14:40:02.000Z",
    summary:
      "Resolved 2 verified hostel drop points (Boys & Girls Hostel, Blocks A–F) for Sri Eshwar College of Engineering.",
    jsonRpcRequest: {
      jsonrpc: "2.0",
      id: "tr_seed_food_01",
      method: "tools/call",
      params: { name: "get_addresses", arguments: { campusId: "sece-coimbatore" } },
    },
    jsonRpcResponse: {
      jsonrpc: "2.0",
      id: "tr_seed_food_01",
      result: {
        isError: false,
        structuredContent: {
          defaultAddressId: "sece-boys-hostel",
          verifiedCount: 2,
        },
      },
    },
  },
  {
    id: "seed_tr_02",
    traceId: "tr_seed_dineout_02",
    server: "dineout",
    tool: "get_available_slots",
    requestedMode: "sandbox",
    executedMode: "sandbox",
    status: "success",
    endpointUrl: "https://mcp.swiggy.com/dineout",
    latencyMs: 44,
    startedAtIso: "2026-12-16T14:41:10.000Z",
    summary:
      "Found 5 Dineout evening slots at The Campus Courtyard Bistro for 8 guests.",
    jsonRpcRequest: {
      jsonrpc: "2.0",
      id: "tr_seed_dineout_02",
      method: "tools/call",
      params: {
        name: "get_available_slots",
        arguments: { restaurantId: "rest-social-table", partySize: 8 },
      },
    },
    jsonRpcResponse: {
      jsonrpc: "2.0",
      id: "tr_seed_dineout_02",
      result: {
        isError: false,
        structuredContent: {
          slotsCount: 5,
          topDiscountPercent: 35,
        },
      },
    },
  },
];

const McpTraceContext = createContext<McpTraceContextValue | undefined>(
  undefined
);

export function McpTraceProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const { isAuthenticated } = useAuth();
  const [traces, setTraces] = useState<McpTraceEntry[]>(INITIAL_SEED_TRACES);
  const [unreadCount, setUnreadCount] = useState<number>(0);
  const [isDrawerOpen, setIsDrawerOpenState] = useState<boolean>(false);
  const [isInvoking, setIsInvoking] = useState<boolean>(false);
  const [mode, setMode] = useState<McpExecutionMode>("sandbox");
  const [authStatus, setAuthStatus] =
    useState<McpAuthStatus>(DEFAULT_AUTH_STATUS);

  const refreshAuthStatus = useCallback(async () => {
    if (!isAuthenticated) return;
    try {
      const res = await fetch("/api/mcp/status", { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as McpAuthStatus;
      setAuthStatus(data);
    } catch {
      // Keep last known status if offline
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (!isAuthenticated) {
      setAuthStatus(DEFAULT_AUTH_STATUS);
      setIsDrawerOpenState(false);
      return;
    }
    void refreshAuthStatus();
  }, [isAuthenticated, refreshAuthStatus]);

  const setDrawerOpen = useCallback((open: boolean) => {
    setIsDrawerOpenState(open);
    if (open) {
      setUnreadCount(0);
    }
  }, []);

  const toggleMode = useCallback(() => {
    setMode((prev) => (prev === "sandbox" ? "live" : "sandbox"));
  }, []);

  const invokeTool = useCallback(
    async (
      server: McpServerKey,
      tool: string,
      args: Record<string, unknown> = {},
      modeOverride?: McpExecutionMode
    ): Promise<McpInvocationResult> => {
      const targetMode = modeOverride ?? mode;
      setIsInvoking(true);
      try {
        const res = await fetch("/api/mcp/invoke", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            server,
            tool,
            arguments: args,
            mode: targetMode,
          }),
        });

        const result = (await res.json()) as McpInvocationResult;

        const entry: McpTraceEntry = {
          id: `${result.traceId}_${Date.now()}`,
          traceId: result.traceId ?? `tr_${Date.now()}`,
          server: result.server ?? server,
          tool: result.tool ?? tool,
          requestedMode: result.requestedMode ?? targetMode,
          executedMode: result.executedMode ?? "sandbox",
          status: !result.ok
            ? "error"
            : result.fallbackReason
            ? "fallback_sandbox"
            : "success",
          fallbackReason: result.fallbackReason,
          endpointUrl:
            result.endpointUrl ??
            (server === "food"
              ? authStatus.foodEndpoint
              : authStatus.dineoutEndpoint),
          latencyMs: result.latencyMs ?? 0,
          startedAtIso: result.timestampIso ?? new Date().toISOString(),
          summary: result.summary ?? `Executed ${tool}`,
          jsonRpcRequest: result.jsonRpcRequest,
          jsonRpcResponse: result.jsonRpcResponse,
          error: result.error,
        };

        setTraces((prev) => [entry, ...prev].slice(0, 50));
        setUnreadCount((prev) => (isDrawerOpen ? 0 : prev + 1));

        return result;
      } finally {
        setIsInvoking(false);
      }
    },
    [authStatus.dineoutEndpoint, authStatus.foodEndpoint, isDrawerOpen, mode]
  );

  const disconnectSession = useCallback(async () => {
    await fetch("/api/mcp/auth/logout", { method: "POST" });
    setMode("sandbox");
    await refreshAuthStatus();
  }, [refreshAuthStatus]);

  const clearTraces = useCallback(() => {
    setTraces([]);
    setUnreadCount(0);
  }, []);

  const avgLatencyMs = useMemo(() => {
    if (traces.length === 0) return 0;
    const sum = traces.reduce((acc, item) => acc + item.latencyMs, 0);
    return Math.round(sum / traces.length);
  }, [traces]);

  const value: McpTraceContextValue = {
    traces,
    unreadCount,
    isDrawerOpen,
    isInvoking,
    mode,
    authStatus,
    avgLatencyMs,
    setDrawerOpen,
    setMode,
    toggleMode,
    invokeTool,
    refreshAuthStatus,
    disconnectSession,
    clearTraces,
  };

  return (
    <McpTraceContext.Provider value={value}>
      {children}
    </McpTraceContext.Provider>
  );
}

export function useSwiggyMcp(): McpTraceContextValue {
  const ctx = useContext(McpTraceContext);
  if (!ctx) {
    throw new Error("useSwiggyMcp must be used within a McpTraceProvider");
  }
  return ctx;
}
