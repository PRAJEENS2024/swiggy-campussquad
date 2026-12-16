import crypto from "node:crypto";
import type {
  McpCanonicalError,
  McpJsonRpcRequest,
  McpJsonRpcResponse,
  McpServerKey,
} from "@/types/mcp";
import { getServerEndpointUrl } from "./registry";

const sessionIdCache = new Map<string, string>();

function getCacheKey(server: McpServerKey, accessToken: string): string {
  const tokenHash = crypto
    .createHash("sha256")
    .update(accessToken)
    .digest("hex")
    .slice(0, 12);
  return `${server}:${tokenHash}`;
}

/**
 * Parses either a standard JSON-RPC response or an SSE `text/event-stream`
 * response returning the final JSON-RPC message.
 */
async function parseStreamableMcpResponse(
  res: Response,
  fallbackRequestId: string
): Promise<McpJsonRpcResponse> {
  const contentType = res.headers.get("content-type")?.toLowerCase() ?? "";

  if (contentType.includes("text/event-stream")) {
    const rawSse = await res.text();
    const lines = rawSse.split(/\r?\n/);
    let lastParsed: McpJsonRpcResponse | null = null;

    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed.startsWith("data:")) continue;
      const payload = trimmed.slice(5).trim();
      if (!payload || payload === "[DONE]") continue;
      try {
        const parsed = JSON.parse(payload) as McpJsonRpcResponse;
        if (parsed && parsed.jsonrpc === "2.0") {
          lastParsed = parsed;
        }
      } catch {
        // Ignore partial or non-JSON keepalive frames
      }
    }

    if (lastParsed) return lastParsed;

    return {
      jsonrpc: "2.0",
      id: fallbackRequestId,
      error: {
        code: -32000,
        message: "Empty SSE stream received from Swiggy MCP server",
      },
    };
  }

  const text = await res.text();
  if (!text) {
    return {
      jsonrpc: "2.0",
      id: fallbackRequestId,
      result: {},
    };
  }

  try {
    return JSON.parse(text) as McpJsonRpcResponse;
  } catch {
    return {
      jsonrpc: "2.0",
      id: fallbackRequestId,
      error: {
        code: -32700,
        message: `Non-JSON response (${res.status}): ${text.slice(0, 200)}`,
      },
    };
  }
}

async function sendRpc(
  endpointUrl: string,
  accessToken: string,
  payload: McpJsonRpcRequest | Record<string, unknown>,
  mcpSessionId?: string
): Promise<{ response: Response; parsed: McpJsonRpcResponse }> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    Accept: "application/json, text/event-stream",
    Authorization: `Bearer ${accessToken}`,
    "MCP-Protocol-Version": "2025-03-26",
  };

  if (mcpSessionId) {
    headers["Mcp-Session-Id"] = mcpSessionId;
  }

  const response = await fetch(endpointUrl, {
    method: "POST",
    headers,
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(8000),
    cache: "no-store",
  });

  const requestId =
    typeof payload.id === "string" ? payload.id : `rpc_${Date.now()}`;
  const parsed = await parseStreamableMcpResponse(response, requestId);

  return { response, parsed };
}

export async function initializeLiveMcpSession(
  server: McpServerKey,
  accessToken: string
): Promise<{ ok: boolean; sessionId?: string; error?: McpCanonicalError }> {
  const endpointUrl = getServerEndpointUrl(server);
  const cacheKey = getCacheKey(server, accessToken);
  const cached = sessionIdCache.get(cacheKey);
  if (cached) {
    return { ok: true, sessionId: cached };
  }

  const initRequest: McpJsonRpcRequest = {
    jsonrpc: "2.0",
    id: `init_${Date.now()}`,
    method: "initialize",
    params: {
      protocolVersion: "2025-03-26",
      capabilities: {
        roots: { listChanged: false },
      },
      clientInfo: {
        name: "Swiggy-CampusSquad",
        version: "1.0.0",
      },
    },
  };

  try {
    const { response, parsed } = await sendRpc(
      endpointUrl,
      accessToken,
      initRequest
    );

    if (response.status === 401 || response.status === 403) {
      return {
        ok: false,
        error: {
          code: "MCP_TOKEN_EXPIRED",
          message: `Swiggy MCP returned HTTP ${response.status} during initialize.`,
          recoverable: true,
        },
      };
    }

    if (!response.ok || parsed.error) {
      return {
        ok: false,
        error: {
          code: "MCP_PROTOCOL_ERROR",
          message:
            parsed.error?.message ??
            `MCP initialize failed with status ${response.status}`,
          recoverable: true,
        },
      };
    }

    const sessionId =
      response.headers.get("mcp-session-id") ??
      response.headers.get("Mcp-Session-Id") ??
      undefined;

    if (sessionId) {
      sessionIdCache.set(cacheKey, sessionId);
    }

    // Fire initialized notification (best-effort per MCP spec)
    await fetch(endpointUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json, text/event-stream",
        Authorization: `Bearer ${accessToken}`,
        ...(sessionId ? { "Mcp-Session-Id": sessionId } : {}),
      },
      body: JSON.stringify({
        jsonrpc: "2.0",
        method: "notifications/initialized",
      }),
      signal: AbortSignal.timeout(3000),
    }).catch(() => undefined);

    return { ok: true, sessionId };
  } catch (err) {
    return {
      ok: false,
      error: {
        code: "MCP_UPSTREAM_UNREACHABLE",
        message:
          err instanceof Error
            ? err.message
            : "Failed to reach Swiggy MCP server",
        recoverable: true,
      },
    };
  }
}

export interface LiveToolCallResult {
  ok: boolean;
  jsonRpcRequest: McpJsonRpcRequest;
  jsonRpcResponse: McpJsonRpcResponse;
  data?: Record<string, unknown>;
  error?: McpCanonicalError;
}

export async function listLiveMcpTools(
  server: McpServerKey,
  accessToken: string
): Promise<LiveToolCallResult> {
  const endpointUrl = getServerEndpointUrl(server);
  const request: McpJsonRpcRequest = {
    jsonrpc: "2.0",
    id: `tools_list_${Date.now()}`,
    method: "tools/list",
    params: {},
  };

  const init = await initializeLiveMcpSession(server, accessToken);
  if (!init.ok) {
    return {
      ok: false,
      jsonRpcRequest: request,
      jsonRpcResponse: {
        jsonrpc: "2.0",
        id: request.id,
        error: { code: -32001, message: init.error?.message ?? "Init failed" },
      },
      error: init.error,
    };
  }

  try {
    const { response, parsed } = await sendRpc(
      endpointUrl,
      accessToken,
      request,
      init.sessionId
    );
    if (!response.ok || parsed.error) {
      return {
        ok: false,
        jsonRpcRequest: request,
        jsonRpcResponse: parsed,
        error: {
          code:
            response.status === 401
              ? "MCP_TOKEN_EXPIRED"
              : "MCP_PROTOCOL_ERROR",
          message: parsed.error?.message ?? `HTTP ${response.status}`,
          recoverable: true,
        },
      };
    }

    return {
      ok: true,
      jsonRpcRequest: request,
      jsonRpcResponse: parsed,
      data: parsed.result ?? {},
    };
  } catch (err) {
    return {
      ok: false,
      jsonRpcRequest: request,
      jsonRpcResponse: {
        jsonrpc: "2.0",
        id: request.id,
        error: {
          code: -32002,
          message: err instanceof Error ? err.message : "Network error",
        },
      },
      error: {
        code: "MCP_UPSTREAM_UNREACHABLE",
        message: err instanceof Error ? err.message : "Network error",
        recoverable: true,
      },
    };
  }
}

export async function callLiveMcpTool(
  server: McpServerKey,
  toolName: string,
  args: Record<string, unknown>,
  accessToken: string
): Promise<LiveToolCallResult> {
  const endpointUrl = getServerEndpointUrl(server);
  const request: McpJsonRpcRequest = {
    jsonrpc: "2.0",
    id: `call_${toolName}_${Date.now()}`,
    method: "tools/call",
    params: {
      name: toolName,
      arguments: args,
    },
  };

  const init = await initializeLiveMcpSession(server, accessToken);
  if (!init.ok) {
    return {
      ok: false,
      jsonRpcRequest: request,
      jsonRpcResponse: {
        jsonrpc: "2.0",
        id: request.id,
        error: { code: -32001, message: init.error?.message ?? "Init failed" },
      },
      error: init.error,
    };
  }

  try {
    const { response, parsed } = await sendRpc(
      endpointUrl,
      accessToken,
      request,
      init.sessionId
    );

    if (response.status === 401 || response.status === 403) {
      sessionIdCache.delete(getCacheKey(server, accessToken));
      return {
        ok: false,
        jsonRpcRequest: request,
        jsonRpcResponse: parsed,
        error: {
          code: "MCP_TOKEN_EXPIRED",
          message: "Live Swiggy MCP OAuth session expired or unauthorized.",
          recoverable: true,
        },
      };
    }

    if (!response.ok || parsed.error) {
      return {
        ok: false,
        jsonRpcRequest: request,
        jsonRpcResponse: parsed,
        error: {
          code: "MCP_PROTOCOL_ERROR",
          message:
            parsed.error?.message ??
            `Swiggy MCP tool call failed (HTTP ${response.status})`,
          recoverable: true,
        },
      };
    }

    return {
      ok: true,
      jsonRpcRequest: request,
      jsonRpcResponse: parsed,
      data: parsed.result ?? {},
    };
  } catch (err) {
    return {
      ok: false,
      jsonRpcRequest: request,
      jsonRpcResponse: {
        jsonrpc: "2.0",
        id: request.id,
        error: {
          code: -32002,
          message: err instanceof Error ? err.message : "Network timeout",
        },
      },
      error: {
        code: "MCP_UPSTREAM_UNREACHABLE",
        message: err instanceof Error ? err.message : "Network timeout",
        recoverable: true,
      },
    };
  }
}
