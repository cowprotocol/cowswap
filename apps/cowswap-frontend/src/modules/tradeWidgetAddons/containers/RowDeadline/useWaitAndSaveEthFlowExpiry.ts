import { useRef, useState, type RefObject } from 'react'

import { MINIMUM_ETH_FLOW_WAIT_AND_SAVE_DEADLINE_SECONDS } from '@cowprotocol/common-const'
import { useCountdown, useLatestRef, useLocalTimeOffset } from '@cowprotocol/common-hooks'
import { formatApproximateBatchCountdown, getServerNowSec } from '@cowprotocol/common-utils'

import { useWaitAndSaveBatchData } from 'modules/appData'
import { getWaitAndSaveExpiryEpochSec } from 'modules/tradeQuote'

export interface WaitAndSaveEthFlowExpiry {
  /** Approximate remaining expiry shown in Swap settings. Absent when Wait & Save is not setting `validTo`. */
  label: string | undefined
  valueRef: RefObject<HTMLElement | null>
}

/**
 * The 15 minute floor is `serverNow + minDeadline`, so recompute when the displayed bucket changes.
 * Otherwise the target keeps moving forward and this row drifts from Swap settings.
 */
export function useWaitAndSaveEthFlowExpiry(enabled: boolean): WaitAndSaveEthFlowExpiry {
  const waitAndSaveBatchData = useWaitAndSaveBatchData()
  const timeOffsetSec = useLocalTimeOffset() ?? 0
  const valueRef = useRef<HTMLElement | null>(null)
  const [, setLabelRevision] = useState(0)

  const expiryEpochSec =
    enabled && waitAndSaveBatchData
      ? getWaitAndSaveExpiryEpochSec(
          waitAndSaveBatchData,
          getServerNowSec(timeOffsetSec),
          MINIMUM_ETH_FLOW_WAIT_AND_SAVE_DEADLINE_SECONDS,
        )
      : undefined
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
