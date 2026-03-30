"use client";

export default function AboutPage() {
  return (
    <div className="max-w-4xl mx-auto space-y-16">
      {/* Hero */}
      <section className="text-center space-y-4">
        <h1 className="font-display text-5xl sm:text-6xl font-bold text-white">
          GHOSTPOOL
        </h1>
        <p className="text-xl text-gp-secondary">
          Privacy-First Prediction Markets on{" "}
          <span className="text-gp-cyan font-semibold">Arbitrum</span>
        </p>
        <p className="text-sm text-gp-muted">
          Powered by Fhenix CoFHE · Fully Homomorphic Encryption
        </p>
      </section>

      {/* What is GhostPool? */}
      <section className="space-y-4">
        <h2 className="font-display text-2xl font-bold text-white">
          What is GhostPool?
        </h2>
        <div className="gp-card p-6 flex flex-col md:flex-row gap-6">
          <div className="flex-1">
            <p className="text-gp-secondary leading-relaxed">
              GhostPool is a privacy-first decentralized prediction market where
              anyone can place YES/NO bets on crypto, DeFi, and privacy events.
              Bets are encrypted using Fhenix CoFHE (Fully Homomorphic Encryption),
              keeping your position hidden until resolution. Odds update in
              real-time. Winners claim their share of the pool. Everything runs
              on Arbitrum Sepolia.
            </p>
          </div>
          <div className="flex items-center justify-center">
            <span className="text-7xl animate-ghost-float">👻</span>
          </div>
        </div>
      </section>

      {/* Why GhostPool? */}
      <section className="space-y-4">
        <h2 className="font-display text-2xl font-bold text-white">
          Why GhostPool?
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            {
              icon: "🔒",
              title: "FHE Privacy",
              desc: "Bets encrypted with Fhenix CoFHE — no one sees your position",
            },
            {
              icon: "⚡",
              title: "Arbitrum L2",
              desc: "Low fees and fast finality on Arbitrum Sepolia",
            },
            {
              icon: "�️",
              title: "Trustless",
              desc: "100% on-chain logic, no centralized backend",
            },
          ].map((card) => (
            <div
              key={card.title}
              className="gp-card p-6 text-center space-y-3 gp-card-hover"
            >
              <span className="text-4xl">{card.icon}</span>
              <h3 className="font-display text-xl font-bold text-white">
                {card.title}
              </h3>
              <p className="text-sm text-gp-secondary">{card.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How It Works */}
      <section className="space-y-4">
        <h2 className="font-display text-2xl font-bold text-white">
          How It Works
        </h2>
        <div className="gp-card p-6">
          <div className="space-y-6">
            {[
              { step: 1, text: "Connect your wallet (Arbitrum Sepolia)" },
              { step: 2, text: "Browse live prediction markets" },
              { step: 3, text: "Place YES or NO bet with ETH (encrypted via FHE)" },
              { step: 4, text: "Watch odds update live as others bet" },
              { step: 5, text: "Admin resolves market after event ends (oracle)" },
              { step: 6, text: "Winners claim proportional share of total pool" },
            ].map((item) => (
              <div key={item.step} className="flex items-start gap-4">
                <div className="flex-shrink-0 w-10 h-10 rounded-full bg-[var(--primary)] flex items-center justify-center">
                  <span className="font-display text-lg font-bold text-white">
                    {item.step}
                  </span>
                </div>
                <p className="text-gp-secondary pt-2">{item.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* The Tech */}
      <section className="space-y-4">
        <h2 className="font-display text-2xl font-bold text-white">
          The Tech
        </h2>
        <div className="gp-card p-6 space-y-3">
          {[
            { label: "Smart Contract", value: "GhostPool.sol on Arbitrum Sepolia (Solidity 0.8.24)" },
            { label: "Frontend", value: "Next.js 16 + wagmi v3 + Tailwind CSS" },
            { label: "Chain", value: "Arbitrum Sepolia Testnet (Chain ID: 421614)" },
            { label: "Privacy", value: "Fhenix CoFHE — Fully Homomorphic Encryption" },
            { label: "Oracle", value: "Admin wallet → Data API (production)" },
            { label: "No backend", value: "100% on-chain logic" },
          ].map((item) => (
            <div key={item.label} className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-4">
              <span className="font-mono text-sm text-gp-cyan font-semibold min-w-[140px]">
                {item.label}:
              </span>
              <span className="text-sm text-gp-secondary">{item.value}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Production Vision */}
      <section className="space-y-4">
        <h2 className="font-display text-2xl font-bold text-white">
          Production Vision
        </h2>
        <div className="gp-card p-6">
          <p className="text-gp-secondary leading-relaxed italic">
            &ldquo;In production, GhostPool will leverage Fhenix CoFHE to keep
            all bet amounts fully encrypted on-chain, preventing front-running
            and MEV extraction. Markets would be resolved by decentralized oracle
            networks. The{" "}
            <code className="font-mono text-gp-cyan text-sm">resolveMarket</code>{" "}
            function transitions to a trustless data feed. GhostPool aims to be
            the gold standard for privacy-preserving prediction markets on
            Arbitrum.&rdquo;
          </p>
        </div>
      </section>

      {/* Footer spacer */}
      <div className="h-16" />
    </div>
  );
}
