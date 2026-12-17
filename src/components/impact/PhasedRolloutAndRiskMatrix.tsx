"use client";

import React from "react";
import { CheckCircle2, Rocket, ShieldAlert } from "lucide-react";
import {
  RISK_MITIGATION_MATRIX,
  ROLLOUT_PHASES,
} from "@/data/impact-data";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";

export function PhasedRolloutAndRiskMatrix() {
  return (
    <div className="space-y-6">
      {/* 3-Phase Execution Roadmap */}
      <Card className="p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Rocket className="h-4 w-4 text-[#6C47FF]" />
            <div>
              <h2 className="font-display text-lg font-extrabold text-[#1B1E24]">
                3-Phase Pilot-to-National Execution Plan
              </h2>
              <p className="text-xs text-[#535665]">
                Clear dependencies, estimated pilot capital, and North-Star KPIs
                per rollout stage.
              </p>
            </div>
          </div>
          <Badge variant="dineout">Slide 5 Execution Roadmap</Badge>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          {ROLLOUT_PHASES.map((phase) => (
            <div
              key={phase.phase}
              className="surface-warm-card rounded-2xl p-4 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <Badge variant="orange">
                    {phase.phase} • {phase.timeline}
                  </Badge>
                  <span className="font-display text-xs font-extrabold text-[#1BA672]">
                    Est. {phase.estimatedBudgetINR}
                  </span>
                </div>

                <h3 className="font-display text-base font-extrabold text-[#1B1E24]">
                  {phase.title}
                </h3>
                <p className="text-xs leading-relaxed text-[#535665]">
                  {phase.scope}
                </p>

                <div className="space-y-1 pt-1">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#535665]">
                    Key Dependencies
                  </p>
                  <ul className="space-y-1 text-[11px] text-[#535665]">
                    {phase.dependencies.map((dep) => (
                      <li key={dep}>• {dep}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="border-t border-[#ECE7E2] pt-3 space-y-1.5">
                <p className="text-[10px] font-bold uppercase tracking-wider text-[#147A53]">
                  North-Star KPIs
                </p>
                <ul className="space-y-1 text-xs font-semibold text-[#1B1E24]">
                  {phase.northStarKpis.map((kpi) => (
                    <li key={kpi} className="flex items-start gap-1.5">
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#1BA672]" />
                      <span>{kpi}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Operational & Abuse Risk Matrix */}
      <Card className="p-5 sm:p-6 space-y-4">
        <div className="flex items-center gap-2">
          <ShieldAlert className="h-4 w-4 text-[#FC8019]" />
          <div>
            <h2 className="font-display text-lg font-extrabold text-[#1B1E24]">
              Operational &amp; Fraud Guardrail Matrix
            </h2>
            <p className="text-xs text-[#535665]">
              Mitigations for peer drop-outs, coupon abuse, gate bag mix-ups,
              and MCP latency.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
          {RISK_MITIGATION_MATRIX.map((risk) => (
            <div
              key={risk.id}
              className="rounded-2xl border border-[#ECE7E2] bg-white p-4 space-y-2"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-display text-sm font-bold text-[#1B1E24]">
                  {risk.riskTitle}
                </span>
                <div className="flex items-center gap-1.5 shrink-0">
                  <Badge variant="neutral" className="text-[10px]">
                    {risk.category}
                  </Badge>
                  <Badge
                    variant={risk.severity === "High" ? "orange" : "dineout"}
                    className="text-[10px]"
                  >
                    {risk.severity}
                  </Badge>
                </div>
              </div>
              <p className="text-xs leading-relaxed text-[#535665]">
                {risk.mitigationStrategy}
              </p>
              <p className="text-[11px] font-bold text-[#147A53]">
                Guardrail Target: {risk.guardrailMetric}
              </p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
