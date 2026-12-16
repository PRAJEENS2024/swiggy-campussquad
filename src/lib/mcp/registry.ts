import type { z } from "zod";
import type {
  McpServerKey,
  McpToolDefinition,
  McpToolStage,
} from "@/types/mcp";
import { DINEOUT_MCP_TOOLS, DINEOUT_TOOL_SCHEMAS } from "./tools-dineout";
import { FOOD_MCP_TOOLS, FOOD_TOOL_SCHEMAS } from "./tools-food";

export const ALL_SWIGGY_MCP_TOOLS: McpToolDefinition[] = [
  ...FOOD_MCP_TOOLS,
  ...DINEOUT_MCP_TOOLS,
];

export const SWIGGY_MCP_ENDPOINTS: Record<McpServerKey, string> = {
  food: process.env.SWIGGY_MCP_FOOD_URL ?? "https://mcp.swiggy.com/food",
  dineout:
    process.env.SWIGGY_MCP_DINEOUT_URL ?? "https://mcp.swiggy.com/dineout",
};

export function getServerEndpointUrl(server: McpServerKey): string {
  return SWIGGY_MCP_ENDPOINTS[server];
}

export function getToolsForServer(server: McpServerKey): McpToolDefinition[] {
  return server === "food" ? FOOD_MCP_TOOLS : DINEOUT_MCP_TOOLS;
}

export function getToolDefinition(
  server: McpServerKey,
  toolName: string
): McpToolDefinition | undefined {
  return ALL_SWIGGY_MCP_TOOLS.find(
    (tool) => tool.server === server && tool.name === toolName
  );
}

export function getToolSchema(
  server: McpServerKey,
  toolName: string
): z.ZodTypeAny | undefined {
  if (server === "food") {
    return FOOD_TOOL_SCHEMAS[toolName as keyof typeof FOOD_TOOL_SCHEMAS];
  }
  return DINEOUT_TOOL_SCHEMAS[toolName as keyof typeof DINEOUT_TOOL_SCHEMAS];
}

export function getToolsGroupedByStage(
  server?: McpServerKey
): Record<McpToolStage, McpToolDefinition[]> {
  const source = server ? getToolsForServer(server) : ALL_SWIGGY_MCP_TOOLS;
  return {
    discover: source.filter((t) => t.stage === "discover"),
    cart: source.filter((t) => t.stage === "cart"),
    reserve: source.filter((t) => t.stage === "reserve"),
    payment: source.filter((t) => t.stage === "payment"),
    track: source.filter((t) => t.stage === "track"),
  };
}
