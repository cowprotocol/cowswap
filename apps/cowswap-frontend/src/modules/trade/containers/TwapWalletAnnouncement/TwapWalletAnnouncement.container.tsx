import { useAtom, useStore } from 'jotai'
import { atomWithStorage } from 'jotai/utils'
import { type CSSProperties, Fragment, type ReactNode, type RefObject, useEffect, useRef } from 'react'

import { useIsWindowVisible, useReducedMotionPreference } from '@cowprotocol/common-hooks'

import { useLingui } from '@lingui/react/macro'
import { X } from 'react-feather'

import { BANNER_IDS } from 'common/constants/banners'
import { Routes } from 'common/constants/routes'
import { parameterizeTradeRoute, useTradeTypeInfoFromUrl } from 'common/modules/tradeNavigation'

import * as styledEl from './TwapWalletAnnouncement.styled'

import { useCanShowTwapPromotion } from '../../hooks/useCanShowTwapPromotion'
import { useGetTradeUrlParams } from '../../hooks/useGetTradeUrlParams'
import { twapAnnouncementPhaseAtom } from '../../state/twapAnnouncementPhase.atoms'

const dismissedAtom = atomWithStorage(BANNER_IDS.TWAP_ALL_WALLETS, false, undefined, { getOnInit: true })

export function TwapWalletAnnouncement(): ReactNode {
  const { t } = useLingui()
  const route = useTradeTypeInfoFromUrl()?.route
  const canShow = useCanShowTwapPromotion()
  const [dismissed, setDismissed] = useAtom(dismissedAtom)
  const getTradeUrlParams = useGetTradeUrlParams()
  const onTwap = route === Routes.ADVANCED_ORDERS

  const show = !dismissed && canShow && (onTwap || route === Routes.SWAP || route === Routes.LIMIT_ORDERS)
  const banner = useAnnouncementWave(show)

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
            <span>{waveWords(t`No Safe needed.`, twapLink.description.split(' ').length)}</span>
          </>
        )}
      </styledEl.Message>
      {!onTwap && (
        <styledEl.TryLink to={parameterizeTradeRoute(getTradeUrlParams(twapLink), twapLink.route, true)}>
          {twapLink.label}
          <svg
            width="12"
            height="12"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M5 12h14M13 6l6 6-6 6" />
          </svg>
          <styledEl.Glint aria-hidden="true" />
        </styledEl.TryLink>
      )}
      <styledEl.Dismiss type="button" aria-label={t`Dismiss TWAP announcement`} onClick={() => setDismissed(true)}>
        <X size={18} aria-hidden="true" />
      </styledEl.Dismiss>
    </styledEl.Banner>
  )
}

function useAnnouncementWave(show: boolean): RefObject<HTMLElement | null> {
  const banner = useRef<HTMLElement>(null)
  const store = useStore()
  const visible = useIsWindowVisible()
  const reduced = useReducedMotionPreference()

  useEffect(() => {
    const element = banner.current
    if (!element?.getAnimations || !show || !visible || reduced || store.get(twapAnnouncementPhaseAtom) !== 'unseen')
      return

    let started = false
    let mounted = true
    store.set(twapAnnouncementPhaseAtom, 'animating')
    const timer = window.setTimeout(
      () => {
        started = true
        element.dataset.wave = ''
        const animations = element.getAnimations({ subtree: true })
        void Promise.allSettled(animations.map((animation) => animation.finished)).then(() => {
          if (mounted) {
            delete element.dataset.wave
            store.set(twapAnnouncementPhaseAtom, 'seen')
          }
        })
      },
      performance.now() < 6000 ? 2000 : 400,
    )

    return () => {
      mounted = false
      window.clearTimeout(timer)
      delete element.dataset.wave
      store.set(twapAnnouncementPhaseAtom, started ? 'seen' : 'unseen')
    }
  }, [show, visible, reduced, store])

  return banner
}

function waveWords(text: string, offset = 0): ReactNode {
  return text.split(' ').map((word, i) => (
    <Fragment key={i}>
      {i > 0 && ' '}
      <styledEl.Word style={{ '--word': offset + i } as CSSProperties}>{word}</styledEl.Word>
    </Fragment>
  ))
}
