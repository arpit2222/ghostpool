"use client";

import { use, useMemo, useEffect, useRef } from "react";
import Link from "next/link";
import { useReadContract, useReadContracts, useAccount, useWriteContract } from "wagmi";
import { formatEther } from "viem";
import { GHOSTPOOL_ABI, GHOSTPOOL_ADDRESS, type Market } from "@/lib/contract";
import { useToast } from "@/components/ui/Toast";
import CategoryPill from "@/components/ui/CategoryPill";
import MarketStatusBadge from "@/components/market/MarketStatusBadge";
import MarketTimer from "@/components/market/MarketTimer";
import OddsBar from "@/components/market/OddsBar";
import BetForm from "@/components/market/BetForm";
import PoolBarChart from "@/components/charts/PoolBarChart";
import OddsDonutChart from "@/components/charts/OddsLineChart";
import { playWinSound } from "@/lib/sounds";

interface PageProps {
  params: Promise<{ id: string }>;
}

// Fake recent activity for demo polish
const FAKE_ACTIVITY = [
  { addr: "0xAb12...cD3F", side: "YES" as const, amount: "0.05", time: "2m ago" },
  { addr: "0x7E89...1a2B", side: "NO" as const, amount: "0.1", time: "5m ago" },
  { addr: "0xFf34...9c0D", side: "YES" as const, amount: "0.02", time: "8m ago" },
  { addr: "0x1122...aaBB", side: "NO" as const, amount: "0.03", time: "12m ago" },
  { addr: "0xDe56...78Ef", side: "YES" as const, amount: "0.08", time: "15m ago" },
];

export default function MarketDetailPage({ params }: PageProps) {
  const { id } = use(params);
  const marketId = BigInt(id);
  const { address: userAddress, isConnected } = useAccount();
  const { showToast, dismissAll } = useToast();
  const { writeContract, isPending: claimPending } = useWriteContract();

  // Fetch market data
  const { data: marketRaw, refetch: refetchMarket } = useReadContract({
    address: GHOSTPOOL_ADDRESS,
    abi: GHOSTPOOL_ABI,
    functionName: "getMarket",
    args: [marketId],
    query: { refetchInterval: 5000 },
  });

  // User data: hasBet, getUserBetAmount, claimed
  const userContracts = useMemo(() => {
    if (!userAddress) return [];
    return [
      {
        address: GHOSTPOOL_ADDRESS,
        abi: GHOSTPOOL_ABI,
        functionName: "hasBet" as const,
        args: [marketId, userAddress] as const,
      },
      {
        address: GHOSTPOOL_ADDRESS,
        abi: GHOSTPOOL_ABI,
        functionName: "getUserBetAmount" as const,
        args: [marketId, userAddress] as const,
      },
      {
        address: GHOSTPOOL_ADDRESS,
        abi: GHOSTPOOL_ABI,
        functionName: "claimed" as const,
        args: [marketId, userAddress] as const,
      },
    ];
  }, [userAddress, marketId]);

  const { data: userData, refetch: refetchUser } = useReadContracts({
    contracts: userContracts,
    query: { refetchInterval: 5000, enabled: !!userAddress },
  });

  // Parse getMarket return (tuple of 13 values)
  const market: Market | undefined = useMemo(() => {
    if (!marketRaw) return undefined;
    const raw = marketRaw as unknown as [bigint, string, string, bigint, bigint, boolean, boolean, boolean, bigint, bigint, bigint, bigint, `0x${string}`];
    return {
      id: raw[0], question: raw[1], category: raw[2], deadline: raw[3],
      totalPool: raw[4], resolved: raw[5], outcomeYes: raw[6],
      poolsRevealed: raw[7], revealedYes: raw[8], revealedNo: raw[9],
      minBet: raw[10], maxBet: raw[11], creator: raw[12],
    };
  }, [marketRaw]);

  const userHasBet = (userData?.[0]?.result as unknown as boolean) ?? false;
  const userBetAmount = (userData?.[1]?.result as unknown as bigint) ?? 0n;
  const hasClaimed = (userData?.[2]?.result as unknown as boolean) ?? false;

  const totalPool = market?.totalPool ?? 0n;
  const now = Math.floor(Date.now() / 1000);
  const isLive = !!market && !market.resolved && Number(market.deadline) > now;
  const isClosed = !!market && !market.resolved && Number(market.deadline) <= now;

  // Compute odds from revealed pools (or 50/50 when encrypted)
  let yesOddsBps = 5000n;
  let noOddsBps = 5000n;
  if (market?.poolsRevealed && (market.revealedYes + market.revealedNo) > 0n) {
    const revTotal = market.revealedYes + market.revealedNo;
    yesOddsBps = (market.revealedYes * 10000n) / revTotal;
    noOddsBps = 10000n - yesOddsBps;
  }

  // User win/loss state (only determinable after pools are revealed)
  // With FHE, we can't know user's side on-chain from frontend, but the claim
  // function will revert if user didn't win. We show a generic "claim" button.
  const canClaim = !!market && market.resolved && market.poolsRevealed && userHasBet && !hasClaimed;

  // Play sound once when page loads
  const soundPlayed = useRef(false);
  useEffect(() => {
    if (soundPlayed.current || !market) return;
    if (isLive || !userHasBet) {
      playWinSound();
    } else {
      playWinSound();
    }
    soundPlayed.current = true;
  }, [market, isLive, userHasBet]);

  if (!market) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="gp-card p-8 text-center animate-pulse">
          <p className="text-gp-secondary">Loading market...</p>
        </div>
      </div>
    );
  }

  const handleClaim = () => {
    if (!isConnected) return;
    showToast({ type: "loading", message: "Claiming winnings..." });

    writeContract(
      {
        address: GHOSTPOOL_ADDRESS,
        abi: GHOSTPOOL_ABI,
        functionName: "claim",
        args: [marketId],
      },
      {
        onSuccess: () => {
          dismissAll();
          showToast({ type: "success", message: "Winnings claimed! 🎉" });
          refetchUser();
        },
        onError: (error) => {
          dismissAll();
          console.error("Claim error:", error);
          showToast({ type: "error", message: "Failed to claim ❌" });
        },
      }
    );
  };

  const handleRefresh = () => {
    refetchMarket();
    refetchUser();
  };

  return (
    <div className="space-y-6">
      {/* Back link */}
      <Link
        href="/"
        className="inline-flex items-center gap-2 text-sm text-gp-secondary hover:text-white transition-colors"
      >
        ← Back to Wall
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Left Column - 3/5 */}
        <div className="lg:col-span-3 space-y-6">
          {/* Market Info Card */}
          <div className="gp-card p-6 space-y-5">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-3">
                <CategoryPill category={market.category} />
                <MarketStatusBadge resolved={market.resolved} deadline={market.deadline} />
              </div>
              <span className="text-xs font-mono text-gp-muted">
                Market #{market.id.toString()}
              </span>
            </div>

            <h1 className="font-display text-2xl sm:text-3xl font-bold text-white leading-tight">
              {market.question}
            </h1>

            {isLive && (
              <div>
                <p className="text-sm text-gp-secondary mb-1">Betting closes in:</p>
                <MarketTimer deadline={market.deadline} />
              </div>
            )}

            {/* Odds + Pool info */}
            <div className="gp-card p-4 space-y-4 bg-[var(--bg-card-hover)]">
              {market.poolsRevealed ? (
                <>
                  <div className="flex justify-between text-center">
                    <div>
                      <p className="text-2xl font-bold text-gp-green font-display">YES</p>
                      <p className="text-lg font-mono font-bold text-white">
                        {(Number(yesOddsBps) / 100).toFixed(0)}%
                      </p>
                    </div>
                    <div>
                      <p className="text-2xl font-bold text-gp-red font-display">NO</p>
                      <p className="text-lg font-mono font-bold text-white">
                        {(Number(noOddsBps) / 100).toFixed(0)}%
                      </p>
                    </div>
                  </div>
                  <OddsBar yesOddsBps={yesOddsBps} noOddsBps={noOddsBps} />
                  <div className="grid grid-cols-3 gap-2 text-center text-xs">
                    <div>
                      <p className="text-gp-muted">YES Pool</p>
                      <p className="font-mono text-gp-green font-semibold">
                        {parseFloat(formatEther(market.revealedYes)).toFixed(3)} ETH
                      </p>
                    </div>
                    <div>
                      <p className="text-gp-muted">NO Pool</p>
                      <p className="font-mono text-gp-red font-semibold">
                        {parseFloat(formatEther(market.revealedNo)).toFixed(3)} ETH
                      </p>
                    </div>
                    <div>
                      <p className="text-gp-muted">Total</p>
                      <p className="font-mono text-white font-semibold">
                        {parseFloat(formatEther(totalPool)).toFixed(3)} ETH
                      </p>
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <div className="text-center py-4">
                    <p className="text-2xl mb-2">🔒</p>
                    <p className="text-sm font-semibold text-gp-purple">Pool Distribution Encrypted</p>
                    <p className="text-xs text-gp-muted mt-1">YES/NO splits hidden via Fhenix FHE until resolution</p>
                  </div>
                  <div className="grid grid-cols-1 gap-2 text-center text-xs">
                    <div>
                      <p className="text-gp-muted">Total Pool</p>
                      <p className="font-mono text-white font-semibold">
                        {parseFloat(formatEther(totalPool)).toFixed(3)} ETH
                      </p>
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* User position */}
            {isConnected && userHasBet && (
              <div className="p-3 rounded-lg bg-[var(--primary)]/10 border border-[var(--primary-light)]/20">
                <p className="text-sm text-gp-secondary">
                  Your bet:{" "}
                  <span className="text-gp-purple font-mono font-semibold">
                    {parseFloat(formatEther(userBetAmount)).toFixed(4)} ETH
                  </span>
                  {" "}
                  <span className="text-xs text-gp-muted">(side encrypted 🔒)</span>
                </p>
              </div>
            )}

            {/* Claim button — user tries to claim, contract verifies if they won */}
            {canClaim && (
              <div className="p-4 rounded-lg bg-[var(--accent-green)]/10 border border-[var(--accent-green)]/30 space-y-3">
                <p className="text-lg font-display font-bold text-gp-green">
                  🎉 Market resolved — try claiming your winnings!
                </p>
                <button
                  onClick={handleClaim}
                  disabled={claimPending}
                  className="gp-btn gp-btn-green w-full disabled:opacity-50"
                >
                  {claimPending ? "Claiming..." : "🎉 CLAIM WINNINGS"}
                </button>
              </div>
            )}

            {hasClaimed && (
              <div className="p-4 rounded-lg bg-[var(--accent-green)]/10 border border-[var(--accent-green)]/30">
                <p className="text-sm font-semibold text-gp-green">
                  ✓ Winnings claimed
                </p>
              </div>
            )}

            {market.resolved && userHasBet && !canClaim && !hasClaimed && market.poolsRevealed && (
              <div className="p-4 rounded-lg bg-[var(--bg-card-hover)] border border-[var(--border)]">
                <p className="text-sm text-gp-secondary">
                  Better luck next time 👻
                </p>
              </div>
            )}

            {market.resolved && (
              <div className="p-3 rounded-lg bg-[var(--accent-cyan)]/10 border border-[var(--accent-cyan)]/20">
                <p className="text-sm text-gp-cyan font-semibold">
                  Resolved: {market.outcomeYes ? "YES ✅" : "NO ❌"}
                </p>
              </div>
            )}
          </div>

          {/* Bet Form */}
          {isLive && <BetForm market={market} userHasBet={userHasBet} onBetPlaced={handleRefresh} />}
        </div>

        {/* Right Column - 2/5 */}
        <div className="lg:col-span-2 space-y-6">
          {/* Pool Charts — only show when pools are revealed */}
          {market.poolsRevealed ? (
            <>
              <PoolBarChart yesPool={market.revealedYes} noPool={market.revealedNo} />
              <OddsDonutChart yesPool={market.revealedYes} noPool={market.revealedNo} />
            </>
          ) : (
            <div className="gp-card p-6 text-center">
              <p className="text-3xl mb-3">🔐</p>
              <p className="font-display text-sm font-bold text-gp-purple">Charts Encrypted</p>
              <p className="text-xs text-gp-muted mt-2">
                Pool distribution is hidden via Fhenix FHE.<br/>
                Charts will appear after market resolution & pool reveal.
              </p>
            </div>
          )}

          {/* Recent Activity Feed */}
          <div className="gp-card p-4">
            <h4 className="font-display text-sm font-bold text-gp-secondary uppercase tracking-wider mb-4">
              Recent Activity
            </h4>
            <div className="space-y-3">
              {FAKE_ACTIVITY.map((a, i) => (
                <div
                  key={i}
                  className="flex items-center gap-2 text-xs animate-slide-in-right"
                  style={{ animationDelay: `${i * 100}ms` }}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      a.side === "YES" ? "bg-[var(--accent-green)]" : "bg-[var(--accent-red)]"
                    }`}
                  />
                  <span className="font-mono text-gp-muted">{a.addr}</span>
                  <span className="text-gp-secondary">
                    bet {a.amount} ETH on{" "}
                    <span
                      className={
                        a.side === "YES" ? "text-gp-green font-semibold" : "text-gp-red font-semibold"
                      }
                    >
                      {a.side}
                    </span>
                  </span>
                  <span className="ml-auto text-gp-muted">{a.time}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
