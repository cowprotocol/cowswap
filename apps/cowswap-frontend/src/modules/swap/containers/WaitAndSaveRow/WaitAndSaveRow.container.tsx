import { useAtom, useAtomValue } from 'jotai'
import { ReactNode, useCallback, useEffect, useRef } from 'react'

import { useCountdown } from '@cowprotocol/common-hooks'
import { formatApproximateBatchCountdown, formatBatchCountdown } from '@cowprotocol/common-utils'

import { plural } from '@lingui/core/macro'

import {
  canonicalBatchIntervalSecondsAtom,
  canonicalBatchNextBatchAtom,
  canonicalBatchScheduleQueryAtom,
  isCanonicalBatchScheduleErrorAtom,
  useDerivedTradeState,
  useDisplayedProtocolFee,
  useGetReceiveAmountInfo,
  useIsProtocolFeeQuoteRefreshing,
  useIsWaitAndSaveAccountTypePending,
  useIsWaitAndSaveAvailable,
  waitAndSaveEnabledAtom,
  waitAndSaveProtocolFeeAtom,
} from 'modules/trade'
import { useTradeQuote } from 'modules/tradeQuote'
import { useUsdAmount } from 'modules/usdAmount'

import { useWaitAndSaveFeeDisplay } from './useWaitAndSaveFeeDisplay'

import { formatWaitAndSaveAmount } from '../../pure/WaitAndSaveRow/formatWaitAndSaveAmount'
import { WaitAndSaveRow } from '../../pure/WaitAndSaveRow/WaitAndSaveRow.pure'

export function WaitAndSaveRowContainer(): ReactNode {
  const [isEnabled, setEnabled] = useAtom(waitAndSaveEnabledAtom)
  const isWaitAndSaveAvailable = useIsWaitAndSaveAvailable()
  const isAccountTypePending = useIsWaitAndSaveAccountTypePending()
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
  const { error: quoteError, isLoading: isQuoteLoading, pendingQuotes } = useTradeQuote()
  const countdownTargetEpochSec = useAtomValue(canonicalBatchNextBatchAtom)
  const intervalSeconds = useAtomValue(canonicalBatchIntervalSecondsAtom)
  const hasError = useAtomValue(isCanonicalBatchScheduleErrorAtom)
  const { refetch, isFetching } = useAtomValue(canonicalBatchScheduleQueryAtom)
  const isScheduleLoading = !hasError && countdownTargetEpochSec === undefined
  const isLoading = isScheduleLoading || isAccountTypePending
  const trade = useDerivedTradeState()
  const usdLoadingGate = Boolean(protocolFeeAmount) && isUsdLoading
  const hasSettledQuoteError = Boolean(quoteError) && !isQuoteLoading && pendingQuotes === null
  const { isFeeLoading, saveAmount: displayedSaveAmount } = useWaitAndSaveFeeDisplay({
    trade,
    receiveAmountInfo,
    quoteInFlight: isQuoteRefreshing || isProtocolFeeFetching || usdLoadingGate,
    hasQuoteError: Boolean(quoteError),
    saveAmount,
    hasSettledQuoteError,
  })
  const batchIntervalLabel =
    intervalSeconds === undefined
      ? undefined
      : plural(Math.round(intervalSeconds / 60), {
          one: '# min',
          few: '# min',
          many: '# min',
          other: '# min',
        })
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
    if (isAccountTypePending) return

    setEnabled(!isEnabled)
  }, [isAccountTypePending, isEnabled, setEnabled])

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
      isToggleDisabled={isAccountTypePending}
      isFeeLoading={isFeeLoading}
      isFetching={isFetching}
      onRetry={onRetry}
      saveAmount={displayedSaveAmount}
      batchIntervalLabel={batchIntervalLabel}
    />
  )
}
