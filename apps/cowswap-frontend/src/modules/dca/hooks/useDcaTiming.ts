import { useAtomValue } from 'jotai'
import { useMemo } from 'react'

import { TradeType } from '@cowprotocol/widget-lib'

import { useInjectedWidgetDeadline } from 'modules/injectedWidget'

import { dcaMinuteAtom } from '../state/dcaClock.atom'
import { dcaScheduleDraftAtom } from '../state/dcaDraft.atoms'
import { dcaSellPerTradeAtom } from '../state/dcaOrder.atoms'
import { getDcaTiming, type DcaTiming } from '../utils/dcaTiming.utils'

export function useDcaTiming(): DcaTiming {
  const draft = useAtomValue(dcaScheduleDraftAtom)
  const sellPerTrade = useAtomValue(dcaSellPerTradeAtom)
  const deadline = useInjectedWidgetDeadline(TradeType.ADVANCED)
  const minute = useAtomValue(dcaMinuteAtom)
  return useMemo(
    () => getDcaTiming(draft, sellPerTrade, minute / 1000, deadline),
    [draft, sellPerTrade, minute, deadline],
  )
}
