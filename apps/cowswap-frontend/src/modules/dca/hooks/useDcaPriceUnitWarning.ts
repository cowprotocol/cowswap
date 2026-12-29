import { useState } from 'react'

import { FractionUtils } from '@cowprotocol/common-utils'
import type { Fraction, Token } from '@cowprotocol/currency'

import { useUsdPrice } from 'modules/usdAmount'

import { isUsdStablecoin, looksLikeDollarPrice } from '../utils/dcaPriceLimit.utils'

import type { DcaDraft } from '../state/dcaDraft.atoms'

export interface PriceUnitWarning {
  accepted: boolean
  onAccept(value: boolean): void
}

export function useDcaPriceUnitWarning({
  limit,
  price,
  marketPrice,
  buyToken,
  sellToken,
}: {
  limit: DcaDraft['limit']
  price?: Fraction
  marketPrice?: Fraction
  buyToken?: Token
  sellToken?: Token
}): PriceUnitWarning | undefined {
  const [acceptedLimit, setAcceptedLimit] = useState<DcaDraft['limit']>(null)
  const isCap = limit?.side === 'cap'
  const quote = isCap ? sellToken : buyToken
  const usdPrice = useUsdPrice(isUsdStablecoin(quote) ? undefined : quote)?.price
  if (!limit?.isTypedValue || limit.enteredInUsd || !usdPrice) return
  if (!looksLikeDollarPrice(price, marketPrice, FractionUtils.fromPrice(usdPrice))) return

  return { accepted: acceptedLimit === limit, onAccept: (value) => setAcceptedLimit(value ? limit : null) }
}
