import Link from "next/link";
import { Flame, Home, PackageCheck, UtensilsCrossed } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[65vh] max-w-xl items-center justify-center px-4 py-12">
      <Card warm className="w-full p-7 text-center space-y-5">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FC8019] text-white shadow-[0_8px_20px_-6px_rgba(252,128,25,0.45)]">
          <Flame className="h-6 w-6 fill-current" />
        </div>
        <div className="space-y-1.5">
          <p className="text-xs font-extrabold uppercase tracking-widest text-[#FC8019]">
            404 • Wrong Hostel Gate
          </p>
          <h1 className="font-display text-2xl font-extrabold text-[#1B1E24]">
            We Couldn&apos;t Find That Campus Page
          </h1>
          <p className="text-sm text-[#535665]">
            Jump back to the Swiggy CampusSquad hub or join a live drop window.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2.5">
          <Link href="/">
            <Button variant="primary" size="md">
              <Home className="h-4 w-4" />
              Campus Hub
            </Button>
          </Link>
          <Link href="/pool">
            <Button variant="outline" size="md">
              <PackageCheck className="h-4 w-4 text-[#FC8019]" />
              Pool-Drops
            </Button>
          </Link>
          <Link href="/dineout">
            <Button variant="dineout" size="md">
              <UtensilsCrossed className="h-4 w-4" />
              Squad Dineout
            </Button>
          </Link>
        </div>
      </Card>
    </div>
  );
}
