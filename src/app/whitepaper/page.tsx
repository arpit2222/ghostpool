"use client";

import Link from "next/link";
import { FileText, Download, ArrowLeft, Shield, Eye, Lock, Zap } from "lucide-react";

const HIGHLIGHTS = [
  {
    icon: Lock,
    title: "FHE-Encrypted Bets",
    desc: "Bet sides are encrypted using Fully Homomorphic Encryption — no one can see which side you chose until the market resolves.",
  },
  {
    icon: Eye,
    title: "Privacy-First Prediction Markets",
    desc: "GhostPool hides individual bet positions to prevent front-running, copy-trading, and social pressure bias.",
  },
  {
    icon: Shield,
    title: "Fhenix CoFHE Coprocessor",
    desc: "Powered by Fhenix's CoFHE infrastructure for on-chain encrypted computation on Arbitrum Sepolia.",
  },
  {
    icon: Zap,
    title: "Trustless Resolution",
    desc: "Markets are resolved by admin with on-chain proof. Encrypted pools are revealed only after outcome is finalized.",
  },
];

export default function WhitepaperPage() {
  return (
    <div className="max-w-4xl mx-auto space-y-10">
      {/* Back */}
      <Link
        href="/"
        className="inline-flex items-center gap-2 text-gp-secondary hover:text-white transition-colors text-sm"
      >
        <ArrowLeft size={16} />
        Back to Wall
      </Link>

      {/* Header */}
      <div className="text-center space-y-4">
        <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-[var(--accent-purple)]/20 border border-[var(--accent-purple)]/30 mx-auto">
          <FileText size={40} className="text-gp-purple" />
        </div>
        <h1 className="font-display text-4xl font-bold text-white">
          GhostPool Whitepaper
        </h1>
        <p className="text-gp-secondary text-lg max-w-2xl mx-auto">
          A deep dive into the architecture, cryptographic primitives, and protocol design behind
          GhostPool — the first FHE-powered privacy prediction market on Arbitrum.
        </p>
      </div>

      {/* Download Card */}
      <div className="gp-card p-8 text-center space-y-5">
        <div className="flex items-center justify-center gap-3">
          <FileText size={24} className="text-gp-purple" />
          <span className="font-display text-lg font-bold text-white">
            GhostPool_whitepaper.docx
          </span>
        </div>
        <p className="text-sm text-gp-muted">
          Microsoft Word Document &middot; Full technical whitepaper
        </p>
        <a
          href="/docs/GhostPool_whitepaper.docx"
          download
          className="gp-btn gp-btn-primary inline-flex items-center gap-2 px-8 py-3 text-base"
        >
          <Download size={20} />
          Download Whitepaper
        </a>
      </div>

      {/* Key Highlights */}
      <div className="space-y-6">
        <h2 className="font-display text-2xl font-bold text-white text-center">
          Key Highlights
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {HIGHLIGHTS.map((h, i) => (
            <div
              key={i}
              className="gp-card p-5 space-y-3 hover:border-[var(--accent-purple)]/40 transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-[var(--accent-purple)]/15 flex items-center justify-center">
                  <h.icon size={20} className="text-gp-purple" />
                </div>
                <h3 className="font-display text-sm font-bold text-white">
                  {h.title}
                </h3>
              </div>
              <p className="text-sm text-gp-secondary leading-relaxed">
                {h.desc}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Protocol Overview */}
      <div className="gp-card p-8 space-y-4">
        <h2 className="font-display text-xl font-bold text-white">
          Protocol Overview
        </h2>
        <div className="space-y-3 text-sm text-gp-secondary leading-relaxed">
          <p>
            GhostPool is a binary prediction market protocol where users bet on YES/NO outcomes.
            Unlike traditional prediction markets, the distribution between YES and NO pools is
            <span className="text-gp-purple font-semibold"> encrypted using Fhenix FHE</span> —
            meaning no participant can see the current odds or other users&apos; positions.
          </p>
          <p>
            This privacy guarantee eliminates common market manipulation vectors: front-running
            large bets, copy-trading informed participants, and social herding effects. Each
            bettor makes their decision based purely on their own conviction.
          </p>
          <p>
            After a market is resolved by the admin, the encrypted pool totals are decrypted
            on-chain via the CoFHE coprocessor, revealing the final YES/NO split. Winners can
            then claim their proportional share of the total pool.
          </p>
        </div>
      </div>
    </div>
  );
}
