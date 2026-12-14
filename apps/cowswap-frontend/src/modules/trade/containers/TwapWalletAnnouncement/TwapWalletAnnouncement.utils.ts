import { UI } from '@cowprotocol/ui'

import * as styledEl from './TwapWalletAnnouncement.styled'

import type { AnimationPlaybackControls, Transition } from 'framer-motion'

const bump = { duration: 0.5, times: [0, 0.4, 1], ease: [0.34, 1.56, 0.64, 1] } satisfies Transition

export function playAnnouncementWave(
  banner: HTMLElement,
  { animate, stagger }: typeof import('framer-motion'),
): AnimationPlaybackControls {
  const targets = (selector: string): NodeListOf<Element> => banner.querySelectorAll(selector)
  const textColor = `var(${UI.COLOR_SUCCESS_TEXT})`

  return animate([
    [targets(`${styledEl.Badge}`), { scale: [1, 1.18, 1] }, { ...bump, at: 0 }],
    [
      targets(`${styledEl.Word}`),
      { y: [0, -3, 0], color: [textColor, `var(${UI.COLOR_SUCCESS})`, textColor] },
      {
        at: 0.12,
        delay: stagger(0.07),
        duration: 0.5,
        times: [0, 0.45, 1],
        ease: [0.3, 0.7, 0.4, 1],
      },
    ],
    [targets('a'), { y: [0, -2, 0] }, { ...bump, at: 0.8 }],
    [
      targets(`${styledEl.Glint}`),
      { '--glint-angle': ['0deg', '360deg'], opacity: [0, 1, 1, 0] },
      { at: 1, duration: 1.2, ease: 'linear', opacity: { times: [0, 0, 0.85, 1] } },
    ],
    [targets('a svg'), { '--nudge-progress': [0, 1, 0, 1, 0] }, { at: 1.8, duration: 1.2, ease: 'easeInOut' }],
  ])
}
