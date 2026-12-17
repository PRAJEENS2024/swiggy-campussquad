"use client";

import React from "react";
import Link from "next/link";
import { AlertTriangle, Home, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="mx-auto flex min-h-[65vh] max-w-xl items-center justify-center px-4 py-12">
      <Card warm className="w-full p-7 text-center space-y-4">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FFF1E6] text-[#FC8019]">
          <AlertTriangle className="h-6 w-6" />
        </div>
        <h1 className="font-display text-2xl font-extrabold text-[#1B1E24]">
          Something Dropped at the Gate
        </h1>
        <p className="text-sm text-[#535665]">
          {error.message ||
            "An unexpected UI error occurred while syncing campus state."}
        </p>

        <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
          <Button type="button" variant="primary" onClick={reset}>
            <RotateCcw className="h-4 w-4" />
            Try Again
          </Button>
          <Link href="/">
            <Button type="button" variant="outline">
              <Home className="h-4 w-4" />
              Back to Home
            </Button>
          </Link>
        </div>
      </Card>
    </div>
  );
}
