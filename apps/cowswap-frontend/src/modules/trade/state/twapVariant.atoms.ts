import { atom } from 'jotai'
import { atomWithStorage } from 'jotai/utils'

import { getJotaiIsolatedStorage } from '@cowprotocol/core'

import { locationSearchParamsAtom } from 'entities/routes/routes.atom'

import { featureFlagsAtom } from 'common/state/featureFlagsState'

import { getTwapVariant, type TwapVariant } from '../utils/twapVariant.utils'

export const twapVariantAtom = atom<TwapVariant>((get) => {
  if (get(featureFlagsAtom).isDcaEnabled !== true) return 'twap'
  return getTwapVariant(get(locationSearchParamsAtom)) ?? 'twap'
})

export const lastTwapVariantAtom = atomWithStorage<TwapVariant>(
  'lastAdvancedOrderMode:v0',
  'twap',
  getJotaiIsolatedStorage(),
  { getOnInit: true },
)
