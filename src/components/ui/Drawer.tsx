"use client";

import React, { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

interface OverlayBaseProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  subtitle?: string;
  children: React.ReactNode;
  className?: string;
}

function useEscapeToClose(isOpen: boolean, onClose: () => void) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);
}

export function Modal({
  isOpen,
  onClose,
  title,
  subtitle,
  children,
  className,
}: OverlayBaseProps) {
  useEscapeToClose(isOpen, onClose);

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={title ?? "Dialog"}
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 bg-[#0F1117]/65 backdrop-blur-sm"
            onClick={onClose}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ type: "spring", stiffness: 320, damping: 26 }}
            className={cn(
              "relative z-10 w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-3xl border border-[#0F1117]/10 bg-white p-6 shadow-2xl",
              className
            )}
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#0F1117]/8 pb-4">
              <div>
                {title && (
                  <h2 className="font-display text-xl font-extrabold text-[#0F1117]">
                    {title}
                  </h2>
                )}
                {subtitle && (
                  <p className="mt-0.5 text-sm text-[#535665]">{subtitle}</p>
                )}
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close modal"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#F7F6F2] text-[#535665] transition hover:bg-[#FFF1E8] hover:text-[#FF5200] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5200] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="pt-4">{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

export function SlideOver({
  isOpen,
  onClose,
  title,
  subtitle,
  children,
  className,
}: OverlayBaseProps) {
  useEscapeToClose(isOpen, onClose);

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label={title ?? "Drawer"}
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            className="fixed inset-0 bg-[#0F1117]/55 backdrop-blur-sm"
            onClick={onClose}
          />
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 310, damping: 30 }}
            className={cn(
              "relative z-10 flex h-full w-full max-w-md flex-col border-l border-[#0F1117]/10 bg-[#FAF9F6] shadow-[-12px_0_42px_-8px_rgba(15,17,23,0.22)]",
              className
            )}
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#0F1117]/8 bg-white px-6 py-4">
              <div>
                {title && (
                  <h2 className="font-display text-lg font-extrabold text-[#0F1117]">
                    {title}
                  </h2>
                )}
                {subtitle && (
                  <p className="mt-0.5 text-xs text-[#535665]">{subtitle}</p>
                )}
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close drawer"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#F7F6F2] text-[#535665] transition hover:bg-[#FFF1E8] hover:text-[#FF5200] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5200] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-6">{children}</div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
