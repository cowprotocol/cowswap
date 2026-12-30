import { atomEffect } from 'jotai-effect'

import { dcaDispatchAtom, dcaScheduleDraftAtom } from './dcaDraft.atoms'
import { dcaTimingAtom } from './dcaTiming.atoms'

export const dcaStartExpiryEffectAtom = atomEffect((get, set) => {
  const { startDateInput } = get(dcaScheduleDraftAtom)
  if (startDateInput && get(dcaTimingAtom).isStartTooEarly && Date.parse(startDateInput) <= Date.now()) {
    set(dcaDispatchAtom, { type: 'startExpired', startDateInput })
  }
})
