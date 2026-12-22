import { atomWithStorage } from 'jotai/utils'

import { getJotaiIsolatedStorage } from '@cowprotocol/core'

import type { AdvancedOrderVariant } from '../const/common'

export const lastAdvancedOrderVariantAtom = atomWithStorage<AdvancedOrderVariant>(
  'lastAdvancedOrderMode:v0',
  'twap',
  getJotaiIsolatedStorage(),
  { getOnInit: true },
)
