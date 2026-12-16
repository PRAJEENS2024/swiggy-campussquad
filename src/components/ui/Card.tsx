import React from "react";
import { cn } from "@/lib/utils";

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  hoverable?: boolean;
  warm?: boolean;
}

export function Card({
  className,
  hoverable = false,
  warm = false,
  children,
  ...props
}: CardProps) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-[#ECE7E2] bg-white shadow-[0_2px_12px_-2px_rgba(27,30,36,0.06),0_1px_3px_0_rgba(27,30,36,0.04)]",
        warm && "surface-warm-card",
        hoverable &&
          "transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_14px_32px_-8px_rgba(27,30,36,0.12),0_4px_10px_-2px_rgba(27,30,36,0.05)]",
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
  orange: "bg-[#FFF1E6] text-[#FC8019]",
  violet: "bg-[#F1EDFF] text-[#6C47FF]",
  green: "bg-[#E8F8F1] text-[#1BA672]",
  slate: "bg-[#1B1E24]/8 text-[#1B1E24]",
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
          <p className="mt-1.5 font-display text-2xl font-extrabold tracking-tight text-[#1B1E24]">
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
            <span className="inline-flex items-center rounded-full bg-[#E8F8F1] px-2 py-0.5 font-semibold text-[#1BA672]">
              {trendLabel}
            </span>
          )}
        </div>
      )}
    </Card>
  );
}
