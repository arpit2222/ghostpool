"use client";

import { useState } from "react";
import { parseEther } from "viem";
import { useAccount, useWriteContract, useWaitForTransactionReceipt } from "wagmi";
import { useToast } from "@/components/ui/Toast";
import { GHOSTPOOL_ABI, GHOSTPOOL_ADDRESS } from "@/lib/contract";

const MARKET_TEMPLATES = [
  { question: "Will ETH break $5000 this quarter?", category: "CRYPTO" },
  { question: "Will Arbitrum TVL exceed $20B this month?", category: "DEFI" },
  { question: "Will Fhenix CoFHE launch mainnet before Q3 2025?", category: "PRIVACY" },
  { question: "Will Bored Apes floor price recover above 30 ETH?", category: "NFT" },
  { question: "Will BTC dominance drop below 50% this week?", category: "CRYPTO" },
];

const CATEGORIES = ["CRYPTO", "DEFI", "PRIVACY", "NFT"];

export default function AdminCreateMarketForm({ onCreated }: { onCreated?: () => void }) {
  const { address, isConnected } = useAccount();
  const { showToast, dismissAll } = useToast();
  const [question, setQuestion] = useState("");
  const [category, setCategory] = useState("CRYPTO");
  const [deadline, setDeadline] = useState("");
  const [minBet, setMinBet] = useState("0.001");
  const [maxBet, setMaxBet] = useState("1.0");

  const { writeContract, isPending, data: txHash } = useWriteContract();

  useWaitForTransactionReceipt({
    hash: txHash,
    query: {
      enabled: !!txHash,
    },
  });

  const handleTemplate = (t: typeof MARKET_TEMPLATES[number]) => {
    setQuestion(t.question);
    setCategory(t.category);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isConnected || !address) {
      showToast({ type: "error", message: "Connect MetaMask admin wallet first" });
      return;
    }
    if (!question || !deadline) {
      showToast({ type: "error", message: "Fill in all fields" });
      return;
    }

    showToast({ type: "loading", message: "Creating market..." });

    const deadlineUnix = BigInt(Math.floor(new Date(deadline).getTime() / 1000));

    writeContract(
      {
        address: GHOSTPOOL_ADDRESS,
        abi: GHOSTPOOL_ABI,
        functionName: "createMarket",
        args: [question, category, deadlineUnix, parseEther(minBet), parseEther(maxBet)],
      },
      {
        onSuccess: () => {
          dismissAll();
          showToast({ type: "success", message: "Market created! 🎉" });
          setQuestion("");
          setDeadline("");
          onCreated?.();
        },
        onError: (error) => {
          dismissAll();
          const msg = error.message ?? "";
          if (msg.includes("User rejected") || msg.includes("user rejected")) {
            showToast({ type: "error", message: "Transaction cancelled" });
          } else {
            console.error("createMarket error:", error);
            showToast({ type: "error", message: "Failed to create market ❌" });
          }
        },
      }
    );
  };

  return (
    <div className="gp-card p-6 space-y-5">
      <h3 className="font-display text-lg font-bold text-white uppercase tracking-wider border-b border-[var(--border)] pb-3">
        Create New Market
      </h3>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm text-gp-secondary mb-1">Question</label>
          <input
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            className="gp-input"
            placeholder="Will ETH break $5000 this quarter?"
          />
        </div>

        <div>
          <label className="block text-sm text-gp-secondary mb-1">Category</label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="gp-input"
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm text-gp-secondary mb-1">Deadline</label>
          <input
            type="datetime-local"
            value={deadline}
            onChange={(e) => setDeadline(e.target.value)}
            className="gp-input"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-sm text-gp-secondary mb-1">Min Bet (ETH)</label>
            <input
              type="number"
              step="0.001"
              value={minBet}
              onChange={(e) => setMinBet(e.target.value)}
              className="gp-input font-mono"
            />
          </div>
          <div>
            <label className="block text-sm text-gp-secondary mb-1">Max Bet (ETH)</label>
            <input
              type="number"
              step="0.1"
              value={maxBet}
              onChange={(e) => setMaxBet(e.target.value)}
              className="gp-input font-mono"
            />
          </div>
        </div>

        {/* Quick Templates */}
        <div>
          <p className="text-xs text-gp-muted mb-2 uppercase tracking-wider">
            Quick Templates:
          </p>
          <div className="flex flex-wrap gap-2">
            {MARKET_TEMPLATES.map((t, i) => (
              <button
                key={i}
                type="button"
                onClick={() => handleTemplate(t)}
                className="px-3 py-1.5 text-xs rounded-lg bg-[var(--bg-card-hover)] border border-[var(--border)] text-gp-secondary hover:border-[var(--accent-purple)] hover:text-gp-purple transition-colors"
              >
                {t.question.length > 30 ? t.question.slice(0, 30) + "..." : t.question}
              </button>
            ))}
          </div>
        </div>

        <button
          type="submit"
          disabled={isPending}
          className="gp-btn gp-btn-primary w-full disabled:opacity-50"
        >
          {isPending ? "Creating..." : "👻 CREATE MARKET"}
        </button>
      </form>
    </div>
  );
}
