import { ReactNode } from 'react'

import { useIsEoaEthFlow, useIsWrapOrUnwrap } from 'modules/trade'

import useNativeCurrency from 'lib/hooks/useNativeCurrency'

import { useWaitAndSaveEthFlowExpiry } from './useWaitAndSaveEthFlowExpiry'

import { RowDeadlineContent } from '../../pure/Row/RowDeadline'

export function RowDeadline({ deadline }: { deadline: number }): ReactNode {
  const isEoaEthFlow = useIsEoaEthFlow()
  const nativeCurrency = useNativeCurrency()
  const isWrapOrUnwrap = useIsWrapOrUnwrap()
  const showDeadline = isEoaEthFlow && !isWrapOrUnwrap
  const { label: waitAndSaveExpiryLabel, valueRef } = useWaitAndSaveEthFlowExpiry(showDeadline, deadline)

  if (!showDeadline) {
    return null
  }

  return (
    <RowDeadlineContent
      userDeadline={deadline}
      symbols={[nativeCurrency.symbol]}
      displayDeadline={waitAndSaveExpiryLabel ?? Math.floor(deadline / 60) + ' minutes'}
      isEoaEthFlow={isEoaEthFlow}
      isWaitAndSaveExpiry={waitAndSaveExpiryLabel !== undefined}
      valueRef={valueRef}
    />
  )
}
