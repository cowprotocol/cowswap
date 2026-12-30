import { atomEffect } from 'jotai-effect'

import { dcaBatchScheduleAtom } from './dcaBatch.atoms'
import { dcaMinuteAtom } from './dcaClock.atom'
import { dcaDispatchAtom, dcaScheduleDraftAtom } from './dcaDraft.atoms'

import { getDcaTiming } from '../utils/dcaTiming.utils'

export const dcaStartExpiryEffectAtom = atomEffect((get, set) => {
  const draft = get(dcaScheduleDraftAtom)
  if (!draft.startsAt) return
  const minute = get(dcaMinuteAtom)
  if (Date.parse(draft.startsAt) > Date.now()) return
  const { startInPast } = getDcaTiming(draft, undefined, minute / 1000, undefined, get(dcaBatchScheduleAtom))
  if (startInPast) set(dcaDispatchAtom, { type: 'startExpired', startsAt: draft.startsAt })
})
