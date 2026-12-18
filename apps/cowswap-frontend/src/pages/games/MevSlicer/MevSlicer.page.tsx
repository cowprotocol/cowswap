import { ReactNode } from 'react'

import imgNinjaCowSrc from '@cowprotocol/assets/cow-swap/ninja-cow.png'
import { PAGE_TITLES } from '@cowprotocol/common-const'
import { ButtonPrimary } from '@cowprotocol/ui'

import { t } from '@lingui/core/macro'
import { Trans, useLingui } from '@lingui/react/macro'

import { PageTitle } from 'modules/application'

import { CowSwapAnalyticsCategory, toCowSwapGtmEvent } from 'common/analytics/types'

import * as styledEl from './MevSlicer.styled'

const GAME_URL = 'https://mevslicer.netlify.app/'

export default function MevSlicer(): ReactNode {
  const { i18n } = useLingui()

  return (
    <styledEl.Wrapper>
      <PageTitle title={i18n._(PAGE_TITLES.MEV_SLICER)} />
      <styledEl.Intro>
        <p>
          <Trans>This CoW doesn&apos;t run away any more! Not from MEV!</Trans>
        </p>
        <p>
          <Trans>Now is the time to take some action!</Trans> -{' '}
          <strong>
            <Trans>Let&apos;s slice some</Trans>{' '}
            <span role="img" aria-label={t`sandwich-icon`}>
              🥪
            </span>
            !
          </strong>
        </p>
      </styledEl.Intro>

      <styledEl.HeroImage src={imgNinjaCowSrc} alt={t`Ninja Cow`} />

      <ButtonPrimary
        padding="8px"
        $borderRadius="8px"
        onClick={openGame}
        data-click-event={toCowSwapGtmEvent({
          category: CowSwapAnalyticsCategory.GAMES,
          action: 'Playing MEV Slicer game',
        })}
      >
        <Trans>Play MEV Slicer</Trans>
      </ButtonPrimary>
    </styledEl.Wrapper>
  )
}

function openGame(): void {
  window?.open(GAME_URL, '_blank', 'noopener,noreferrer')?.focus()
}
