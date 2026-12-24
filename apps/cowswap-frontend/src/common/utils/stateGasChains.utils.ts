import { SupportedChainId } from '@cowprotocol/cow-sdk'

const STATE_GAS_CHAIN_IDS: ReadonlySet<number> = new Set([SupportedChainId.MAINNET, SupportedChainId.SEPOLIA])

/**
 * Whether a new storage slot costs about 110k gas (EIP-8037) instead of 22k on this chain, now or from a scheduled fork.
 *
 * Keep the lower hardcoded gas values on the other chains. A higher limit isn't free everywhere: Avalanche bills at
 * least half of a transaction's gas limit.
 */
export function isStateGasChain(chainId: number): boolean {
  return STATE_GAS_CHAIN_IDS.has(chainId)
}
