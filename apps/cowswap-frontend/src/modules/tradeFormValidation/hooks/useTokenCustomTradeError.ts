import { useMemo } from 'react'

import { Currency } from '@cowprotocol/currency'
import { useMarketHoursRwaToken } from '@cowprotocol/tokens'

import { useLingui } from '@lingui/react/macro'

import { TradeQuoteState } from 'modules/tradeQuote'

import { QuoteApiError, QuoteApiErrorCodes } from 'api/cowProtocol/errors/QuoteError'

import { formatRwaWeekendEnd } from '../utils/formatRwaWeekendEnd.utils'

export function useTokenCustomTradeError(
  inputCurrency: Currency | undefined | null,
  outputCurrent: Currency | undefined | null,
  error: TradeQuoteState['error'],
): string | undefined {
  const isWeekendDay = isWeekend()
  const inputToken = isWeekendDay && inputCurrency?.isToken ? inputCurrency : undefined
  const outputToken = isWeekendDay && outputCurrent?.isToken ? outputCurrent : undefined
  const rwaToken = useMarketHoursRwaToken(inputToken, outputToken)
  const { i18n, t } = useLingui()

  return useMemo(() => {
    if (!isWeekendDay) return undefined
    if (!rwaToken) return undefined
    if (!isValidQuoteError(error)) return undefined
    if (error.type !== QuoteApiErrorCodes.InsufficientLiquidity) return undefined

    const symbol = rwaToken.symbol
    const weekendEnd = formatRwaWeekendEnd(new Date(), i18n.locale)

    return t`${symbol} not tradable until ${weekendEnd}`
  }, [isWeekendDay, error, rwaToken, i18n.locale, t])
}

function isValidQuoteError(error: unknown): error is QuoteApiError {
  return error instanceof QuoteApiError
}

function isWeekend(): boolean {
  const now = new Date()
  const utcDay = now.getUTCDay()

  // 0 - Sunday, 6 - Saturday
  return utcDay === 0 || utcDay === 6
}
