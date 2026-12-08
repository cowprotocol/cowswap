import { UI } from '@cowprotocol/ui'

import { transparentize } from 'color2k'

import type { AnimationPlaybackControls, AnimationSequence, Easing } from 'framer-motion'

const PACE = 0.76
const OUT: Easing = [0.55, 0, 0.75, 0]
const SPRING: Easing = [0.34, 1.56, 0.64, 1]
const SOFT: Easing = [0.22, 1, 0.36, 1]

const liftOut = {
  opacity: [1, 0],
  y: [0, -8],
  filter: ['blur(0px)', 'blur(3px)'],
}

export function playTwapTabMoment(
  moment: HTMLElement,
  tab: HTMLElement,
  animate: typeof import('framer-motion').animate,
): AnimationPlaybackControls {
  const targets = (selector: string): Element[] => Array.from(moment.querySelectorAll(selector))
  const green = getComputedStyle(moment).getPropertyValue(UI.COLOR_SUCCESS).trim()
  const ink = getComputedStyle(tab).color
  const pill = targets('.pill')
  const [largeSparkle, smallSparkle] = targets('.sparkle')
  const ring = `0 0 0 5px ${transparentize(green, 0.84)}`

  const timeline: AnimationSequence = [
    [pill, { opacity: [0, 1], scale: [0.84, 1] }, { at: 0, duration: 0.48 * PACE, ease: SPRING }],
    [pill, { opacity: [1, 0], scale: [1, 1.06] }, { at: 2.56 * PACE, duration: 0.54 * PACE, ease: SOFT }],
    [targets('.pill i'), { x: ['-130%', '260%'] }, { at: PACE, duration: 0.78 * PACE, ease: SOFT }],
    [
      targets('.leaving > span'),
      liftOut,
      { at: 0.09 * PACE, delay: (i) => i * 0.045 * PACE, duration: 0.28 * PACE, ease: OUT },
    ],
    [
      targets('.new > span'),
      { opacity: [0, 1], y: [10, 0], scale: [0.86, 1], filter: ['blur(4px)', 'blur(0px)'] },
      { at: 0.34 * PACE, delay: (i) => i * 0.065 * PACE, duration: 0.58 * PACE, ease: SPRING },
    ],
    [
      targets('.new > span'),
      liftOut,
      { at: 1.9 * PACE, delay: (i) => i * 0.045 * PACE, duration: 0.28 * PACE, ease: OUT },
    ],
    [
      targets('.returning > span'),
      {
        opacity: [0, 1, 1],
        y: [10, -2, 0],
        filter: ['blur(3px)', 'blur(0px)', 'blur(0px)'],
        color: [green, green, ink],
      },
      { at: 2.08 * PACE, delay: (i) => i * 0.085 * PACE, duration: 0.64 * PACE, times: [0, 0.55, 1], ease: SOFT },
    ],
    [
      largeSparkle,
      { opacity: [0, 1, 0], scale: [0, 1.15, 0], rotate: [0, 70, 120] },
      { at: 0.56 * PACE, duration: 0.86 * PACE, times: [0, 0.45, 1], ease: SOFT },
    ],
    [
      smallSparkle,
      { opacity: [0, 1, 0], scale: [0, 1, 0], rotate: [0, -60, -110] },
      { at: 0.7 * PACE, duration: 0.76 * PACE, times: [0, 0.45, 1], ease: SOFT },
    ],
    [
      targets('.ring'),
      { boxShadow: ['0 0 0 0 transparent', ring, '0 0 0 10px transparent'] },
      { at: 2.42 * PACE, duration: 0.73 * PACE, times: [0, 0.49, 1], ease: 'easeOut' },
    ],
  ]

  return animate(timeline, { repeat: 1, repeatDelay: 0.12 })
}
