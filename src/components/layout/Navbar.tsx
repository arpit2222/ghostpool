"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { usePrivy } from "@privy-io/react-auth";
import { useState } from "react";
import { Menu, X } from "lucide-react";

const NAV_LINKS = [
  { href: "/", label: "Wall" },
  { href: "/about", label: "About" },
  { href: "/whitepaper", label: "Whitepaper" },
  { href: "/pitchdeck", label: "Pitch Deck" },
  { href: "/admin", label: "Admin" },
];

function GhostIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 40 40"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M20 4C12 4 6 10 6 18V34L10 30L14 34L18 30L22 34L26 30L30 34L34 30V18C34 10 28 4 20 4Z"
        fill="#7B5EA7"
        opacity="0.9"
      />
      <circle cx="15" cy="17" r="3" fill="white" />
      <circle cx="25" cy="17" r="3" fill="white" />
      <circle cx="15" cy="17" r="1.5" fill="#1a1a2e" />
      <circle cx="25" cy="17" r="1.5" fill="#1a1a2e" />
    </svg>
  );
}

export default function Navbar() {
  const pathname = usePathname();
  const { login, logout, ready, authenticated } = usePrivy();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 backdrop-blur-md bg-[var(--bg-base)]/80 border-b border-[var(--border)]">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 group">
          <GhostIcon className="w-8 h-8 group-hover:animate-ghost-float" />
          <span className="font-display text-xl font-bold text-gp-purple tracking-wider">
            GHOSTPOOL
          </span>
        </Link>

        {/* Desktop Links */}
        <div className="hidden md:flex items-center gap-8">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`font-display text-sm font-semibold uppercase tracking-wider transition-colors ${
                pathname === link.href
                  ? "text-gp-purple border-b-2 border-[var(--accent-purple)] pb-0.5"
                  : "text-gp-secondary hover:text-white"
              }`}
            >
              {link.label}
            </Link>
          ))}
        </div>

        {/* Wallet + Mobile Toggle */}
        <div className="flex items-center gap-3">
          {authenticated ? (
            <button
              onClick={logout}
              className="gp-btn gp-btn-primary text-sm px-4 py-2"
            >
              Sign Out
            </button>
          ) : (
            <button
              onClick={login}
              disabled={!ready}
              className="gp-btn gp-btn-primary text-sm px-4 py-2 disabled:opacity-50"
            >
              Connect Wallet
            </button>
          )}

          {/* Mobile hamburger */}
          <button
            className="md:hidden text-white"
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            {mobileOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="md:hidden bg-[var(--bg-card)] border-t border-[var(--border)] px-4 py-4 space-y-3">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMobileOpen(false)}
              className={`block font-display text-sm font-semibold uppercase tracking-wider ${
                pathname === link.href
                  ? "text-gp-purple"
                  : "text-gp-secondary"
              }`}
            >
              {link.label}
            </Link>
          ))}
        </div>
      )}
    </nav>
  );
}
