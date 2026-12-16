import crypto from "node:crypto";
import type {
  McpExecutionMode,
  McpInvocationRequest,
  McpInvocationResult,
  McpJsonRpcRequest,
  McpJsonRpcResponse,
  McpServerKey,
} from "@/types/mcp";
import { callLiveMcpTool } from "./live-client";
import {
  getServerEndpointUrl,
  getToolDefinition,
  getToolSchema,
} from "./registry";
import { handleDineoutSandboxTool } from "./sandbox-dineout";
import { handleFoodCartTool } from "./sandbox-food-cart";
import {
  handleFoodDiscoverTool,
  type SandboxHandlerResponse,
} from "./sandbox-food-discover";
import { resolveLiveAccessToken } from "./session";

function executeSandboxTool(
  server: McpServerKey,
  toolName: string,
  parsedArgs: Record<string, unknown>
): SandboxHandlerResponse | null {
  if (server === "food") {
    return (
      handleFoodDiscoverTool(toolName, parsedArgs) ??
      handleFoodCartTool(toolName, parsedArgs)
    );
  }
  return handleDineoutSandboxTool(toolName, parsedArgs);
}

export async function invokeSwiggyMcpTool(
  request: McpInvocationRequest
): Promise<McpInvocationResult> {
  const startedMs = performance.now();
  const traceId = `tr_${crypto.randomBytes(6).toString("hex")}`;
  const timestampIso = new Date().toISOString();
  const endpointUrl = getServerEndpointUrl(request.server);
  const requestedMode: McpExecutionMode =
    request.mode ??
    (process.env.SWIGGY_MCP_MODE === "live" ? "live" : "sandbox");

  const rpcRequest: McpJsonRpcRequest = {
    jsonrpc: "2.0",
    id: traceId,
    method: "tools/call",
    params: {
      name: request.tool,
      arguments: request.arguments ?? {},
    },
  };

  // 1. Verify tool exists in official registry
  const definition = getToolDefinition(request.server, request.tool);
  const schema = getToolSchema(request.server, request.tool);
  if (!definition || !schema) {
    const latencyMs = Math.max(1, Math.round(performance.now() - startedMs));
    return {
      ok: false,
      traceId,
      server: request.server,
      tool: request.tool,
      requestedMode,
      executedMode: "sandbox",
      endpointUrl,
      latencyMs,
      timestampIso,
      summary: `Unknown tool "${request.tool}" on Swiggy ${request.server} MCP server.`,
      error: {
        code: "MCP_TOOL_NOT_FOUND",
        message: `Tool "${request.tool}" is not registered on ${request.server} server.`,
        recoverable: false,
      },
      jsonRpcRequest: rpcRequest,
      jsonRpcResponse: {
        jsonrpc: "2.0",
        id: traceId,
        error: {
          code: -32601,
          message: `Method/tool not found: ${request.tool}`,
        },
      },
    };
  }

  // 2. Validate tool arguments with Zod
  const parsedValidation = schema.safeParse(request.arguments ?? {});
  if (!parsedValidation.success) {
    const latencyMs = Math.max(1, Math.round(performance.now() - startedMs));
    const issueMsg =
      parsedValidation.error.issues[0]?.message ?? "Invalid tool arguments";
    return {
      ok: false,
      traceId,
      server: request.server,
      tool: request.tool,
      requestedMode,
      executedMode: "sandbox",
      endpointUrl,
      latencyMs,
      timestampIso,
      summary: `Validation failed for ${request.tool}: ${issueMsg}`,
      error: {
        code: "MCP_VALIDATION_ERROR",
        message: issueMsg,
        recoverable: true,
        details: { issues: parsedValidation.error.issues },
      },
      jsonRpcRequest: rpcRequest,
      jsonRpcResponse: {
        jsonrpc: "2.0",
        id: traceId,
        error: {
          code: -32602,
          message: `Invalid params: ${issueMsg}`,
        },
      },
    };
  }

  const validatedArgs = parsedValidation.data as Record<string, unknown>;
  const validatedRpcRequest: McpJsonRpcRequest = {
    ...rpcRequest,
    params: {
      name: request.tool,
      arguments: validatedArgs,
    },
  };

  // 3. Attempt Live MCP execution if requested and authenticated
  let fallbackReason: string | undefined;

  if (requestedMode === "live") {
    const auth = await resolveLiveAccessToken();
    if (!auth.token) {
      fallbackReason = auth.expired
        ? "Live Swiggy OAuth token expired; auto-switched to schema-authentic Sandbox."
        : "No active Swiggy OAuth session; auto-switched to schema-authentic Sandbox.";
    } else {
      const liveResult = await callLiveMcpTool(
        request.server,
        request.tool,
        validatedArgs,
        auth.token
      );

      if (liveResult.ok) {
        const latencyMs = Math.max(
          1,
          Math.round(performance.now() - startedMs)
        );
        return {
          ok: true,
          traceId,
          server: request.server,
          tool: request.tool,
          requestedMode,
          executedMode: "live",
          endpointUrl,
          latencyMs,
          timestampIso,
          summary: `Executed ${request.tool} via live Swiggy ${request.server} MCP.`,
          data: liveResult.data ?? {},
          jsonRpcRequest: liveResult.jsonRpcRequest,
          jsonRpcResponse: liveResult.jsonRpcResponse,
        };
      }

      fallbackReason = `Live MCP call failed (${
        liveResult.error?.message ?? "upstream error"
      }); fell back to Sandbox.`;
    }
  }

  // 4. Schema-authentic Sandbox Execution
  const sandboxOutcome = executeSandboxTool(
    request.server,
    request.tool,
    validatedArgs
  );
  const latencyMs = Math.max(12, Math.round(performance.now() - startedMs) + 18);

  if (!sandboxOutcome) {
    return {
      ok: false,
      traceId,
      server: request.server,
      tool: request.tool,
      requestedMode,
      executedMode: "sandbox",
      fallbackReason,
      endpointUrl,
      latencyMs,
      timestampIso,
      summary: `Sandbox handler missing for ${request.tool}.`,
      error: {
        code: "MCP_TOOL_NOT_FOUND",
        message: `Sandbox handler unavailable for ${request.tool}`,
        recoverable: false,
      },
      jsonRpcRequest: validatedRpcRequest,
      jsonRpcResponse: {
        jsonrpc: "2.0",
        id: traceId,
        error: {
          code: -32601,
          message: `Sandbox handler missing for ${request.tool}`,
        },
      },
    };
  }

  const rpcResponse: McpJsonRpcResponse = {
    jsonrpc: "2.0",
    id: traceId,
    result: {
      content: [
        {
          type: "text",
          text: JSON.stringify(sandboxOutcome.data),
        },
      ],
      structuredContent: sandboxOutcome.data,
      isError: false,
    },
  };

  return {
    ok: true,
    traceId,
    server: request.server,
    tool: request.tool,
    requestedMode,
    executedMode: "sandbox",
    fallbackReason,
    endpointUrl,
    latencyMs,
    timestampIso,
    summary: sandboxOutcome.summary,
    data: sandboxOutcome.data,
    jsonRpcRequest: validatedRpcRequest,
    jsonRpcResponse: rpcResponse,
  };
}
