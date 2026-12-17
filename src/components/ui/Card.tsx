import React from "react";
import { cn } from "@/lib/utils";

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  hoverable?: boolean;
  warm?: boolean;
  darkGlass?: boolean;
}

export function Card({
  className,
  hoverable = false,
  warm = false,
  darkGlass = false,
  children,
  ...props
}: CardProps) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-[#0F1117]/8 bg-white shadow-[0_2px_12px_-2px_rgba(15,17,23,0.06),0_1px_3px_0_rgba(15,17,23,0.04)]",
        warm && "surface-warm-card",
        darkGlass && "glass-dark text-white border-white/12 shadow-xl",
        hoverable &&
          "transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_18px_38px_-10px_rgba(15,17,23,0.14),0_4px_12px_-2px_rgba(15,17,23,0.06)]",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardHeader({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("p-5 pb-3", className)} {...props}>
      {children}
    </div>
  );
}

export function CardContent({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("p-5 pt-0", className)} {...props}>
      {children}
    </div>
  );
}

export type StatAccent = "orange" | "violet" | "green" | "slate";

const ACCENT_ICON_BG: Record<StatAccent, string> = {
  orange: "bg-[#FFF1E8] text-[#FF5200]",
  violet: "bg-[#EFEBFD] text-[#5B3DF5]",
  green: "bg-[#E5F8F0] text-[#00A86B]",
  slate: "bg-[#0F1117]/8 text-[#0F1117]",
};

export interface StatCardProps {
  label: string;
  value: string | number;
  helperText?: string;
  trendLabel?: string;
  icon?: React.ReactNode;
  accent?: StatAccent;
  className?: string;
}

export function StatCard({
  label,
  value,
  helperText,
  trendLabel,
  icon,
  accent = "orange",
  className,
}: StatCardProps) {
  return (
    <Card warm hoverable className={cn("p-4 sm:p-5", className)}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#535665]">
            {label}
          </p>
          <p className="mt-1.5 font-display text-2xl font-extrabold tracking-tight text-[#0F1117]">
            {value}
          </p>
        </div>
        {icon && (
          <div
            className={cn(
              "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl",
              ACCENT_ICON_BG[accent]
            )}
          >
            {icon}
          </div>
        )}
      </div>
      {(helperText || trendLabel) && (
        <div className="mt-3 flex items-center justify-between gap-2 text-xs">
          {helperText && <span className="text-[#535665]">{helperText}</span>}
          {trendLabel && (
            <span className="inline-flex items-center rounded-full bg-[#E5F8F0] px-2.5 py-0.5 font-bold text-[#008756]">
              {trendLabel}
            </span>
          )}
        </div>
      )}
    </Card>
  );
}
