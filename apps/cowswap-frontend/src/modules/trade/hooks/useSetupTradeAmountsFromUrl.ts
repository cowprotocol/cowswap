import { useCallback, useMemo, useRef } from 'react'

import { FractionUtils, getIntOrFloat, isFractionFalsy, tryParseCurrencyAmount } from '@cowprotocol/common-utils'
import { OrderKind } from '@cowprotocol/cow-sdk'

import { useLocation } from 'react-router'
import { Writeable } from 'types'

import { useNavigate } from 'common/hooks/useNavigate'
import { useSafeEffect } from 'common/hooks/useSafeMemo'
import {
  TRADE_URL_BUY_AMOUNT_KEY,
  TRADE_URL_ORDER_KIND_KEY,
  TRADE_URL_PRICE_PERCENTAGE_KEY,
  TRADE_URL_SELL_AMOUNT_KEY,
} from 'common/modules/tradeNavigation'
import { TradeAmounts } from 'common/types'

import { useDerivedTradeState } from './useDerivedTradeState'
import { useTradeState } from './useTradeState'

import { ExtendedTradeRawState } from '../types'

interface SetupTradeAmountsParams {
  onSetup?: (params: URLSearchParams) => void
  onlySell?: boolean
  defaultSellAmount?: string | null
  onAmountsUpdate?: (amounts: TradeAmounts) => void
}

/**
 * Parse sell/buy amount from URL and apply to Limit orders widget
 * Example:
 * /#/1/limit/WETH/COW?sellAmount=4&buyAmount=360000
 *
 * In case when both sellAmount and buyAmount specified, the price will be automatically calculated
 */
export function useSetupTradeAmountsFromUrl({
  onAmountsUpdate,
  onSetup,
  onlySell,
  defaultSellAmount = '1',
}: SetupTradeAmountsParams): void {
  const navigate = useNavigate()
  const { search } = useLocation()
  const params = useMemo(() => new URLSearchParams(search), [search])
  const { updateState } = useTradeState()
  const state = useDerivedTradeState()
  const { inputCurrency, outputCurrency, inputCurrencyAmount, outputCurrencyAmount } = state || {}

  const isAtLeastOneAmountIsSetRef = useRef(false)

  /**
   * Sticky (never flips back to false) rather than a plain snapshot of the current render — a
   * currency change (e.g. `selectTokens` picking a new input/output token) can transiently read
   * `inputCurrencyAmount`/`outputCurrencyAmount` as falsy for one render, before the previously
   * typed raw amount is reparsed against the newly-selected currency. A plain overwrite would read
   * that transient render as "no amount was ever set" and, below, stomp a real typed amount (e.g.
   * "1000") back to the "1 unit" default — observed as [CS-59]'s flaky
   * `enterSellAmount('1000')` not sticking when it races `selectTokens`.
   */

  isAtLeastOneAmountIsSetRef.current ||= Boolean(inputCurrencyAmount || outputCurrencyAmount)

  const cleanParams = useCallback(() => {
    // Using browser API to have synchronous value of URL
    // Because cleanParams is called in setTimeout() which is not in sync with React rendering cycle
    const [pathname, search] = location.hash.split('?')

    if (!search) return

    const queryParams = new URLSearchParams(search)

    // Do nothing if queryParams are already clear
    if (
      !queryParams.has(TRADE_URL_BUY_AMOUNT_KEY) &&
      !queryParams.has(TRADE_URL_SELL_AMOUNT_KEY) &&
      !queryParams.has(TRADE_URL_ORDER_KIND_KEY) &&
      !queryParams.has(TRADE_URL_PRICE_PERCENTAGE_KEY)
    ) {
      return
    }

    queryParams.delete(TRADE_URL_BUY_AMOUNT_KEY)
    queryParams.delete(TRADE_URL_SELL_AMOUNT_KEY)
    queryParams.delete(TRADE_URL_ORDER_KIND_KEY)
    queryParams.delete(TRADE_URL_PRICE_PERCENTAGE_KEY)

    navigate({ pathname: pathname.slice(1), search: queryParams.toString() }, { replace: true })
  }, [navigate])

  // TODO: Reduce function complexity by extracting logic
  // eslint-disable-next-line complexity
  useSafeEffect(() => {
    if (params.has(TRADE_URL_PRICE_PERCENTAGE_KEY) && (!inputCurrency || !outputCurrency)) return

    const orderKind = params.get(TRADE_URL_ORDER_KIND_KEY) as OrderKind | null
    const sellAmount = getIntOrFloat(params.get(TRADE_URL_SELL_AMOUNT_KEY))
    const buyAmount = getIntOrFloat(params.get(TRADE_URL_BUY_AMOUNT_KEY))
    const update: Partial<Writeable<ExtendedTradeRawState>> = {}

    const isSellAmountValid = inputCurrency && sellAmount && +sellAmount > 0
    const isBuyAmountValid = outputCurrency && buyAmount && +buyAmount > 0

    const sellCurrencyAmount = isSellAmountValid ? tryParseCurrencyAmount(sellAmount, inputCurrency) : null
    const buyCurrencyAmount = isBuyAmountValid ? tryParseCurrencyAmount(buyAmount, outputCurrency) : null

    const hasSellAmount = !isFractionFalsy(sellCurrencyAmount)
    const hasBuyAmount = !isFractionFalsy(buyCurrencyAmount)

    if (hasBuyAmount) {
      update.outputCurrencyAmount = FractionUtils.serializeFractionToJSON(buyCurrencyAmount)
    }

    if (hasSellAmount) {
      update.inputCurrencyAmount = FractionUtils.serializeFractionToJSON(sellCurrencyAmount)
    }

    if (onlySell) {
      delete update.outputCurrencyAmount

      update.orderKind = OrderKind.SELL
    } else {
      if (orderKind) {
        update.orderKind = orderKind
      } else if (hasSellAmount || hasBuyAmount) {
        update.orderKind = !hasSellAmount && hasBuyAmount ? OrderKind.BUY : OrderKind.SELL
      }
    }

    if (defaultSellAmount && !isAtLeastOneAmountIsSetRef.current && !update.inputCurrencyAmount && inputCurrency) {
      update.inputCurrencyAmount = FractionUtils.serializeFractionToJSON(
        tryParseCurrencyAmount(defaultSellAmount, inputCurrency),
      )
    }

    const hasUpdates = Object.keys(update).length > 0 || params.has(TRADE_URL_PRICE_PERCENTAGE_KEY)

    if (hasUpdates) {
      // Clean params only when an update was applied or currencies are loaded
      if (inputCurrency || outputCurrency) {
        setTimeout(cleanParams)
      }

      updateState?.(update)

      if (sellCurrencyAmount && buyCurrencyAmount) {
        onAmountsUpdate?.({ inputAmount: sellCurrencyAmount, outputAmount: buyCurrencyAmount })
      }
      onSetup?.(params)
    }
    // Trigger only when URL or assets are changed
  }, [params, inputCurrency, outputCurrency, cleanParams, onlySell, defaultSellAmount])
}
