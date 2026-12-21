import { NextResponse } from "next/server";
import { getServerEndpointUrl, getToolsForServer } from "@/lib/mcp/registry";
import { isProductionSecretConfigured } from "@/lib/security/secrets";

export async function GET() {
  const mode = process.env.SWIGGY_MCP_MODE === "live" ? "live" : "sandbox";
  const foodTools = getToolsForServer("food");
  const dineoutTools = getToolsForServer("dineout");

  return NextResponse.json(
    {
      status: "ok",
      app: "Swiggy CampusSquad",
      challenge: "Food for Thought 2.0",
      timestamp: new Date().toISOString(),
      security: {
        authWall: "enabled",
        edgeCrypto: true,
        envConfigured: isProductionSecretConfigured(),
      },
      deployment: {
        region: process.env.VERCEL_REGION ?? "local",
        environment: process.env.VERCEL_ENV ?? process.env.NODE_ENV ?? "development",
      },
      mcp: {
        mode,
        foodEndpoint: getServerEndpointUrl("food"),
        dineoutEndpoint: getServerEndpointUrl("dineout"),
        registry: {
          foodToolsCount: foodTools.length,
          dineoutToolsCount: dineoutTools.length,
          totalToolsCount: foodTools.length + dineoutTools.length,
        },
      },
    },
    {
      status: 200,
      headers: {
        "Cache-Control": "no-store, max-age=0",
      },
    }
  );
}
