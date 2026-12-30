import { atom } from 'jotai'

import { isSafeViaWcAtom, isSafeWalletAtom } from '@cowprotocol/wallet'

import { featureFlagsAtom } from 'common/state/featureFlagsState'

import { twapOrdersSettingsAtom } from './twapOrdersSettingsAtom'

import { customDeadlineToSeconds } from '../utils/deadlinePartsDisplay'

export const isEoaTwapAtom = atom(
  (get) => !!get(featureFlagsAtom).isTwapEoaEnabled && !get(isSafeWalletAtom) && !get(isSafeViaWcAtom),
)

export const twapRateInvertedAtom = atom(false)

export const twapDeadlineAtom = atom<number>((get) => {
  const { isCustomDeadline, customDeadline, deadline } = get(twapOrdersSettingsAtom)

  return isCustomDeadline ? customDeadlineToSeconds(customDeadline) : deadline / 1000
})

export const twapTimeIntervalAtom = atom<number>((get) => {
  const { numberOfPartsValue } = get(twapOrdersSettingsAtom)
  const seconds = get(twapDeadlineAtom)

  return Math.ceil(seconds / numberOfPartsValue)
})
