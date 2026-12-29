import { useState } from 'react'

import { FractionUtils } from '@cowprotocol/common-utils'
import type { Fraction, Token } from '@cowprotocol/currency'

import { useUsdPrice } from 'modules/usdAmount'

import { isUsdStablecoin } from '../utils/dcaPriceLimit.utils'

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
  if (!looksLikeDollarPrice(price, marketPrice, FractionUtils.fromPrice(usdPrice), isCap)) return

  return { accepted: acceptedLimit === limit, onAccept: (value) => setAcceptedLimit(value ? limit : null) }
}

function looksLikeDollarPrice(
  price: Fraction | undefined,
  marketPrice: Fraction | undefined,
  usdRate: Fraction,
  isCap: boolean,
): boolean {
  if (!price || !marketPrice || !usdRate.greaterThan(0)) return false
  // Only suggest dollars if the same digits fall inside the slider range in USD.
  const min = isCap ? marketPrice : marketPrice.divide(2)
  const max = isCap ? marketPrice.multiply(2) : marketPrice
  const corrected = price.divide(usdRate)
  const outsideRange = isCap ? price.greaterThan(max) : price.lessThan(min)
  return outsideRange && !corrected.lessThan(min) && !corrected.greaterThan(max)
}
