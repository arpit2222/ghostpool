import type { EncryptedSideInput } from "@/lib/contract";

// Flag: set to true when @cofhe/sdk is installed and CoFHE coprocessor is live
const USE_REAL_FHE = false;

/**
 * Encrypt a bet side value (0 = YES, 1 = NO) into an InEuint8 struct
 * for the GhostPool.placeBet function.
 *
 * When USE_REAL_FHE is true and @cofhe/sdk is installed, this uses the real
 * CoFHE encryption pipeline:
 *   import { createCofheConfig, createCofheClient } from '@cofhe/sdk/web';
 *   import { Encryptable } from '@cofhe/sdk';
 *   const [encrypted] = await client.encryptInputs([Encryptable.uint8(sideValue)]).execute();
 *
 * For testnet/mock deployment, we construct a mock InEuint8 struct that the
 * cofhe-mock-contracts accept. The mock contracts treat the ctHash as the
 * plaintext value directly.
 */
export async function encryptSide(sideValue: number): Promise<EncryptedSideInput> {
  // Validate input
  if (sideValue !== 0 && sideValue !== 1) {
    throw new Error("Side must be 0 (YES) or 1 (NO)");
  }

  if (USE_REAL_FHE) {
    // Real CoFHE encryption — requires @cofhe/sdk to be installed
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const loadModule = (m: string) => Function("m", "return import(m)")(m);
    const cofheSdk = await loadModule("@cofhe/sdk/web");
    const cofheCore = await loadModule("@cofhe/sdk");
    const cofheChains = await loadModule("@cofhe/sdk/chains");

    const config = cofheSdk.createCofheConfig({
      supportedChains: [cofheChains.chains.arbitrumSepolia],
    });

    const client = cofheSdk.createCofheClient(config);

    const [encrypted] = await client
      .encryptInputs([cofheCore.Encryptable.uint8(sideValue)])
      .execute();

    return encrypted as unknown as EncryptedSideInput;
  }

  // Mock-compatible format for testnet/local development
  // Mock contracts interpret ctHash as the plaintext value
  console.log("[FHE] Using mock encryption for side:", sideValue === 0 ? "YES" : "NO");

  return {
    ctHash: BigInt(sideValue),
    securityZone: 0,
    utype: 1, // euint8 type indicator
    signature: "0x" as `0x${string}`,
  };
}

/**
 * Check if real FHE encryption is enabled.
 */
export function isCofheEnabled(): boolean {
  return USE_REAL_FHE;
}
