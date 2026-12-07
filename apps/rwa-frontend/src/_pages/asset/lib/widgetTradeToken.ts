import { isAddress } from 'viem'

import { areAddressesEqual } from '@cowprotocol/cow-sdk'
import type { OnTradeParamsPayload } from '@cowprotocol/events'

import { getTokenKey, type RwaQuoteSide, type RwaToken } from '@/entities/asset'

/** The asset token traded in the widget: the buy token on the buy side, the sell token on the sell side */
export function findWidgetTradeToken(
  { sellToken, buyToken }: Pick<OnTradeParamsPayload, 'sellToken' | 'buyToken'>,
  side: RwaQuoteSide,
  assetTokens: RwaToken[],
): RwaToken | undefined {
  const widgetToken = side === 'buy' ? buyToken : sellToken

  if (!widgetToken) return undefined

  return assetTokens.find(
    (token) => token.chainId === widgetToken.chainId && areAddressesEqual(token.address, widgetToken.address),
  )
}

export function getStoredTokenAddress(tokenKey: string | null, chainId: number): string | null {
  const [keyChainId, address, ...rest] = tokenKey?.split(':') ?? []

  return address && !rest.length && isAddress(address) && Number(keyChainId) === chainId ? address : null
}

export function getWidgetQuoteTokenKey(
  { sellToken, buyToken }: Pick<OnTradeParamsPayload, 'sellToken' | 'buyToken'>,
  side: RwaQuoteSide,
  assetTokens: RwaToken[],
): string | null {
  const quoteToken = side === 'buy' ? sellToken : buyToken

  if (!quoteToken) return null

  const isAssetToken = assetTokens.some(
    (token) => token.chainId === quoteToken.chainId && areAddressesEqual(token.address, quoteToken.address),
  )

  return isAssetToken ? null : getTokenKey(quoteToken)
}
