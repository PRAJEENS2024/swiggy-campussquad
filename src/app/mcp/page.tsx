import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Cpu,
  Database,
  Lock,
  ShoppingBag,
  UtensilsCrossed,
} from "lucide-react";
import {
  SwiggyBannerLogo,
  SwiggyDineoutLockup,
} from "@/components/brand/SwiggyLogo";
import { FadeInUp } from "@/components/motion/MotionPrimitives";
import { ProtectedRouteGate } from "@/components/auth/ProtectedRouteGate";
import { McpConnectionPanel } from "@/components/mcp/McpConnectionPanel";
import { McpToolPlayground } from "@/components/mcp/McpToolPlayground";
import { SecurityAuthStatusCard } from "@/components/security/SecurityAuthStatusCard";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

interface McpPageProps {
  searchParams: Promise<{
    connected?: string;
    oauth_status?: string;
    error?: string;
    server?: string;
  }>;
}

export default async function McpPlaygroundPage({
  searchParams,
}: McpPageProps) {
  const params = await searchParams;

  let oauthNotice: string | null = null;
  if (params.connected === "true") {
    oauthNotice = `Connected Swiggy OAuth 2.1 session (${
      params.server ?? "food"
    }). Live MCP requests now carry your HttpOnly Bearer token.`;
  } else if (params.oauth_status === "discovery_unavailable") {
    oauthNotice =
      "Swiggy upstream OAuth 2.1 discovery endpoint is unreachable or gated in this environment. Schema-Authentic Sandbox Mode remains active with all 17 tools ready.";
  } else if (params.error) {
    oauthNotice = `Swiggy OAuth notice: ${params.error}. Schema-Authentic Sandbox Mode remains active.`;
  }

  return (
    <ProtectedRouteGate>
    <div className="min-h-screen bg-[#FFF7F2]">
      {/* Seamless Full-Bleed #FF5200 Swiggy Orange MCP Hero Header */}
      <FadeInUp>
        <section className="swiggy-hero-canvas relative overflow-hidden pt-6 pb-8 md:pt-8 md:pb-10 text-white">
          <div className="pointer-events-none absolute -right-12 -top-12 h-52 w-52 rounded-full bg-white/15 blur-3xl" />

          <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center gap-3">
                <SwiggyBannerLogo className="h-10" />
                <SwiggyDineoutLockup theme="dark" />
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/30 bg-white/15 px-3 py-1 text-[11px] font-bold text-white">
                  <Cpu className="h-3 w-3" />
                  17 MCP Tools • JSON-RPC 2.0
                </span>
              </div>
              <h1 className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-white">
                Swiggy MCP Architecture &amp; Live Playground
              </h1>
              <p className="text-sm text-white/90 max-w-2xl">
                Inspect, test, and trace all 17 Swiggy Food &amp; Dineout MCP
                tools over Streamable HTTP JSON-RPC 2.0.
              </p>
            </div>

            <Link href="/" className="shrink-0">
              <Button
                variant="glass"
                size="sm"
                className="border-white/30 bg-white/15 text-white hover:bg-white/25"
              >
                <ArrowLeft className="h-4 w-4" />
                Back to Home
              </Button>
            </Link>
          </div>
        </section>
      </FadeInUp>

      <div className="relative z-10 mx-auto max-w-7xl space-y-6 px-4 pt-6 md:pt-8 pb-12 sm:px-6 lg:px-8">

      {/* Server Status & OAuth Panel */}
      <McpConnectionPanel oauthNotice={oauthNotice} />

      {/* Live Security, Auth & RBAC Posture */}
      <SecurityAuthStatusCard />

      {/* Visual Food + Dineout MCP Flow Diagram */}
      <Card warm className="p-5 sm:p-6">
        <p className="text-xs font-bold uppercase tracking-wider text-[#535665]">
          Request Lifecycle &amp; Failover Architecture
        </p>
        <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-4 md:items-center">
          <div className="rounded-2xl border border-[#ECE7E2] bg-white p-4">
            <div className="flex items-center gap-2 text-xs font-bold text-[#1B1E24]">
              <Cpu className="h-4 w-4 text-[#FC8019]" />
              <span>1. CampusSquad UI</span>
            </div>
            <p className="mt-1 text-[11px] text-[#535665]">
              <code>useSwiggyMcp().invokeTool()</code> posts to{" "}
              <code>/api/mcp/invoke</code>.
            </p>
          </div>

          <div className="rounded-2xl border border-[#ECE7E2] bg-white p-4">
            <div className="flex items-center gap-2 text-xs font-bold text-[#1B1E24]">
              <Lock className="h-4 w-4 text-[#1BA672]" />
              <span>2. Zod Router + PKCE Auth</span>
            </div>
            <p className="mt-1 text-[11px] text-[#535665]">
              Validates arguments &amp; reads AES-GCM{" "}
              <code>swiggy_mcp_session</code> cookie.
            </p>
          </div>

          <div className="rounded-2xl border border-[#FC8019]/30 bg-[#FFF7F2] p-4">
            <div className="flex items-center gap-2 text-xs font-bold text-[#1B1E24]">
              <ShoppingBag className="h-4 w-4 text-[#FC8019]" />
              <UtensilsCrossed className="h-4 w-4 text-[#6C47FF]" />
              <span>3. Live MCP / Sandbox</span>
            </div>
            <p className="mt-1 text-[11px] text-[#535665]">
              Streamable HTTP POST to Food/Dineout MCP with zero-failure
              Sandbox fallback.
            </p>
          </div>

          <div className="rounded-2xl border border-[#1B1E24] bg-[#1B1E24] p-4 text-white">
            <div className="flex items-center gap-2 text-xs font-bold">
              <Database className="h-4 w-4 text-[#FC8019]" />
              <span>4. Trace Telemetry</span>
              <ArrowRight className="ml-auto h-3.5 w-3.5 text-[#1BA672]" />
            </div>
            <p className="mt-1 text-[11px] text-white/75">
              Emits raw JSON-RPC 2.0 request/response + latencyMs into Inspector
              Drawer.
            </p>
          </div>
        </div>
      </Card>

      {/* Interactive Tool Catalog & Runner */}
      <McpToolPlayground />
      </div>
    </div>
    </ProtectedRouteGate>
  );
}
