"use client";

import { useState, useMemo } from "react";
import { usePrivy } from "@privy-io/react-auth";
import { useReadContract, useReadContracts } from "wagmi";
import { formatEther } from "viem";
import { GHOSTPOOL_ABI, GHOSTPOOL_ADDRESS, type Market } from "@/lib/contract";
import MarketCard from "@/components/market/MarketCard";
import { playThemeSound } from "@/lib/sounds";

const CATEGORIES = ["All", "CRYPTO", "DEFI", "PRIVACY", "NFT"];
const CATEGORY_EMOJIS: Record<string, string> = {
  All: "\uD83D\uDD25",
  CRYPTO: "\u20BF",
  DEFI: "\uD83C\uDFE6",
  PRIVACY: "\uD83D\uDC7B",
  NFT: "\uD83D\uDDBC\uFE0F",
};

function GhostHero() {
  return (
    <svg
      viewBox="0 0 100 100"
      className="w-20 h-20 sm:w-24 sm:h-24 animate-ghost-float"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M50 8C30 8 14 24 14 44V88L24 78L34 88L44 78L54 88L64 78L74 88L86 78V44C86 24 70 8 50 8Z"
        fill="#7B5EA7"
        opacity="0.9"
      />
      <circle cx="38" cy="40" r="7" fill="white" />
      <circle cx="62" cy="40" r="7" fill="white" />
      <circle cx="38" cy="40" r="3.5" fill="#1a1a2e" />
      <circle cx="62" cy="40" r="3.5" fill="#1a1a2e" />
      <ellipse cx="50" cy="58" rx="8" ry="4" fill="rgba(255,255,255,0.3)" />
    </svg>
  );
}

function SkeletonCard() {
  return (
    <div className="gp-card p-5 space-y-4 animate-pulse">
      <div className="flex justify-between">
        <div className="h-5 w-16 rounded-full bg-[var(--bg-card-hover)]" />
        <div className="h-5 w-14 rounded-full bg-[var(--bg-card-hover)]" />
      </div>
      <div className="h-5 w-3/4 rounded bg-[var(--bg-card-hover)]" />
      <div className="h-8 w-full rounded-lg bg-[var(--bg-card-hover)]" />
      <div className="flex justify-between">
        <div className="h-4 w-24 rounded bg-[var(--bg-card-hover)]" />
        <div className="h-4 w-28 rounded bg-[var(--bg-card-hover)]" />
      </div>
      <div className="h-10 w-full rounded-lg bg-[var(--bg-card-hover)]" />
    </div>
  );
}

export default function Home() {
  const { login, ready, authenticated } = usePrivy();
  const [activeCategory, setActiveCategory] = useState("All");
  const [showSplash, setShowSplash] = useState(() => {
    if (typeof window !== "undefined") {
      return !sessionStorage.getItem("gp_entered");
    }
    return true;
  });

  const handleEnter = () => {
    sessionStorage.setItem("gp_entered", "1");
    setShowSplash(false);
    playThemeSound();
  };

  // Fetch total markets count
  const { data: totalMarketsRaw } = useReadContract({
    address: GHOSTPOOL_ADDRESS,
    abi: GHOSTPOOL_ABI,
    functionName: "totalMarkets",
    query: { refetchInterval: 5000 },
  });
  const totalMarkets = Number(totalMarketsRaw ?? 0n);

  // Build contract calls for all markets
  const marketContracts = useMemo(() => {
    const calls: { address: `0x${string}`; abi: typeof GHOSTPOOL_ABI; functionName: "getMarket" | "getOdds"; args: [bigint] }[] = [];
    for (let i = 0; i < totalMarkets; i++) {
      calls.push({
        address: GHOSTPOOL_ADDRESS,
        abi: GHOSTPOOL_ABI,
        functionName: "getMarket",
        args: [BigInt(i)],
      });
      calls.push({
        address: GHOSTPOOL_ADDRESS,
        abi: GHOSTPOOL_ABI,
        functionName: "getOdds",
        args: [BigInt(i)],
      });
    }
    return calls;
  }, [totalMarkets]);

  const { data: marketData, isLoading } = useReadContracts({
    contracts: marketContracts,
    query: { refetchInterval: 5000, enabled: totalMarkets > 0 },
  });

  // Parse markets and odds
  const markets: { market: Market; yesOddsBps: bigint; noOddsBps: bigint }[] = useMemo(() => {
    if (!marketData) return [];
    const result: { market: Market; yesOddsBps: bigint; noOddsBps: bigint }[] = [];
    for (let i = 0; i < totalMarkets; i++) {
      const mData = marketData[i * 2];
      const oData = marketData[i * 2 + 1];
      if (mData?.result && oData?.result) {
        const m = mData.result as unknown as Market;
        const odds = oData.result as unknown as [bigint, bigint];
        result.push({
          market: m,
          yesOddsBps: odds[0],
          noOddsBps: odds[1],
        });
      }
    }
    return result;
  }, [marketData, totalMarkets]);

  // Filter by category
  const filtered = activeCategory === "All"
    ? markets
    : markets.filter((m) => m.market.category.toUpperCase() === activeCategory);

  // Stats
  const totalPoolWei = markets.reduce(
    (sum, m) => sum + m.market.yesPool + m.market.noPool,
    0n
  );
  const totalPoolDisplay = parseFloat(formatEther(totalPoolWei)).toFixed(2);
  const liveCount = markets.filter(
    (m) => !m.market.resolved && m.market.deadline > BigInt(Math.floor(Date.now() / 1000))
  ).length;

  if (showSplash) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--bg-main)]">
        <div className="text-center space-y-6 animate-fade-in">
          <div className="flex justify-center">
            <GhostHero />
          </div>
          <h1 className="font-display text-5xl sm:text-6xl font-bold text-white">
            Ghost<span className="text-gp-purple">Pool</span>
          </h1>
          <p className="text-gp-secondary text-lg">
            Private Prediction Markets on <span className="text-gp-cyan">Arbitrum</span>
          </p>
          <button
            onClick={handleEnter}
            className="gp-btn gp-btn-primary text-lg px-10 py-4 animate-pulse"
          >
            \uD83D\uDC7B Enter the Void
          </button>
          <p className="text-xs text-gp-muted">Tap to enable sound</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-12">
      {/* Hero Section */}
      <section className="relative">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-4 max-w-2xl">
            <div className="flex items-center gap-4">
              <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold text-white leading-none">
                Private Prediction Markets on{" "}
                <span className="text-gp-cyan">Arbitrum</span>
              </h1>
              <div className="hidden sm:block">
                <GhostHero />
              </div>
            </div>
            <p className="text-lg text-gp-secondary max-w-lg">
              Bet YES or NO with FHE-powered privacy. Anonymous. On-chain. Encrypted.
            </p>
            {!authenticated && (
              <button
                onClick={login}
                disabled={!ready}
                className="gp-btn gp-btn-primary text-base px-8 py-3.5 disabled:opacity-50"
              >
                \uD83D\uDC7B Connect Wallet & Predict
              </button>
            )}
          </div>
        </div>

        {/* Stats bar */}
        <div className="mt-8 flex flex-wrap gap-3 sm:gap-6">
          {[
            { label: "Markets Live", value: liveCount.toString() },
            { label: "ETH in Pools", value: totalPoolDisplay },
            { label: "Total Markets", value: totalMarkets.toString() },
            { label: "FHE Encrypted", value: "\u2713" },
          ].map((stat) => (
            <div
              key={stat.label}
              className="gp-card px-4 py-2.5 flex items-center gap-2"
            >
              <span className="font-mono text-lg font-bold text-white">
                {stat.value}
              </span>
              <span className="text-xs text-gp-muted uppercase tracking-wider">
                {stat.label}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Filter Pills */}
      <section>
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-4 py-2 rounded-full text-sm font-semibold transition-all ${
                activeCategory === cat
                  ? "bg-[var(--accent-purple)] text-white font-bold"
                  : "bg-[var(--bg-card)] border border-[var(--border)] text-gp-secondary hover:border-[var(--accent-purple)] hover:text-white"
              }`}
            >
              {CATEGORY_EMOJIS[cat]} {cat}
            </button>
          ))}
        </div>
      </section>

      {/* Markets Grid */}
      <section>
        {isLoading && totalMarkets > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 3 }).map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16 gp-card">
            <p className="text-3xl mb-2">\uD83D\uDC7B</p>
            <p className="text-gp-secondary">
              {totalMarkets === 0
                ? "No markets yet. Head to Admin to create one!"
                : "No markets in this category."}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((m) => (
              <MarketCard
                key={m.market.id.toString()}
                market={m.market}
                yesOddsBps={m.yesOddsBps}
                noOddsBps={m.noOddsBps}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
