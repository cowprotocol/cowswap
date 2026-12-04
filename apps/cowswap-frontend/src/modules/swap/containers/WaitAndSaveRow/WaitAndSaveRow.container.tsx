import { useAtom, useAtomValue } from 'jotai'
import { ReactNode, useCallback, useEffect, useRef } from 'react'

import { useCountdown } from '@cowprotocol/common-hooks'
import { formatApproximateBatchCountdown, formatBatchCountdown } from '@cowprotocol/common-utils'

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
import { useTradeQuote } from 'modules/tradeQuote'
import { useUsdAmount } from 'modules/usdAmount'

import { isWaitAndSaveFeeLoading } from './WaitAndSaveRow.utils'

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
  const { error: quoteError } = useTradeQuote()
  const countdownTargetEpochSec = useAtomValue(canonicalBatchNextBatchAtom)
  const hasError = useAtomValue(isCanonicalBatchScheduleErrorAtom)
  const { refetch, isFetching } = useAtomValue(canonicalBatchScheduleQueryAtom)
  const isLoading = !hasError && countdownTargetEpochSec === undefined
  const trade = useDerivedTradeState()
  const usdLoadingGate = Boolean(protocolFeeAmount) && isUsdLoading
  const isFeeLoading = isWaitAndSaveFeeLoading({
    inputCurrencyAmount: trade?.inputCurrencyAmount,
    outputCurrencyAmount: trade?.outputCurrencyAmount,
    inputCurrency: trade?.inputCurrency,
    outputCurrency: trade?.outputCurrency,
    quoteSellCurrency: receiveAmountInfo?.beforeAllFees.sellAmount.currency,
    quoteBuyCurrency: receiveAmountInfo?.beforeAllFees.buyAmount.currency,
    quoteInFlight: isQuoteRefreshing || isProtocolFeeFetching || usdLoadingGate,
    hasQuoteError: Boolean(quoteError),
  })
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
