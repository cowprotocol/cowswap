import { atom } from 'jotai'

import { TradeType } from '@cowprotocol/widget-lib'

import { getInjectedWidgetDeadline } from 'modules/injectedWidget'

import { dcaBatchScheduleAtom } from './dcaBatch.atoms'
import { dcaMinuteAtom } from './dcaClock.atom'
import { dcaScheduleDraftAtom } from './dcaDraft.atoms'
import { dcaSellPerTradeAtom } from './dcaOrder.atoms'

import { getDcaTradeCount } from '../utils/dcaSchedule.utils'
import { getDcaTiming } from '../utils/dcaTiming.utils'

const advancedWidgetDeadlineAtom = atom((get) => getInjectedWidgetDeadline(get, TradeType.ADVANCED))

export const dcaTradeCountAtom = atom((get) =>
  getDcaTradeCount(get(dcaScheduleDraftAtom), get(advancedWidgetDeadlineAtom)),
)

export const dcaTimingAtom = atom((get) =>
  getDcaTiming(
    get(dcaScheduleDraftAtom),
    get(dcaSellPerTradeAtom),
    get(dcaMinuteAtom) / 1000,
    get(advancedWidgetDeadlineAtom),
    get(dcaBatchScheduleAtom),
    get(dcaTradeCountAtom),
  ),
)
