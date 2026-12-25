import { isSolanaChain, SupportedChainId } from '@cowprotocol/cow-sdk'

/**
 * Only the browser that placed a Solana order knows whether it is sponsored; the order book does not
 * say. For any other order a missing delegation proves nothing, as a sponsored one gets it at settlement.
 */
export function getKnownOrderAllowance(
  chainId: SupportedChainId,
  order: { isSponsored?: boolean },
  allowance: bigint | undefined,
): bigint | undefined {
  const isSponsorshipUnknown = isSolanaChain(chainId) && order.isSponsored === undefined

  return isSponsorshipUnknown && allowance === 0n ? undefined : allowance
}
