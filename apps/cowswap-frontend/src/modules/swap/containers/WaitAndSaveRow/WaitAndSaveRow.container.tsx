import { useAtom, useAtomValue } from 'jotai'
import { ReactNode, useCallback, useEffect, useRef } from 'react'

import { useCountdown } from '@cowprotocol/common-hooks'
import { formatApproximateBatchCountdown, formatBatchCountdown, getCurrencyAddress } from '@cowprotocol/common-utils'
import { areAddressesEqual } from '@cowprotocol/cow-sdk'
import { Currency } from '@cowprotocol/currency'

import {
  canonicalBatchNextBatchAtom,
  canonicalBatchScheduleQueryAtom,
  isCanonicalBatchScheduleErrorAtom,
  useDerivedTradeState,
  useDisplayedProtocolFee,
  useGetReceiveAmountInfo,
  useIsProtocolFeeQuoteRefreshing,
  useIsWaitAndSaveAvailable,
  waitAndSaveEnabledAtom,
  waitAndSaveProtocolFeeAtom,
} from 'modules/trade'
import { useUsdAmount } from 'modules/usdAmount'

import { formatWaitAndSaveAmount } from '../../pure/WaitAndSaveRow/formatWaitAndSaveAmount'
import { WaitAndSaveRow } from '../../pure/WaitAndSaveRow/WaitAndSaveRow.pure'

export function WaitAndSaveRowContainer(): ReactNode {
  const [isEnabled, setEnabled] = useAtom(waitAndSaveEnabledAtom)
  const isWaitAndSaveAvailable = useIsWaitAndSaveAvailable()
  const protocolFeeWaived = isWaitAndSaveAvailable && isEnabled
  const receiveAmountInfo = useGetReceiveAmountInfo()
  const { amount: protocolFeeAmount } = useDisplayedProtocolFee(
    receiveAmountInfo,
    isWaitAndSaveAvailable,
    protocolFeeWaived,
  )
  const { value: protocolFeeUsd, isLoading: isUsdLoading } = useUsdAmount(protocolFeeAmount)
  const saveAmount = formatWaitAndSaveAmount(protocolFeeUsd)
  const joinsBatchInRef = useRef<HTMLElement | null>(null)
  const remainingSecRef = useRef<number | undefined>(undefined)
  const { isFetching: isProtocolFeeFetching } = useAtomValue(waitAndSaveProtocolFeeAtom)
  const isQuoteRefreshing = useIsProtocolFeeQuoteRefreshing(isWaitAndSaveAvailable, protocolFeeWaived)
  const countdownTargetEpochSec = useAtomValue(canonicalBatchNextBatchAtom)
  const hasError = useAtomValue(isCanonicalBatchScheduleErrorAtom)
  const { refetch, isFetching } = useAtomValue(canonicalBatchScheduleQueryAtom)
  const isLoading = !hasError && countdownTargetEpochSec === undefined
  const trade = useDerivedTradeState()
  const usdLoadingGate = Boolean(protocolFeeAmount) && isUsdLoading
  const expectsQuote = Boolean(trade?.inputCurrencyAmount)
  const quoteMatchesTrade = currenciesMatchTrade(
    receiveAmountInfo?.beforeAllFees.sellAmount.currency,
    receiveAmountInfo?.beforeAllFees.buyAmount.currency,
    trade?.inputCurrency,
    trade?.outputCurrency,
  )
  const quoteInFlight = isQuoteRefreshing || isProtocolFeeFetching || usdLoadingGate
  // A token change clears the quote a frame before the next fetch is marked loading.
  const isFeeLoading = expectsQuote && (!quoteMatchesTrade || quoteInFlight)
  const displayedSaveAmount = isFeeLoading ? undefined : saveAmount
  const format = isEnabled ? formatBatchCountdown : formatApproximateBatchCountdown

  useEffect(() => {
    if (hasError && isEnabled) {
      setEnabled(false)
    }
  }, [isEnabled, hasError, setEnabled])

  useCountdown({
    targetRef: joinsBatchInRef,
    targetEpochSec: hasError || isLoading ? undefined : countdownTargetEpochSec,
    format,
    onRemainingChange: (remainingSec) => {
      remainingSecRef.current = remainingSec
    },
  })

  useEffect(() => {
    const element = joinsBatchInRef.current
    const remainingSec = remainingSecRef.current

    if (!element || remainingSec === undefined) {
      return
    }

    element.textContent = format(remainingSec)
  }, [format])

  const toggle = useCallback(() => {
    setEnabled(!isEnabled)
  }, [isEnabled, setEnabled])

  const onRetry = useCallback(() => {
    void refetch()
  }, [refetch])

  return (
    <WaitAndSaveRow
      isEnabled={isEnabled}
      toggle={toggle}
      joinsBatchInRef={joinsBatchInRef}
      hasError={hasError}
      isLoading={isLoading}
      isFeeLoading={isFeeLoading}
      isFetching={isFetching}
      onRetry={onRetry}
      saveAmount={displayedSaveAmount}
    />
  )
}

function currenciesMatchTrade(
  sell: Currency | undefined,
  buy: Currency | undefined,
  input: Currency | null | undefined,
  output: Currency | null | undefined,
): boolean {
  if (!sell || !buy || !input || !output) return false
  if (sell.chainId !== input.chainId || buy.chainId !== output.chainId) return false

  return (
    areAddressesEqual(getCurrencyAddress(sell), getCurrencyAddress(input)) &&
    areAddressesEqual(getCurrencyAddress(buy), getCurrencyAddress(output))
  )
}
