"use client";

import React, { useEffect } from "react";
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

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={title ?? "Dialog"}
    >
      <div
        className="fixed inset-0 bg-[#1B1E24]/55 backdrop-blur-xs transition-opacity"
        onClick={onClose}
      />
      <div
        className={cn(
          "relative z-10 w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-3xl border border-[#ECE7E2] bg-white p-6 shadow-2xl animate-fade-in-up",
          className
        )}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#ECE7E2] pb-4">
          <div>
            {title && (
              <h2 className="font-display text-xl font-bold text-[#1B1E24]">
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
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#FFF7F2] text-[#535665] transition hover:bg-[#FFF1E6] hover:text-[#FC8019] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="pt-4">{children}</div>
      </div>
    </div>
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

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label={title ?? "Drawer"}
    >
      <div
        className="fixed inset-0 bg-[#1B1E24]/45 backdrop-blur-xs transition-opacity"
        onClick={onClose}
      />
      <aside
        className={cn(
          "relative z-10 flex h-full w-full max-w-md flex-col border-l border-[#ECE7E2] bg-[#FFFDFB] shadow-[-8px_0_36px_-6px_rgba(27,30,36,0.16)]",
          className
        )}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#ECE7E2] bg-white px-6 py-4">
          <div>
            {title && (
              <h2 className="font-display text-lg font-bold text-[#1B1E24]">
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
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#FFF7F2] text-[#535665] transition hover:bg-[#FFF1E6] hover:text-[#FC8019] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-6">{children}</div>
      </aside>
    </div>
  );
}
