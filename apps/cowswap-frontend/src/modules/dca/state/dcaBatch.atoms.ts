import { atom } from 'jotai'

import { isSafeViaWcAtom, isSafeWalletAtom } from '@cowprotocol/wallet'

import { canonicalBatchScheduleAtom } from 'modules/trade'

import { featureFlagsAtom } from 'common/state/featureFlagsState'

export const isDcaEoaAtom = atom(
  (get) => !!get(featureFlagsAtom).isTwapEoaEnabled && !get(isSafeWalletAtom) && !get(isSafeViaWcAtom),
)

export const dcaBatchScheduleAtom = atom((get) => (get(isDcaEoaAtom) ? get(canonicalBatchScheduleAtom) : undefined))
