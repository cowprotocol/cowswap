import { atom } from 'jotai'

/**
 * The banner wave plays at most once per page load across Swap, Limit, and TWAP.
 * If the user switches tabs before the wave starts, it can play on the next eligible tab.
 * Once the wave starts, it counts as seen, even if the user switches tabs mid-wave.
 */
export const twapAnnouncementPhaseAtom = atom<'unseen' | 'animating' | 'seen'>('unseen')
