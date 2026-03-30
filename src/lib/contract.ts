export const GHOSTPOOL_ADDRESS = (process.env.NEXT_PUBLIC_GHOSTPOOL_ADDRESS ?? "0x0000000000000000000000000000000000000000") as `0x${string}`;

export const GHOSTPOOL_ABI = [
  // createMarket (admin only)
  {
    name: "createMarket",
    type: "function",
    stateMutability: "nonpayable",
    inputs: [
      { name: "question", type: "string" },
      { name: "category", type: "string" },
      { name: "deadline", type: "uint256" },
      { name: "minBet", type: "uint256" },
      { name: "maxBet", type: "uint256" },
    ],
    outputs: [{ type: "uint256" }],
  },
  // placeBet — encrypted side (InEuint8 tuple)
  {
    name: "placeBet",
    type: "function",
    stateMutability: "payable",
    inputs: [
      { name: "marketId", type: "uint256" },
      {
        name: "encryptedSide",
        type: "tuple",
        components: [
          { name: "ctHash", type: "uint256" },
          { name: "securityZone", type: "uint8" },
          { name: "utype", type: "uint8" },
          { name: "signature", type: "bytes" },
        ],
      },
    ],
    outputs: [],
  },
  // resolveMarket (admin only)
  {
    name: "resolveMarket",
    type: "function",
    stateMutability: "nonpayable",
    inputs: [
      { name: "marketId", type: "uint256" },
      { name: "outcomeYes", type: "bool" },
    ],
    outputs: [],
  },
  // revealPools — decrypt-with-proof pattern
  {
    name: "revealPools",
    type: "function",
    stateMutability: "nonpayable",
    inputs: [
      { name: "marketId", type: "uint256" },
      { name: "decYes", type: "uint64" },
      { name: "yesSig", type: "bytes" },
      { name: "decNo", type: "uint64" },
      { name: "noSig", type: "bytes" },
    ],
    outputs: [],
  },
  // claim
  {
    name: "claim",
    type: "function",
    stateMutability: "nonpayable",
    inputs: [{ name: "marketId", type: "uint256" }],
    outputs: [],
  },
  // getMarket
  {
    name: "getMarket",
    type: "function",
    stateMutability: "view",
    inputs: [{ name: "marketId", type: "uint256" }],
    outputs: [
      { name: "id", type: "uint256" },
      { name: "question", type: "string" },
      { name: "category", type: "string" },
      { name: "deadline", type: "uint256" },
      { name: "totalPool", type: "uint256" },
      { name: "resolved", type: "bool" },
      { name: "outcomeYes", type: "bool" },
      { name: "poolsRevealed", type: "bool" },
      { name: "revealedYes", type: "uint256" },
      { name: "revealedNo", type: "uint256" },
      { name: "minBet", type: "uint256" },
      { name: "maxBet", type: "uint256" },
      { name: "creator", type: "address" },
    ],
  },
  // getUserBetAmount
  {
    name: "getUserBetAmount",
    type: "function",
    stateMutability: "view",
    inputs: [
      { name: "marketId", type: "uint256" },
      { name: "user", type: "address" },
    ],
    outputs: [{ type: "uint256" }],
  },
  // totalMarkets
  {
    name: "totalMarkets",
    type: "function",
    stateMutability: "view",
    inputs: [],
    outputs: [{ type: "uint256" }],
  },
  // claimed
  {
    name: "claimed",
    type: "function",
    stateMutability: "view",
    inputs: [
      { name: "marketId", type: "uint256" },
      { name: "user", type: "address" },
    ],
    outputs: [{ type: "bool" }],
  },
  // hasBet
  {
    name: "hasBet",
    type: "function",
    stateMutability: "view",
    inputs: [
      { name: "marketId", type: "uint256" },
      { name: "user", type: "address" },
    ],
    outputs: [{ type: "bool" }],
  },
  // admin
  {
    name: "admin",
    type: "function",
    stateMutability: "view",
    inputs: [],
    outputs: [{ type: "address" }],
  },
  // setAdmin
  {
    name: "setAdmin",
    type: "function",
    stateMutability: "nonpayable",
    inputs: [{ name: "newAdmin", type: "address" }],
    outputs: [],
  },
  // Events
  {
    name: "MarketCreated",
    type: "event",
    inputs: [
      { name: "id", type: "uint256", indexed: true },
      { name: "question", type: "string", indexed: false },
      { name: "category", type: "string", indexed: false },
      { name: "deadline", type: "uint256", indexed: false },
      { name: "minBet", type: "uint256", indexed: false },
      { name: "maxBet", type: "uint256", indexed: false },
    ],
  },
  {
    name: "BetPlaced",
    type: "event",
    inputs: [
      { name: "marketId", type: "uint256", indexed: true },
      { name: "user", type: "address", indexed: true },
      { name: "amount", type: "uint256", indexed: false },
    ],
  },
  {
    name: "MarketResolved",
    type: "event",
    inputs: [
      { name: "marketId", type: "uint256", indexed: true },
      { name: "outcomeYes", type: "bool", indexed: false },
    ],
  },
  {
    name: "PoolsRevealed",
    type: "event",
    inputs: [
      { name: "marketId", type: "uint256", indexed: true },
      { name: "yesPool", type: "uint256", indexed: false },
      { name: "noPool", type: "uint256", indexed: false },
    ],
  },
  {
    name: "WinningsClaimed",
    type: "event",
    inputs: [
      { name: "marketId", type: "uint256", indexed: true },
      { name: "user", type: "address", indexed: true },
      { name: "amount", type: "uint256", indexed: false },
    ],
  },
] as const;

// Market type reflecting the new FHE contract's getMarket return values
export interface Market {
  id: bigint;
  question: string;
  category: string;
  deadline: bigint;
  totalPool: bigint;        // plaintext sum of all bets
  resolved: boolean;
  outcomeYes: boolean;
  poolsRevealed: boolean;   // true after decrypt-with-proof
  revealedYes: bigint;      // decrypted YES pool (0 until revealed)
  revealedNo: bigint;       // decrypted NO pool (0 until revealed)
  minBet: bigint;
  maxBet: bigint;
  creator: `0x${string}`;
}

// Encrypted input struct for placeBet (matches InEuint8 from FHE.sol)
export interface EncryptedSideInput {
  ctHash: bigint;
  securityZone: number;
  utype: number;
  signature: `0x${string}`;
}
