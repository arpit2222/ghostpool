"use client";

import Link from "next/link";
import { Presentation, Download, ArrowLeft, Ghost, TrendingUp, Users, Globe } from "lucide-react";

const DECK_SECTIONS = [
  {
    icon: Ghost,
    title: "The Problem",
    desc: "Traditional prediction markets expose bet positions publicly, enabling front-running, copy-trading, and herd behavior that distort true market signals.",
  },
  {
    icon: TrendingUp,
    title: "The Solution",
    desc: "GhostPool uses Fully Homomorphic Encryption to keep bet sides encrypted on-chain. Only total pool size is visible — odds stay hidden until resolution.",
  },
  {
    icon: Users,
    title: "Target Market",
    desc: "Crypto-native users, DeFi enthusiasts, and prediction market participants who value privacy and fair market dynamics.",
  },
  {
    icon: Globe,
    title: "Technology",
    desc: "Built on Arbitrum Sepolia with Fhenix CoFHE coprocessor for on-chain encrypted computation. Next.js frontend with Privy wallet integration.",
  },
];

export default function PitchDeckPage() {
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
        <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-[var(--accent-cyan)]/20 border border-[var(--accent-cyan)]/30 mx-auto">
          <Presentation size={40} className="text-gp-cyan" />
        </div>
        <h1 className="font-display text-4xl font-bold text-white">
          GhostPool Pitch Deck
        </h1>
        <p className="text-gp-secondary text-lg max-w-2xl mx-auto">
          Our investor presentation covering the vision, market opportunity, technology stack,
          and roadmap for GhostPool — privacy-first prediction markets powered by FHE.
        </p>
      </div>

      {/* Download Card */}
      <div className="gp-card p-8 text-center space-y-5">
        <div className="flex items-center justify-center gap-3">
          <Presentation size={24} className="text-gp-cyan" />
          <span className="font-display text-lg font-bold text-white">
            GhostPool.pptx
          </span>
        </div>
        <p className="text-sm text-gp-muted">
          Microsoft PowerPoint Presentation &middot; Investor pitch deck
        </p>
        <a
          href="/docs/GhostPool.pptx"
          download
          className="gp-btn gp-btn-primary inline-flex items-center gap-2 px-8 py-3 text-base"
        >
          <Download size={20} />
          Download Pitch Deck
        </a>
      </div>

      {/* Deck Overview */}
      <div className="space-y-6">
        <h2 className="font-display text-2xl font-bold text-white text-center">
          What&apos;s Inside
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {DECK_SECTIONS.map((s, i) => (
            <div
              key={i}
              className="gp-card p-5 space-y-3 hover:border-[var(--accent-cyan)]/40 transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-[var(--accent-cyan)]/15 flex items-center justify-center">
                  <s.icon size={20} className="text-gp-cyan" />
                </div>
                <h3 className="font-display text-sm font-bold text-white">
                  {s.title}
                </h3>
              </div>
              <p className="text-sm text-gp-secondary leading-relaxed">
                {s.desc}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Vision Statement */}
      <div className="gp-card p-8 space-y-4 border-[var(--accent-cyan)]/20">
        <h2 className="font-display text-xl font-bold text-white">
          Our Vision
        </h2>
        <div className="space-y-3 text-sm text-gp-secondary leading-relaxed">
          <p>
            GhostPool aims to become the leading
            <span className="text-gp-cyan font-semibold"> privacy-preserving prediction market </span>
            protocol. By leveraging Fully Homomorphic Encryption, we create markets where
            participants can express their genuine beliefs without fear of exposure or manipulation.
          </p>
          <p>
            Our roadmap includes expansion to multiple chains, integration with decentralized
            oracle networks for automated resolution, and a governance token for community-driven
            market creation and curation.
          </p>
        </div>
      </div>
    </div>
  );
}
