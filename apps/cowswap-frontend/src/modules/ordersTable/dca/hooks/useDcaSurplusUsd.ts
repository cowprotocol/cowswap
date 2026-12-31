import { tryParseCurrencyAmount } from '@cowprotocol/common-utils'
import type { Token } from '@cowprotocol/currency'

import { useUsdPrice } from 'modules/usdAmount'

export function useDcaSurplusUsd(token: Token, surplus?: string): { outputUsd?: string; surplusUsd?: string } {
  const price = useUsdPrice(token)?.price
  if (!price) return {}
  const amount = tryParseCurrencyAmount(surplus, token)
  return {
    outputUsd: price.toSignificant(12),
    surplusUsd: amount ? '$' + price.quote(amount).toFixed(2, { groupSeparator: ',' }) : undefined,
  }
}
