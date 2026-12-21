import { useAtomValue, useStore } from 'jotai'
import { type ReactNode, useEffect, useRef, useState } from 'react'

import { useIsWindowVisible, useReducedMotionPreference } from '@cowprotocol/common-hooks'

import { useLingui } from '@lingui/react/macro'

import { wait } from 'common/utils/wait'

import { twapMomentPlayedAtom, twapMomentShowingsAtom, twapVisitedAtom } from './twapTabMoment.atoms'
import * as styledEl from './TwapTabMoment.styled'
import { playTwapTabMoment } from './twapTabMoment.utils'

import { canShowTwapPromotionAtom } from '../../../state/canShowTwapPromotion.atoms'
import { twapAnnouncementDismissedAtom, twapAnnouncementPhaseAtom } from '../../../state/twapAnnouncementPhase.atoms'

export function TwapTabMoment({ label, isDropdownVisible }: { label: string; isDropdownVisible: boolean }): ReactNode {
  const { t } = useLingui()
  const store = useStore()
  const visited = useAtomValue(twapVisitedAtom)
  const played = useAtomValue(twapMomentPlayedAtom)
  const showings = useAtomValue(twapMomentShowingsAtom)
  const announcement = useAtomValue(twapAnnouncementPhaseAtom)
  const dismissed = useAtomValue(twapAnnouncementDismissedAtom)
  const eligible = useAtomValue(canShowTwapPromotionAtom)
  const reduced = useReducedMotionPreference()
  const visible = useIsWindowVisible()
  const moment = useRef<HTMLSpanElement>(null)
  const [animate, setAnimate] = useState<typeof import('framer-motion').animate>()
  const playing = !!animate
  const canPlay =
    eligible && !visited && !dismissed && !reduced && visible && (isDropdownVisible || announcement !== 'animating')
  const newLabel = t`New`

  useEffect(() => {
    if (!canPlay || played || showings >= 3) return

    let active = true
    const desktopDelay = announcement === 'seen' ? 400 : 2000
    void Promise.all([import('framer-motion'), wait(isDropdownVisible ? 0 : desktopDelay)]).then(
      ([motion]) => {
        if (
          !active ||
          store.get(twapAnnouncementDismissedAtom) ||
          store.get(twapMomentPlayedAtom) ||
          store.get(twapMomentShowingsAtom) >= 3 ||
          (!isDropdownVisible && store.get(twapAnnouncementPhaseAtom) === 'animating')
        )
          return

        store.set(twapMomentPlayedAtom, true)
        store.set(twapMomentShowingsAtom, (count) => count + 1)
        setAnimate(() => motion.animate)
      },
      () => undefined,
    )

    return () => {
      active = false
    }
  }, [announcement, canPlay, isDropdownVisible, played, showings, store])

  useEffect(() => {
    if (!animate) return
    const element = moment.current
    const tab = element?.closest<HTMLElement>('a, button')
    if (!canPlay || !element || !tab) {
      setAnimate(undefined)
      return
    }

    const playback = playTwapTabMoment(element, tab, animate)
    const finish = (): void => setAnimate(undefined)
    tab.addEventListener('pointerenter', finish)
    tab.addEventListener('focus', finish)
    void playback.then(finish, finish)

    return () => {
      tab.removeEventListener('pointerenter', finish)
      tab.removeEventListener('focus', finish)
      playback.stop()
    }
  }, [animate, canPlay, label, newLabel])

  return (
    <styledEl.Moment
      $isDropdownVisible={isDropdownVisible}
      ref={moment}
      data-twap-moment=""
      data-running={playing ? '' : undefined}
    >
      <span className="label">
        <span className="base">{label}</span>
        {playing && (
          <>
            {animatedWord('leaving', label)}
            {animatedWord('new', newLabel)}
            {animatedWord('returning', label)}
          </>
        )}
      </span>
      {playing && (
        <>
          <span className="pill" aria-hidden="true">
            <i />
          </span>
          <span className="ring" aria-hidden="true" />
          <span className="sparkle" aria-hidden="true" />
          <span className="sparkle" aria-hidden="true" />
        </>
      )}
    </styledEl.Moment>
  )
}

function animatedWord(className: string, word: string): ReactNode {
  return (
    <span aria-hidden="true" className={`word ${className}`}>
      {Array.from(word, (letter, i) => (
        <span key={i}>{letter}</span>
      ))}
    </span>
  )
}
