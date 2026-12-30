import { useMemo, useState } from 'react'

import { useLivePricing } from './useDcaLiveReview'

import { looksLikeDollarPrice } from '../utils/dcaPriceProtection.utils'

import type { DcaPriceProtectionDraft } from '../dcaPrice.types'

export interface PriceUnitWarning {
  accepted: boolean
  onAccept(value: boolean): void
}

export function useDcaPriceUnitWarning(): PriceUnitWarning | undefined {
  const { limit, worstAcceptedPrice, marketPrice, quoteTokenUsdPrice } = useLivePricing()
  const [acceptedLimit, setAcceptedLimit] = useState<DcaPriceProtectionDraft | null>(null)
  return useMemo(() => {
    if (limit?.kind !== 'custom' || limit.source !== 'token' || !quoteTokenUsdPrice) return
    if (!looksLikeDollarPrice(worstAcceptedPrice, marketPrice, quoteTokenUsdPrice)) return

    return { accepted: acceptedLimit === limit, onAccept: (value: boolean) => setAcceptedLimit(value ? limit : null) }
  }, [acceptedLimit, limit, worstAcceptedPrice, marketPrice, quoteTokenUsdPrice])
}
