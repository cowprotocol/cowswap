import { TokenWithLogo } from '@cowprotocol/common-const'
import { getWrappedToken } from '@cowprotocol/common-utils'
import { getAddressKey } from '@cowprotocol/cow-sdk'
import { Currency } from '@cowprotocol/currency'
import type { TokensByAddress } from '@cowprotocol/tokens'

/**
 * Tokens restored from a stored order carry no tags, and without the `token-2022` tag the approval
 * would target the classic program's token account. The token lists still have it.
 */
export function getSolanaTokenToApprove(
  currency: Currency,
  activeTokens: TokensByAddress,
  listTokens: TokensByAddress,
): TokenWithLogo {
  const token = getWrappedToken(currency)
  const addressKey = getAddressKey(token.address)
  const activeToken = activeTokens[addressKey]

  return (activeToken?.chainId === token.chainId ? activeToken : undefined) ?? listTokens[addressKey] ?? token
}
