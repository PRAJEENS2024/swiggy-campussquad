import React from "react";
import Link from "next/link";
import { SwiggyBannerLogo, SwiggyDineoutLockup } from "@/components/brand/SwiggyLogo";

const FOOTER_LINKS = [
  { href: "/", label: "Campus Hub" },
  { href: "/pool", label: "Hostel Pool-Drop" },
  { href: "/dineout", label: "Squad Dineout" },
  { href: "/impact", label: "Impact Simulator" },
  { href: "/mcp", label: "MCP Playground" },
  { href: "/login", label: "Sign In" },
];

export function Footer() {
  return (
    <footer className="border-t border-[#FF5200]/25 bg-[#1B0D0B] text-white">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-8 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          <SwiggyBannerLogo className="shrink-0 self-start" />
          <div className="space-y-1.5">
            <SwiggyDineoutLockup theme="dark" />
            <p className="text-xs text-white/75">
              <strong className="text-white">Swiggy CampusSquad</strong> — Built
              for Swiggy &ldquo;Food for Thought 2.0&rdquo; • Streamable HTTP
              JSON-RPC 2.0 &amp; OAuth 2.1 PKCE.
            </p>
          </div>
        </div>

        <nav
          aria-label="Footer Navigation"
          className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-semibold text-white/80"
        >
          {FOOTER_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="transition hover:text-[#FF7A1A] whitespace-nowrap"
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </div>
    </footer>
  );
}
