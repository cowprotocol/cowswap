import { atom } from 'jotai'

export const twapAnnouncementPhaseAtom = atom<'unseen' | 'animating' | 'seen'>('unseen')
