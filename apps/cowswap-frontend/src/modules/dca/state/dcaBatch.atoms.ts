import { atom } from 'jotai'

import { isSafeViaWcAtom, isSafeWalletAtom } from '@cowprotocol/wallet'

import { canonicalBatchScheduleAtom } from 'modules/trade'

import { featureFlagsAtom } from 'common/state/featureFlagsState'

export const isEoaTwapAtom = atom(
  (get) => !!get(featureFlagsAtom).isTwapEoaEnabled && !get(isSafeWalletAtom) && !get(isSafeViaWcAtom),
)

export const dcaBatchScheduleAtom = atom((get) => (get(isEoaTwapAtom) ? get(canonicalBatchScheduleAtom) : undefined))
