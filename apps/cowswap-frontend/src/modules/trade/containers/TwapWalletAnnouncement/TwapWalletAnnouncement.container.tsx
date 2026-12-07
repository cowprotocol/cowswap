import { useAtom } from 'jotai'
import { atomWithStorage } from 'jotai/utils'
import { type ReactNode } from 'react'

import { Trans, useLingui } from '@lingui/react/macro'
import { ArrowRight, X } from 'react-feather'

import { BANNER_IDS } from 'common/constants/banners'
import { Routes } from 'common/constants/routes'
import { parameterizeTradeRoute, useTradeTypeInfoFromUrl } from 'common/modules/tradeNavigation'

import * as styledEl from './TwapWalletAnnouncement.styled'

import { useCanShowTwapPromotion } from '../../hooks/useCanShowTwapPromotion'
import { useGetTradeUrlParams } from '../../hooks/useGetTradeUrlParams'

const dismissedAtom = atomWithStorage(BANNER_IDS.TWAP_ALL_WALLETS, false, undefined, { getOnInit: true })

export function TwapWalletAnnouncement(): ReactNode {
  const { t } = useLingui()
  const route = useTradeTypeInfoFromUrl()?.route
  const canShow = useCanShowTwapPromotion()
  const [dismissed, setDismissed] = useAtom(dismissedAtom)
  const getTradeUrlParams = useGetTradeUrlParams()
  const onTwap = route === Routes.ADVANCED_ORDERS

  if (dismissed || !canShow || (!onTwap && route !== Routes.SWAP && route !== Routes.LIMIT_ORDERS)) return null

  const twapLink = {
    route: Routes.ADVANCED_ORDERS,
    label: t`Try TWAP`,
    description: t`TWAP now works with all wallets.`,
  }

  return (
    <styledEl.Banner>
      <styledEl.Badge>{t`New`}</styledEl.Badge>
      <styledEl.Message>
        <strong>{twapLink.description}</strong>
        {onTwap && (
          <>
            {' '}
            <span>
              <Trans>No Safe needed.</Trans>
            </span>
          </>
        )}
      </styledEl.Message>
      {!onTwap && (
        <styledEl.TryLink to={parameterizeTradeRoute(getTradeUrlParams(twapLink), twapLink.route, true)}>
          {twapLink.label}
          <ArrowRight size={13} aria-hidden="true" />
        </styledEl.TryLink>
      )}
      <styledEl.Dismiss type="button" aria-label={t`Dismiss TWAP announcement`} onClick={() => setDismissed(true)}>
        <X size={14} aria-hidden="true" />
      </styledEl.Dismiss>
    </styledEl.Banner>
  )
}
