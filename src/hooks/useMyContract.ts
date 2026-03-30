"use client";

import React from "react";
import { useAccount, useReadContracts } from "wagmi";
import { useWallets } from "@privy-io/react-auth";
import { useSetActiveWallet } from "@privy-io/wagmi";
import { encodeFunctionData, type Abi, type Address } from "viem";
import ABI from "@/lib/contract/abi.json";
import { CONTRACT_ADDRESSES } from "@/config/chains";
import { publicClient } from "@/lib/viem";

const ARBITRUM_SEPOLIA_CHAIN_HEX = "0x66eee";
const GHOSTPOOL_CONTRACT_ABI = ABI as Abi;

function decodeContractError(error: unknown): string {
  const message = String((error as { message?: string })?.message ?? error ?? "");
  if (message.includes("user rejected") || message.includes("User rejected")) {
    return "Transaction was cancelled.";
  }
  if (message.includes("insufficient funds")) {
    return "Insufficient ETH for gas.";
  }
  if (message.includes("execution reverted")) {
    return "Transaction reverted by contract.";
  }
  return "Transaction failed. Please try again.";
}

async function ensureArbitrumSepolia(provider: {
  request: (args: { method: string; params?: unknown[] }) => Promise<unknown>;
}) {
  try {
    await provider.request({
      method: "wallet_switchEthereumChain",
      params: [{ chainId: ARBITRUM_SEPOLIA_CHAIN_HEX }],
    });
  } catch (switchError) {
    const code = (switchError as { code?: number })?.code;
    if (code !== 4902) throw switchError;

    await provider.request({
      method: "wallet_addEthereumChain",
      params: [
        {
          chainId: ARBITRUM_SEPOLIA_CHAIN_HEX,
          chainName: "Arbitrum Sepolia",
          nativeCurrency: { name: "Ether", symbol: "ETH", decimals: 18 },
          rpcUrls: ["https://sepolia-rollup.arbitrum.io/rpc"],
          blockExplorerUrls: ["https://sepolia.arbiscan.io"],
        },
      ],
    });
  }
}

export function useGhostPoolContract() {
  const { address } = useAccount();
  const { wallets } = useWallets();
  const { setActiveWallet } = useSetActiveWallet();
  const contractAddress = CONTRACT_ADDRESSES.ghostpool;

  const embeddedWallet = wallets.find((wallet) => wallet.walletClientType === "privy");
  const embeddedAddress = embeddedWallet?.address as Address | undefined;
  const connectedAddress = (embeddedAddress || address) as Address | undefined;

  const [isPending, setIsPending] = React.useState(false);
  const [actionError, setActionError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!embeddedWallet || address === embeddedAddress) return;
    setActiveWallet(embeddedWallet).catch(() => {
      // no-op: wallet can already be active
    });
  }, [embeddedWallet, address, embeddedAddress, setActiveWallet]);

  const contracts: any[] = [
    {
      address: contractAddress,
      abi: GHOSTPOOL_CONTRACT_ABI,
      functionName: "totalMarkets",
    },
    ...(connectedAddress
      ? [
          {
            address: contractAddress,
            abi: GHOSTPOOL_CONTRACT_ABI,
            functionName: "totalMarkets",
            account: connectedAddress,
          },
          {
            address: contractAddress,
            abi: GHOSTPOOL_CONTRACT_ABI,
            functionName: "totalMarkets",
            args: [],
          },
        ]
      : []),
  ];

  const { data, isLoading, refetch } = useReadContracts({
    contracts,
  });

  const totalMarkets = (data?.[0]?.result as bigint | undefined) ?? 0n;
  const marketsAlt1 = (data?.[1]?.result as bigint | undefined) ?? 0n;
  const marketsAlt2 = (data?.[2]?.result as bigint | undefined) ?? 0n;

  const sendTransaction = React.useCallback(async () => {
    if (!embeddedWallet || !embeddedAddress) {
      throw new Error("Wallet not connected.");
    }

    setIsPending(true);
    setActionError(null);

    try {
      const provider = await embeddedWallet.getEthereumProvider();
      await ensureArbitrumSepolia(provider);

      const txData = encodeFunctionData({
        abi: GHOSTPOOL_CONTRACT_ABI,
        functionName: "totalMarkets",
      });

      const txHash = await provider.request({
        method: "eth_sendTransaction",
        params: [
          {
            from: embeddedAddress,
            to: contractAddress,
            data: txData,
            value: "0x0",
          },
        ],
      });

      const hash = txHash as `0x${string}`;
      await publicClient.waitForTransactionReceipt({ hash, timeout: 60_000 });
      await refetch();
      return hash;
    } catch (error) {
      const message = decodeContractError(error);
      setActionError(message);
      throw new Error(message);
    } finally {
      setIsPending(false);
    }
  }, [embeddedWallet, embeddedAddress, contractAddress, refetch]);

  return {
    contractAddress,
    connectedAddress,
    totalMarkets,
    marketsAlt1,
    marketsAlt2,
    isLoading,
    isPending,
    actionError,
    refetch,
    sendTransaction,
  };
}
