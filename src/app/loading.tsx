import { SwiggyPinMark } from "@/components/brand/SwiggyLogo";

export default function Loading() {
  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex items-center gap-3.5">
        <div className="animate-pulse drop-shadow-[0_8px_16px_rgba(255,82,0,0.3)]">
          <SwiggyPinMark size={40} />
        </div>
        <div className="space-y-2">
          <div className="h-4 w-52 rounded-lg bg-[#E5E7EB] animate-pulse" />
          <div className="h-3 w-36 rounded-lg bg-[#E5E7EB]/70 animate-pulse" />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {[1, 2, 3].map((idx) => (
          <div
            key={idx}
            className="h-48 rounded-3xl border border-[#E5E7EB] bg-white/90 p-5 animate-pulse space-y-3"
          >
            <div className="h-4 w-24 rounded-lg bg-[#FFF5EF]" />
            <div className="h-6 w-3/4 rounded-lg bg-[#E5E7EB]" />
            <div className="h-3 w-1/2 rounded-lg bg-[#E5E7EB]/70" />
          </div>
        ))}
      </div>
    </div>
  );
}
