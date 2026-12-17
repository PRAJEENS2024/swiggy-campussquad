"use client";

import React from "react";
import { AnimatePresence, motion } from "framer-motion";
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
  success: "border-[#00A86B]/35 bg-white/95 text-[#0F1117] backdrop-blur-md",
  info: "border-[#5B3DF5]/30 bg-white/95 text-[#0F1117] backdrop-blur-md",
  warning: "border-amber-300 bg-amber-50/95 text-amber-900 backdrop-blur-md",
  error: "border-red-300 bg-red-50/95 text-red-900 backdrop-blur-md",
};

function ToastIcon({ tone }: { tone: ToastTone }) {
  switch (tone) {
    case "success":
      return <CheckCircle2 className="h-4 w-4 shrink-0 text-[#00A86B]" />;
    case "info":
      return <Info className="h-4 w-4 shrink-0 text-[#5B3DF5]" />;
    case "warning":
      return <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" />;
    case "error":
      return <XCircle className="h-4 w-4 shrink-0 text-red-600" />;
  }
}

export function ToastContainer() {
  const { toasts, dismissToast } = useToast();

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed top-20 right-4 z-50 flex w-full max-w-sm flex-col gap-2"
    >
      <AnimatePresence>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            role="status"
            initial={{ opacity: 0, x: 28, scale: 0.96 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 28, scale: 0.96 }}
            transition={{ type: "spring", stiffness: 360, damping: 28 }}
            className={cn(
              "pointer-events-auto flex items-start justify-between gap-3 rounded-2xl border p-3.5 shadow-xl",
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
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
