import { defineChain } from 'viem'
import { http, createConfig } from 'wagmi'

// Arbitrum Sepolia Testnet - for GhostPool + Fhenix CoFHE
export const arbitrumSepolia = defineChain({
  id: 421614,
  name: 'Arbitrum Sepolia',
  network: 'arbitrum-sepolia',
  nativeCurrency: {
    decimals: 18,
    name: 'Ether',
    symbol: 'ETH',
  },
  rpcUrls: {
    default: { 
      http: ['https://sepolia-rollup.arbitrum.io/rpc'],
    },
    public: { 
      http: ['https://sepolia-rollup.arbitrum.io/rpc'],
    },
  },
  blockExplorers: {
    default: { 
      name: 'Arbiscan Sepolia', 
      url: 'https://sepolia.arbiscan.io',
    },
  },
  contracts: {
    multicall3: {
      address: '0xcA11bde05977b3631167028862bE2a173976CA11',
      blockCreated: 81930,
    },
  },
  testnet: true,
})


export const wagmiConfig = createConfig({
  chains: [arbitrumSepolia],
  transports: {
    [arbitrumSepolia.id]: http('https://sepolia-rollup.arbitrum.io/rpc', {
      retryCount: 3,
      retryDelay: 1000,
      timeout: 30000,
    }),
  },
})

export const CONTRACT_ADDRESSES = {
  ghostpool: (process.env.NEXT_PUBLIC_GHOSTPOOL_ADDRESS as `0x${string}` | undefined)
    ?? "0x0000000000000000000000000000000000000000",
} as const;
