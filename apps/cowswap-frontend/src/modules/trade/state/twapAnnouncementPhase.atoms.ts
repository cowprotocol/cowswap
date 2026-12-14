import { atom } from 'jotai'
import { atomWithStorage } from 'jotai/utils'

import { BANNER_IDS } from 'common/constants/banners'

/**
 * The banner wave plays at most once per page load across Swap, Limit, Hooks, and TWAP.
 * If the user switches tabs before the wave starts, it can play on the next eligible tab.
 * Once the wave starts, it counts as seen, even if the user switches tabs mid-wave.
 */
export const twapAnnouncementPhaseAtom = atom<'unseen' | 'animating' | 'seen'>('unseen')

export const twapAnnouncementDismissedAtom = atomWithStorage(BANNER_IDS.TWAP_ALL_WALLETS, false, undefined, {
  getOnInit: true,
})
