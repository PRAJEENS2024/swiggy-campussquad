import type { McpExecutionMode } from "./campus";

export type SwiggyFoodMcpTool =
  | "get_addresses"
  | "search_restaurants"
  | "get_restaurant_menu"
  | "fetch_food_coupons"
  | "update_food_cart"
  | "apply_food_coupon";

export type SwiggyDineoutMcpTool =
  | "search_dineout_restaurants"
  | "get_dineout_availability"
  | "book_dineout_table";

export type SwiggyMcpToolName = SwiggyFoodMcpTool | SwiggyDineoutMcpTool;

export type SwiggyMcpServerTarget = "food" | "dineout";

export type McpCallStatus = "pending" | "success" | "fallback_sandbox" | "error";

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
