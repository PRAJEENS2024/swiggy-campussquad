"use client";

import React, { useState } from "react";
import { Check, Copy } from "lucide-react";
import { cn } from "@/lib/utils";

interface McpJsonViewerProps {
  label?: string;
  data: unknown;
  maxHeightClass?: string;
  className?: string;
}

export function McpJsonViewer({
  label,
  data,
  maxHeightClass = "max-h-64",
  className,
}: McpJsonViewerProps) {
  const [copied, setCopied] = useState(false);

  const formatted = React.useMemo(() => {
    try {
      return JSON.stringify(data, null, 2);
    } catch {
      return String(data);
    }
  }, [data]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(formatted);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // Clipboard may be unavailable in restricted contexts
    }
  };

  return (
    <div
      className={cn(
        "overflow-hidden rounded-2xl border border-[#2C313C] bg-[#1B1E24] text-[#FFF7F2]",
        className
      )}
    >
      <div className="flex items-center justify-between border-b border-white/10 bg-[#14171C] px-3 py-1.5">
        <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-white/70">
          {label ?? "JSON-RPC 2.0"}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1 rounded-lg bg-white/10 px-2 py-0.5 text-[11px] font-medium text-white/85 transition hover:bg-white/20 cursor-pointer"
        >
          {copied ? (
            <>
              <Check className="h-3 w-3 text-[#1BA672]" />
              <span className="text-[#1BA672]">Copied</span>
            </>
          ) : (
            <>
              <Copy className="h-3 w-3" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
      <pre
        className={cn(
          "overflow-auto p-3 font-mono text-[11px] leading-relaxed text-[#F3EFEA]",
          maxHeightClass
        )}
      >
        {formatted}
      </pre>
    </div>
  );
}
