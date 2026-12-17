import { Flame } from "lucide-react";

export default function Loading() {
  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FC8019] text-white animate-pulse">
          <Flame className="h-5 w-5 fill-current" />
        </div>
        <div className="space-y-1.5">
          <div className="h-4 w-48 rounded-lg bg-[#ECE7E2] animate-pulse" />
          <div className="h-3 w-32 rounded-lg bg-[#ECE7E2]/70 animate-pulse" />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {[1, 2, 3].map((idx) => (
          <div
            key={idx}
            className="h-44 rounded-3xl border border-[#ECE7E2] bg-white/80 p-5 animate-pulse"
          >
            <div className="h-4 w-24 rounded-lg bg-[#FFF1E6]" />
            <div className="mt-4 h-6 w-3/4 rounded-lg bg-[#ECE7E2]" />
            <div className="mt-3 h-3 w-1/2 rounded-lg bg-[#ECE7E2]/70" />
          </div>
        ))}
      </div>
    </div>
  );
}
