import { NextResponse } from "next/server";

export async function GET() {
  const mode = process.env.SWIGGY_MCP_MODE === "live" ? "live" : "sandbox";
  const foodUrl =
    process.env.SWIGGY_MCP_FOOD_URL ?? "https://mcp.swiggy.com/food";
  const dineoutUrl =
    process.env.SWIGGY_MCP_DINEOUT_URL ?? "https://mcp.swiggy.com/dineout";
  const hasAuthToken = Boolean(process.env.SWIGGY_MCP_AUTH_TOKEN?.trim());

  return NextResponse.json(
    {
      status: "ok",
      app: "Swiggy CampusSquad",
      challenge: "Food for Thought 2.0",
      timestamp: new Date().toISOString(),
      mcp: {
        mode,
        foodEndpoint: foodUrl,
        dineoutEndpoint: dineoutUrl,
        authConfigured: hasAuthToken,
      },
    },
    { status: 200 }
  );
}
