import { atomWithStorage } from 'jotai/utils'

import { getJotaiIsolatedStorage } from '@cowprotocol/core'

import type { TwapVariant } from '../utils/twapVariant.utils'

export const lastAdvancedOrderModeAtom = atomWithStorage<TwapVariant>(
  'lastAdvancedOrderMode:v0',
  'twap',
  getJotaiIsolatedStorage(),
  { getOnInit: true },
)
