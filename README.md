# GhostPool — Privacy-First Prediction Markets on Arbitrum

> Bet YES or NO on crypto events. Private. On-chain. Encrypted.

GhostPool is a privacy-first binary prediction market dApp built on **Arbitrum Sepolia Testnet**, powered by **Fhenix CoFHE** (Fully Homomorphic Encryption). Users place encrypted bets on crypto, DeFi, privacy, and NFT events — all settled on-chain.

---

## Features

- **Binary YES/NO Markets** — Simple prediction markets with real-time odds
- **On-Chain Settlement** — Bets, resolutions, and payouts on Arbitrum Sepolia
- **FHE Privacy** — Bet amounts encrypted via Fhenix CoFHE (in development)
- **One Bet Per User** — Each user can only place one bet per market
- **Admin Early Resolution** — Admin can resolve markets before the deadline
- **Proportional Payouts** — Winners receive their share of the total pool
- **Real-Time Odds** — Live odds with bar and donut charts
- **Wallet Integration** — MetaMask via Privy for seamless UX
- **Responsive UI** — Dark mode with ambient background and animations

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 16, React 19, TypeScript, Tailwind CSS |
| Blockchain | Arbitrum Sepolia Testnet (Chain ID: 421614) |
| Smart Contract | Solidity 0.8.24 |
| Privacy | Fhenix CoFHE (FHE Coprocessor) |
| Wallet | Privy + wagmi v3 + viem |
| Charts | Recharts |
| Deployment | Vercel |

---

## Smart Contract

- **Address:** Set via `NEXT_PUBLIC_GHOSTPOOL_ADDRESS` env variable
- **Chain:** Arbitrum Sepolia (RPC: `https://sepolia-rollup.arbitrum.io/rpc`)
- **Source:** [`src/hooks/GhostPool.sol`](src/hooks/GhostPool.sol)

### Key Functions

| Function | Access | Description |
|---|---|---|
| `createMarket()` | Admin | Create a new YES/NO market |
| `resolveMarket()` | Admin | Resolve a market (can be done before deadline) |
| `betYes()` / `betNo()` | Public | Place a bet (one per user per market) |
| `claim()` | Public | Winners withdraw proportional payout |
| `setAdmin()` | Admin | Transfer admin role |

---

## Admin Panel

Navigate to `/admin` and enter the password to access the admin dashboard.

From the admin panel you can:
- Create new prediction markets
- Resolve markets (YES/NO outcome)
- Run Chaos Mode (bulk test bets)

---

## Getting Started

### Prerequisites

- Node.js 18+
- pnpm
- MetaMask wallet with Arbitrum Sepolia configured

### Arbitrum Sepolia Network Config

| Field | Value |
|---|---|
| Network Name | Arbitrum Sepolia |
| RPC URL | `https://sepolia-rollup.arbitrum.io/rpc` |
| Chain ID | `421614` |
| Currency | ETH |
| Explorer | `https://sepolia.arbiscan.io` |

### Install & Run

```bash
# Clone the repo
git clone https://github.com/arpit2222/ghostpool.git
cd ghostpool

# Install dependencies
pnpm install

# Set up environment variables
cp .env.local.example .env.local
# Add your NEXT_PUBLIC_PRIVY_APP_ID and NEXT_PUBLIC_GHOSTPOOL_ADDRESS

# Run dev server
pnpm dev
```

### Environment Variables

| Variable | Description |
|---|---|
| `NEXT_PUBLIC_PRIVY_APP_ID` | Privy app ID for wallet auth |
| `NEXT_PUBLIC_GHOSTPOOL_ADDRESS` | Deployed GhostPool contract address |
| `NEXT_PUBLIC_SITE_URL` | Site URL for metadata |

---

## Project Structure

```
src/
├── app/
│   ├── page.tsx              # Home — market listing + splash screen
│   ├── market/[id]/page.tsx  # Market detail — bet, odds, claim
│   ├── about/page.tsx        # About GhostPool
│   └── admin/page.tsx        # Admin panel — create & resolve markets
├── components/
│   ├── admin/                # AdminCreateMarketForm, AdminResolveList, ChaosMode
│   ├── market/               # BetForm, MarketCard, charts
│   ├── layout/               # Navbar, AppShell, StadiumBackground
│   └── ui/                   # Toast, CategoryPill
├── lib/
│   ├── contract.ts           # ABI + contract address
│   ├── ghostpoolutils.ts     # Payout estimation + utilities
│   └── sounds.ts             # Audio feedback utility
├── config/chains.ts          # Arbitrum Sepolia chain config
├── providers/Providers.tsx   # Privy + wagmi + React Query
└── hooks/GhostPool.sol       # Smart contract source
```

---

## How It Works

1. **User connects wallet** via Privy (MetaMask)
2. **Browse markets** on the home page — filter by category
3. **Place a bet** — choose YES or NO, pick an amount in ETH (one bet per market)
4. **Admin resolves** — sets the outcome when the event concludes
5. **Winners claim** — proportional payout from the total pool

---

## Privacy Roadmap (Fhenix CoFHE)

- Encrypt bet amounts using FHE so positions remain hidden until resolution
- Prevent front-running and MEV extraction
- Decentralized oracle resolution via trustless data feeds
