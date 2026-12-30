import { atomEffect } from 'jotai-effect'

import { dcaDispatchAtom, dcaScheduleDraftAtom } from './dcaDraft.atoms'
import { dcaTimingAtom } from './dcaTiming.atoms'

export const dcaStartExpiryEffectAtom = atomEffect((get, set) => {
  const { startsAt } = get(dcaScheduleDraftAtom)
  if (startsAt && get(dcaTimingAtom).startInPast && Date.parse(startsAt) <= Date.now()) {
    set(dcaDispatchAtom, { type: 'startExpired', startsAt })
  }
})
