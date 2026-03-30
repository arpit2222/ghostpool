import { createPublicClient, http } from "viem";
import { arbitrumSepolia } from "@/config/chains";

export const publicTransport = http("https://sepolia-rollup.arbitrum.io/rpc", {
  retryCount: 3,
  retryDelay: 1000,
  timeout: 30_000,
});

export const publicClient = createPublicClient({
  chain: arbitrumSepolia,
  transport: publicTransport,
});
