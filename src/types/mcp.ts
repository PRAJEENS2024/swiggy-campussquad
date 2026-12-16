import type { McpExecutionMode as CampusMcpMode } from "./campus";

export type McpServerKey = "food" | "dineout";
export type McpExecutionMode = CampusMcpMode; // "live" | "sandbox"

export type SwiggyFoodMcpTool =
  | "get_addresses"
  | "search_restaurants"
  | "search_menu"
  | "get_restaurant_menu"
  | "update_food_cart"
  | "get_food_cart"
  | "flush_food_cart"
  | "fetch_food_coupons"
  | "apply_food_coupon"
  | "get_payment_options"
  | "place_food_order"
  | "track_food_order";

export type SwiggyDineoutMcpTool =
  | "search_restaurants_dineout"
  | "get_restaurant_details"
  | "get_available_slots"
  | "book_table"
  | "get_booking_status"
  // Legacy Step 1 aliases kept for backwards compatibility
  | "search_dineout_restaurants"
  | "get_dineout_availability"
  | "book_dineout_table";

export type SwiggyMcpToolName = SwiggyFoodMcpTool | SwiggyDineoutMcpTool;
export type SwiggyMcpServerTarget = McpServerKey;
export type McpCallStatus = "pending" | "success" | "fallback_sandbox" | "error";

export type McpToolStage =
  | "discover"
  | "cart"
  | "reserve"
  | "payment"
  | "track";

export type McpCanonicalErrorCode =
  | "MCP_AUTH_REQUIRED"
  | "MCP_TOKEN_EXPIRED"
  | "MCP_VALIDATION_ERROR"
  | "MCP_UPSTREAM_UNREACHABLE"
  | "MCP_TOOL_NOT_FOUND"
  | "MCP_PROTOCOL_ERROR";

export interface McpCanonicalError {
  code: McpCanonicalErrorCode;
  message: string;
  recoverable: boolean;
  details?: Record<string, unknown>;
}

export interface McpToolPreset {
  label: string;
  description: string;
  arguments: Record<string, unknown>;
}

export interface McpToolDefinition {
  server: McpServerKey;
  name: string;
  title: string;
  description: string;
  stage: McpToolStage;
  requiresAuthInLive: boolean;
  inputSchemaSummary: Record<string, string>;
  samplePresets: McpToolPreset[];
}

export interface McpJsonRpcRequest {
  jsonrpc: "2.0";
  id: string;
  method: "initialize" | "tools/list" | "tools/call";
  params: Record<string, unknown>;
}

export interface McpJsonRpcResponse {
  jsonrpc: "2.0";
  id: string;
  result?: Record<string, unknown>;
  error?: {
    code: number;
    message: string;
    data?: unknown;
  };
}

export interface McpInvocationRequest {
  server: McpServerKey;
  tool: string;
  arguments: Record<string, unknown>;
  mode?: McpExecutionMode;
}

export interface McpInvocationResult<TData = Record<string, unknown>> {
  ok: boolean;
  traceId: string;
  server: McpServerKey;
  tool: string;
  requestedMode: McpExecutionMode;
  executedMode: McpExecutionMode;
  fallbackReason?: string;
  endpointUrl: string;
  latencyMs: number;
  timestampIso: string;
  summary: string;
  data?: TData;
  error?: McpCanonicalError;
  jsonRpcRequest: McpJsonRpcRequest;
  jsonRpcResponse: McpJsonRpcResponse;
}

export interface McpTraceEntry {
  id: string;
  traceId: string;
  server: McpServerKey;
  tool: string;
  requestedMode: McpExecutionMode;
  executedMode: McpExecutionMode;
  status: McpCallStatus;
  fallbackReason?: string;
  endpointUrl: string;
  latencyMs: number;
  startedAtIso: string;
  summary: string;
  jsonRpcRequest: McpJsonRpcRequest;
  jsonRpcResponse: McpJsonRpcResponse;
  error?: McpCanonicalError;
}

export interface McpAuthStatus {
  connected: boolean;
  hasLiveToken: boolean;
  expiresAtIso?: string;
  connectedServers: McpServerKey[];
  authMethod: "oauth2.1_pkce" | "env_token" | "none";
  foodEndpoint: string;
  dineoutEndpoint: string;
  defaultMode: McpExecutionMode;
}

export interface McpOAuthSession {
  accessToken: string;
  refreshToken?: string;
  tokenType: string;
  scope?: string;
  expiresAtMs: number;
  connectedAtIso: string;
  server: McpServerKey;
  mcpSessionIds?: Partial<Record<McpServerKey, string>>;
}

// Step 1 compatibility types
export interface McpToolCallTrace {
  id: string;
  requestId: string;
  server: SwiggyMcpServerTarget;
  endpointUrl: string;
  toolName: SwiggyMcpToolName;
  mode: McpExecutionMode;
  status: McpCallStatus;
  startedAtIso: string;
  latencyMs: number;
  requestPayload: Record<string, unknown>;
  responseSummary: string;
  responsePayload?: Record<string, unknown>;
  errorMessage?: string;
}

export interface McpTelemetrySnapshot {
  totalCalls: number;
  avgLatencyMs: number;
  activeMode: McpExecutionMode;
  foodEndpoint: string;
  dineoutEndpoint: string;
  lastCallAtIso?: string;
}
