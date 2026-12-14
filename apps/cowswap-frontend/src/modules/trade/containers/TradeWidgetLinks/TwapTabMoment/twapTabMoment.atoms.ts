import { atomWithStorage, createJSONStorage } from 'jotai/utils'

export const twapVisitedAtom = atomWithStorage('twap-tab-visited', false, undefined, { getOnInit: true })
export const twapMomentPlayedAtom = atomWithStorage(
  'twap-tab-moment-played',
  false,
  createJSONStorage<boolean>(() => sessionStorage),
  { getOnInit: true },
)

export const twapMomentShowingsAtom = atomWithStorage('twap-tab-moment-showings', 0, undefined, { getOnInit: true })
