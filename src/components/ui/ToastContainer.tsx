"use client";

import React from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Info,
  X,
  XCircle,
} from "lucide-react";
import { useToast, type ToastTone } from "@/context/ToastContext";
import { cn } from "@/lib/utils";

const TONE_STYLES: Record<ToastTone, string> = {
  success: "border-[#1BA672]/40 bg-white text-[#1B1E24]",
  info: "border-[#6C47FF]/35 bg-white text-[#1B1E24]",
  warning: "border-amber-300 bg-amber-50 text-amber-900",
  error: "border-red-300 bg-red-50 text-red-900",
};

function ToastIcon({ tone }: { tone: ToastTone }) {
  switch (tone) {
    case "success":
      return <CheckCircle2 className="h-4 w-4 shrink-0 text-[#1BA672]" />;
    case "info":
      return <Info className="h-4 w-4 shrink-0 text-[#6C47FF]" />;
    case "warning":
      return <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" />;
    case "error":
      return <XCircle className="h-4 w-4 shrink-0 text-red-600" />;
  }
}

export function ToastContainer() {
  const { toasts, dismissToast } = useToast();

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed top-20 right-4 z-50 flex w-full max-w-sm flex-col gap-2"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          role="status"
          className={cn(
            "pointer-events-auto flex items-start justify-between gap-3 rounded-2xl border p-3.5 shadow-lg animate-fade-in-up",
            TONE_STYLES[toast.tone]
          )}
        >
          <div className="flex items-start gap-2.5 min-w-0">
            <ToastIcon tone={toast.tone} />
            <div className="min-w-0">
              <p className="text-xs font-bold leading-snug">{toast.title}</p>
              {toast.description && (
                <p className="mt-0.5 text-[11px] opacity-80 leading-relaxed">
                  {toast.description}
                </p>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={() => dismissToast(toast.id)}
            aria-label="Dismiss notification"
            className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full hover:bg-black/5 cursor-pointer"
          >
            <X className="h-3.5 w-3.5 opacity-70" />
          </button>
        </div>
      ))}
    </div>
  );
}
