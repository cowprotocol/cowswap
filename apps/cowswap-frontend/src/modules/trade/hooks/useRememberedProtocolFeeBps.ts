import { useAtom } from 'jotai'
import { useEffect } from 'react'

import { Currency, CurrencyAmount } from '@cowprotocol/currency'

import { rememberedProtocolFeeBpsAtom } from '../state/rememberedProtocolFeeBpsAtom'
import { ReceiveAmountInfo } from '../types'
import { getProtocolFeeAmountForBps, getProtocolFeeDisplayAmount } from '../utils/getProtocolFeeDisplayAmount'

export function useDisplayedProtocolFee(
  receiveAmountInfo: ReceiveAmountInfo | null,
  track: boolean,
  protocolFeeWaived: boolean,
): { amount: CurrencyAmount<Currency> | undefined; bps: number | undefined } {
  const quotedAmount = getProtocolFeeDisplayAmount(receiveAmountInfo)
  const quotedBps = receiveAmountInfo?.costs.protocolFee?.bps
  const hasQuotedFee = isPositiveProtocolFee(quotedAmount, quotedBps)
  const rememberedBps = useRememberedProtocolFeeBps({
    track,
    bps: quotedBps,
    hasQuotedFee,
    sellCurrency: receiveAmountInfo?.beforeAllFees.sellAmount.currency,
    buyCurrency: receiveAmountInfo?.beforeAllFees.buyAmount.currency,
  })

  if (!protocolFeeWaived || hasQuotedFee) {
    return { amount: quotedAmount, bps: quotedBps }
  }

  return { amount: getProtocolFeeAmountForBps(receiveAmountInfo, rememberedBps ?? 0), bps: rememberedBps }
}

export function useRememberedProtocolFeeBps(params: {
  track: boolean
  bps: number | undefined
  hasQuotedFee: boolean
  sellCurrency: Currency | undefined
  buyCurrency: Currency | undefined
}): number | undefined {
  const { track, bps, hasQuotedFee, sellCurrency, buyCurrency } = params
  const [remembered, setRemembered] = useAtom(rememberedProtocolFeeBpsAtom)

  useEffect(() => {
    if (!track || !hasQuotedFee || bps === undefined || bps <= 0 || !sellCurrency || !buyCurrency) return

    setRemembered((current) => {
      if (
        current &&
        current.bps === bps &&
        current.sellCurrency.equals(sellCurrency) &&
        current.buyCurrency.equals(buyCurrency)
      ) {
        return current
      }

      return { bps, sellCurrency, buyCurrency }
    })
  }, [track, hasQuotedFee, bps, sellCurrency, buyCurrency, setRemembered])

  if (
    !remembered ||
    !sellCurrency ||
    !buyCurrency ||
    !remembered.sellCurrency.equals(sellCurrency) ||
    !remembered.buyCurrency.equals(buyCurrency)
  ) {
    return undefined
  }

  return remembered.bps
}

function isPositiveProtocolFee(amount: CurrencyAmount<Currency> | undefined, bps: number | undefined): boolean {
  return !!amount && !!bps && bps > 0 && !amount.equalTo(0)
}
