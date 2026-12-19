"use client";

import React from "react";
import { RotateCcw, SlidersHorizontal } from "lucide-react";
import {
  DEFAULT_ECONOMICS_INPUT,
  SCALE_PRESETS,
} from "@/lib/impact/scale-projector";
import { cn } from "@/lib/utils";
import type { CampusEconomicsInput, ScalePresetKey } from "@/types/impact";
import { Card } from "@/components/ui/Card";

interface CampusAssumptionsPanelProps {
  value: CampusEconomicsInput;
  onChange: (next: CampusEconomicsInput) => void;
}

export function CampusAssumptionsPanel({
  value,
  onChange,
}: CampusAssumptionsPanelProps) {
  const applyPreset = (presetKey: ScalePresetKey) => {
    const preset = SCALE_PRESETS[presetKey];
    onChange({
      ...value,
      presetKey,
      campusCount: preset.campusCount,
    });
  };

  return (
    <Card warm className="p-5 sm:p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="h-4 w-4 text-[#FF5200]" />
          <div>
            <h2 className="font-display text-lg font-extrabold text-[#1B1E24]">
              Campus Scale &amp; Economics Simulator
            </h2>
            <p className="text-xs text-[#535665]">
              Adjust campus rollout levers to stress-test Swiggy P&amp;L and
              rider efficiency.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onChange(DEFAULT_ECONOMICS_INPUT)}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#ECE7E2] bg-white px-3 py-1.5 text-xs font-semibold text-[#535665] hover:border-[#FC8019] hover:text-[#1B1E24] cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset Baseline
        </button>
      </div>

      {/* Scale Preset Chips */}
      <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        {(Object.keys(SCALE_PRESETS) as ScalePresetKey[]).map((key) => {
          const preset = SCALE_PRESETS[key];
          const active = value.presetKey === key;
          return (
            <button
              key={key}
              type="button"
              aria-pressed={active}
              onClick={() => applyPreset(key)}
              className={cn(
                "rounded-2xl border p-3 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FC8019] cursor-pointer",
                active
                  ? "border-[#FC8019] bg-[#FFF1E6] shadow-xs"
                  : "border-[#ECE7E2] bg-white hover:border-[#FC8019]/40"
              )}
            >
              <p className="font-display text-xs font-extrabold text-[#1B1E24]">
                {preset.shortLabel}
              </p>
              <p className="mt-0.5 text-[11px] text-[#535665] line-clamp-1">
                {preset.description}
              </p>
            </button>
          );
        })}
      </div>

      {/* Range Sliders */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-[#ECE7E2] bg-white p-3.5 space-y-2">
          <div className="flex items-center justify-between text-xs font-bold">
            <label htmlFor="slider-students" className="text-[#535665]">
              Hostel Students / Campus
            </label>
            <span className="font-display text-sm font-extrabold text-[#1B1E24]">
              {value.activeHostelStudentsPerCampus.toLocaleString("en-IN")}
            </span>
          </div>
          <input
            id="slider-students"
            type="range"
            min={1500}
            max={15000}
            step={300}
            value={value.activeHostelStudentsPerCampus}
            aria-valuetext={`${value.activeHostelStudentsPerCampus} hostel students per campus`}
            onChange={(e) =>
              onChange({
                ...value,
                activeHostelStudentsPerCampus: Number(e.target.value),
              })
            }
            className="w-full accent-[#FF5200] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5200] cursor-pointer"
          />
        </div>

        <div className="rounded-2xl border border-[#ECE7E2] bg-white p-3.5 space-y-2">
          <div className="flex items-center justify-between text-xs font-bold">
            <label htmlFor="slider-adoption" className="text-[#535665]">
              Weekly Pool Adoption
            </label>
            <span className="font-display text-sm font-extrabold text-[#FF5200]">
              {value.weeklyPoolAdoptionPercent}%
            </span>
          </div>
          <input
            id="slider-adoption"
            type="range"
            min={5}
            max={45}
            step={1}
            value={value.weeklyPoolAdoptionPercent}
            aria-valuetext={`${value.weeklyPoolAdoptionPercent} percent weekly pool adoption`}
            onChange={(e) =>
              onChange({
                ...value,
                weeklyPoolAdoptionPercent: Number(e.target.value),
              })
            }
            className="w-full accent-[#FF5200] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5200] cursor-pointer"
          />
        </div>

        <div className="rounded-2xl border border-[#ECE7E2] bg-white p-3.5 space-y-2">
          <div className="flex items-center justify-between text-xs font-bold">
            <label htmlFor="slider-pool-size" className="text-[#535665]">
              Avg Students / Pool
            </label>
            <span className="font-display text-sm font-extrabold text-[#00A86B]">
              {value.avgPoolSize} Peers
            </span>
          </div>
          <input
            id="slider-pool-size"
            type="range"
            min={2}
            max={6}
            step={1}
            value={value.avgPoolSize}
            aria-valuetext={`${value.avgPoolSize} peers per pool`}
            onChange={(e) =>
              onChange({
                ...value,
                avgPoolSize: Number(e.target.value),
              })
            }
            className="w-full accent-[#FF5200] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5200] cursor-pointer"
          />
        </div>

        <div className="rounded-2xl border border-[#ECE7E2] bg-white p-3.5 space-y-2">
          <div className="flex items-center justify-between text-xs font-bold">
            <label htmlFor="slider-outings" className="text-[#535665]">
              Squad Outings / Mo / Campus
            </label>
            <span className="font-display text-sm font-extrabold text-[#FF5200]">
              {value.monthlySquadOutingsPerCampus}
            </span>
          </div>
          <input
            id="slider-outings"
            type="range"
            min={10}
            max={120}
            step={2}
            value={value.monthlySquadOutingsPerCampus}
            aria-valuetext={`${value.monthlySquadOutingsPerCampus} squad outings per month per campus`}
            onChange={(e) =>
              onChange({
                ...value,
                monthlySquadOutingsPerCampus: Number(e.target.value),
              })
            }
            className="w-full accent-[#FF5200] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5200] cursor-pointer"
          />
        </div>
      </div>
    </Card>
  );
}
