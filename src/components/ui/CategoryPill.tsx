"use client";

interface CategoryPillProps {
  category: string;
  className?: string;
}

const CATEGORY_CONFIG: Record<string, { emoji: string; bg: string; text: string }> = {
  DEFI: { emoji: "�", bg: "bg-[var(--accent-green)]/20", text: "text-green-400" },
  PRIVACY: { emoji: "👻", bg: "bg-[var(--accent-purple)]/20", text: "text-purple-400" },
  CRYPTO: { emoji: "₿", bg: "bg-[var(--accent-cyan)]/20", text: "text-cyan-400" },
  NFT: { emoji: "🖼\uFE0F", bg: "bg-[var(--accent-yellow)]/20", text: "text-yellow-400" },
  MEMES: { emoji: "🐸", bg: "bg-purple-500/20", text: "text-purple-300" },
};

export default function CategoryPill({ category, className = "" }: CategoryPillProps) {
  const upper = category.toUpperCase();
  const config = CATEGORY_CONFIG[upper] || {
    emoji: "📌",
    bg: "bg-[var(--primary)]/20",
    text: "text-gp-secondary",
  };

  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold uppercase tracking-wider ${config.bg} ${config.text} ${className}`}
    >
      <span>{config.emoji}</span>
      {upper}
    </span>
  );
}
