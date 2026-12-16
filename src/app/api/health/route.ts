import { NextResponse } from "next/server";
import { getServerEndpointUrl, getToolsForServer } from "@/lib/mcp/registry";
import { resolveLiveAccessToken } from "@/lib/mcp/session";

export async function GET() {
  const mode = process.env.SWIGGY_MCP_MODE === "live" ? "live" : "sandbox";
  const foodTools = getToolsForServer("food");
  const dineoutTools = getToolsForServer("dineout");
  const auth = await resolveLiveAccessToken();

  return NextResponse.json(
    {
      status: "ok",
      app: "Swiggy CampusSquad",
      challenge: "Food for Thought 2.0",
      timestamp: new Date().toISOString(),
      mcp: {
        mode,
        foodEndpoint: getServerEndpointUrl("food"),
        dineoutEndpoint: getServerEndpointUrl("dineout"),
        authConfigured: Boolean(auth.token),
        authSource: auth.source,
        registry: {
          foodToolsCount: foodTools.length,
          dineoutToolsCount: dineoutTools.length,
          totalToolsCount: foodTools.length + dineoutTools.length,
        },
      },
    },
    { status: 200 }
  );
}
