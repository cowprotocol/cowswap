import { useRef, useState, type RefObject } from 'react'

import { MINIMUM_ETH_FLOW_WAIT_AND_SAVE_DEADLINE_SECONDS } from '@cowprotocol/common-const'
import { useCountdown, useLatestRef, useLocalTimeOffset } from '@cowprotocol/common-hooks'
import { formatApproximateBatchCountdown, getServerNowSec } from '@cowprotocol/common-utils'

import { useWaitAndSaveBatchData } from 'modules/appData'
import { useFreezeWhileConfirming } from 'modules/trade'
import { getWaitAndSaveExpiryEpochSec } from 'modules/tradeQuote'

export interface WaitAndSaveEthFlowExpiry {
  /** Approximate remaining expiry shown in Swap settings. Absent when Wait & Save is not setting `validTo`. */
  label: string | undefined
  valueRef: RefObject<HTMLElement | null>
}

/**
 * The 15 minute floor is `serverNow + minDeadline`, so recompute when the displayed bucket changes.
 * After confirm, keep the epoch captured for the order and count down to it until signing ends or fails.
 */
export function useWaitAndSaveEthFlowExpiry(enabled: boolean): WaitAndSaveEthFlowExpiry {
  const waitAndSaveBatchData = useWaitAndSaveBatchData()
  const timeOffsetSec = useLocalTimeOffset() ?? 0
  const valueRef = useRef<HTMLElement | null>(null)
  const [, setLabelRevision] = useState(0)

  const liveExpiryEpochSec =
    enabled && waitAndSaveBatchData
      ? getWaitAndSaveExpiryEpochSec(
          waitAndSaveBatchData,
          getServerNowSec(timeOffsetSec),
          MINIMUM_ETH_FLOW_WAIT_AND_SAVE_DEADLINE_SECONDS,
        )
      : undefined
  const expiryEpochSec = useFreezeWhileConfirming(liveExpiryEpochSec)
  const label =
    expiryEpochSec === undefined
      ? undefined
      : formatApproximateBatchCountdown(remainingSecUntil(expiryEpochSec, timeOffsetSec))
  const labelRef = useLatestRef(label)

  useCountdown({
    targetRef: valueRef,
    targetEpochSec: expiryEpochSec,
    format: formatApproximateBatchCountdown,
    onRemainingChange:
      expiryEpochSec === undefined
        ? undefined
        : (remainingSec): void => {
            const next = formatApproximateBatchCountdown(remainingSec)
            if (next === labelRef.current) return

            setLabelRevision((revision) => revision + 1)
          },
  })

  return { label, valueRef }
}

function remainingSecUntil(targetEpochSec: number, timeOffsetSec: number): number {
  const msLeft = (targetEpochSec - getServerNowSec(timeOffsetSec)) * 1000

  return Math.max(0, Math.ceil(msLeft / 1000))
}
