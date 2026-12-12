import { useAtom, useStore } from 'jotai'
import { atomWithStorage } from 'jotai/utils'
import { Fragment, type ReactNode, type RefObject, useEffect, useRef } from 'react'

import { useIsWindowVisible, useReducedMotionPreference } from '@cowprotocol/common-hooks'

import { useLingui } from '@lingui/react/macro'
import { ArrowRight, X } from 'react-feather'

import { BANNER_IDS } from 'common/constants/banners'
import { Routes, type RoutesValues } from 'common/constants/routes'
import { parameterizeTradeRoute, useTradeTypeInfoFromUrl } from 'common/modules/tradeNavigation'
import { wait } from 'common/utils/wait'

import * as styledEl from './TwapWalletAnnouncement.styled'
import { playAnnouncementWave } from './TwapWalletAnnouncement.utils'

import { useCanShowTwapPromotion } from '../../hooks/useCanShowTwapPromotion'
import { useGetTradeUrlParams } from '../../hooks/useGetTradeUrlParams'
import { twapAnnouncementPhaseAtom } from '../../state/twapAnnouncementPhase.atoms'

import type { AnimationPlaybackControls } from 'framer-motion'

const dismissedAtom = atomWithStorage(BANNER_IDS.TWAP_ALL_WALLETS, false, undefined, { getOnInit: true })

export function TwapWalletAnnouncement(): ReactNode {
  const { t } = useLingui()
  const route = useTradeTypeInfoFromUrl()?.route
  const canShow = useCanShowTwapPromotion()
  const [dismissed, setDismissed] = useAtom(dismissedAtom)
  const getTradeUrlParams = useGetTradeUrlParams()
  const onTwap = route === Routes.ADVANCED_ORDERS

  const show = !dismissed && canShow && (onTwap || route === Routes.SWAP || route === Routes.LIMIT_ORDERS)
  const banner = useAnnouncementWave(show ? route : undefined)

  if (!show) return null

  const twapLink = {
    route: Routes.ADVANCED_ORDERS,
    label: t`Try TWAP`,
    description: t`TWAP now works with all wallets.`,
  }

  return (
    <styledEl.Banner ref={banner}>
      <styledEl.Badge>{t`New`}</styledEl.Badge>
      <styledEl.Message>
        <strong>{waveWords(twapLink.description)}</strong>
        {onTwap && (
          <>
            {' '}
            <span>{waveWords(t`No Safe needed.`)}</span>
          </>
        )}
      </styledEl.Message>
      {!onTwap && (
        <styledEl.TryLink to={parameterizeTradeRoute(getTradeUrlParams(twapLink), twapLink.route, true)}>
          {twapLink.label}
          <ArrowRight size={12} strokeWidth={2.6} aria-hidden="true" />
          <styledEl.Glint aria-hidden="true" />
        </styledEl.TryLink>
      )}
      <styledEl.Dismiss type="button" aria-label={t`Dismiss TWAP announcement`} onClick={() => setDismissed(true)}>
        <X size={18} aria-hidden="true" />
      </styledEl.Dismiss>
    </styledEl.Banner>
  )
}

function useAnnouncementWave(route: RoutesValues | undefined): RefObject<HTMLElement | null> {
  const banner = useRef<HTMLElement>(null)
  const store = useStore()
  const visible = useIsWindowVisible()
  const reduced = useReducedMotionPreference()

  useEffect(() => {
    const element = banner.current
    if (!element || !route || !visible || reduced || store.get(twapAnnouncementPhaseAtom) !== 'unseen') return

    let active = true
    let playback: AnimationPlaybackControls | undefined
    store.set(twapAnnouncementPhaseAtom, 'animating')

    function finish(): void {
      if (!active) return
      active = false
      store.set(twapAnnouncementPhaseAtom, playback ? 'seen' : 'unseen')
    }

    void Promise.all([import('framer-motion'), wait(performance.now() < 6000 ? 2000 : 400)])
      .then(async ([motion]) => {
        if (!active) return
        playback = playAnnouncementWave(element, motion)
        await playback
      })
      .then(finish, finish)

    return () => {
      if (active) playback?.complete()
      finish()
    }
  }, [route, visible, reduced, store])

  return banner
}

function waveWords(text: string): ReactNode {
  return text.split(' ').map((word, i) => (
    <Fragment key={i}>
      {i > 0 && ' '}
      <styledEl.Word>{word}</styledEl.Word>
    </Fragment>
  ))
}
