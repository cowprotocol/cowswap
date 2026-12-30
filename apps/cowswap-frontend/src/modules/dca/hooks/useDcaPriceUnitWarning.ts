import { useMemo, useState } from 'react'

import { useLivePricing } from './useDcaLiveReview'

import { looksLikeDollarPrice } from '../utils/dcaPriceLimit.utils'

import type { DcaDraft } from '../state/dcaDraft.atoms'

export interface PriceUnitWarning {
  accepted: boolean
  onAccept(value: boolean): void
}

export function useDcaPriceUnitWarning(): PriceUnitWarning | undefined {
  const { limit, price, marketPrice, usdRate } = useLivePricing()
  const [acceptedLimit, setAcceptedLimit] = useState<DcaDraft['limit']>(null)
  return useMemo(() => {
    if (!limit?.isTypedValue || limit.enteredInUsd || !usdRate) return
    if (!looksLikeDollarPrice(price, marketPrice, usdRate)) return

    return { accepted: acceptedLimit === limit, onAccept: (value: boolean) => setAcceptedLimit(value ? limit : null) }
  }, [acceptedLimit, limit, price, marketPrice, usdRate])
}
