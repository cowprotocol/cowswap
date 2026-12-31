import { atom } from 'jotai'

import { TradeType } from '@cowprotocol/widget-lib'

import { getInjectedWidgetDeadline } from 'modules/injectedWidget'

import { dcaBatchScheduleAtom } from './dcaBatch.atoms'
import { dcaMinuteAtom } from './dcaClock.atom'
import { dcaScheduleDraftAtom } from './dcaDraft.atoms'
import { dcaPartSellTokenAmountAtom } from './dcaOrder.atoms'

import { getDcaNumberOfParts } from '../utils/dcaSchedule.utils'
import { getDcaTiming } from '../utils/dcaTiming.utils'

export const advancedWidgetDeadlineAtom = atom((get) => getInjectedWidgetDeadline(get, TradeType.ADVANCED))

export const dcaNumOfPartsAtom = atom((get) =>
  getDcaNumberOfParts(get(dcaScheduleDraftAtom), get(advancedWidgetDeadlineAtom)),
)

export const dcaTimingAtom = atom((get) =>
  getDcaTiming(
    get(dcaScheduleDraftAtom),
    get(dcaPartSellTokenAmountAtom),
    get(dcaMinuteAtom) / 1000,
    get(advancedWidgetDeadlineAtom),
    get(dcaBatchScheduleAtom),
    get(dcaNumOfPartsAtom),
  ),
)
