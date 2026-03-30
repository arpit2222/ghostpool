"use client";

import Link from "next/link";
import { formatEther } from "viem";
import type { Market } from "@/lib/contract";
import CategoryPill from "@/components/ui/CategoryPill";
import MarketStatusBadge from "@/components/market/MarketStatusBadge";
import OddsBar from "@/components/market/OddsBar";
import MarketTimer from "@/components/market/MarketTimer";

interface MarketCardProps {
  market: Market;
}

export default function MarketCard({ market }: MarketCardProps) {
  const poolDisplay = parseFloat(formatEther(market.totalPool)).toFixed(2);
  const now = BigInt(Math.floor(Date.now() / 1000));
  const isLive = !market.resolved && market.deadline > now;

  // Compute odds from revealed pools, or show 50/50 (encrypted)
  let yesOddsBps = 5000n;
  let noOddsBps = 5000n;
  if (market.poolsRevealed && (market.revealedYes + market.revealedNo) > 0n) {
    const total = market.revealedYes + market.revealedNo;
    yesOddsBps = (market.revealedYes * 10000n) / total;
    noOddsBps = 10000n - yesOddsBps;
  }

  return (
    <div
      className={`gp-card gp-card-hover p-5 flex flex-col gap-4 ${
        isLive ? "animate-live-pulse" : ""
      }`}
    >
      {/* Top row: category + status */}
      <div className="flex items-center justify-between">
        <CategoryPill category={market.category} />
        <MarketStatusBadge resolved={market.resolved} deadline={market.deadline} />
      </div>

      {/* Question */}
      <h3 className="font-display text-lg font-bold leading-tight text-white">
        {market.question}
      </h3>

      {/* Odds Bar — encrypted until pools revealed */}
      {market.poolsRevealed ? (
        <OddsBar yesOddsBps={yesOddsBps} noOddsBps={noOddsBps} />
      ) : (
        <div className="w-full h-8 rounded-lg bg-[var(--bg-card-hover)] flex items-center justify-center">
          <span className="text-xs font-semibold text-gp-purple">🔒 Odds Encrypted (FHE)</span>
        </div>
      )}

      {/* Pool + Timer */}
      <div className="flex items-center justify-between text-sm">
        <span className="font-mono text-gp-secondary">
          Pool: {poolDisplay} ETH
        </span>
        <MarketTimer deadline={market.deadline} />
      </div>

      {/* CTA */}
      <Link
        href={`/market/${market.id.toString()}`}
        className="gp-btn gp-btn-primary w-full text-center text-sm"
      >
        View & Bet →
      </Link>
    </div>
  );
}
