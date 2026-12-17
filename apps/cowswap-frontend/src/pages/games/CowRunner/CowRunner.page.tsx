import { ReactNode, useEffect } from 'react'

import { useCowAnalytics } from '@cowprotocol/analytics'
import { PAGE_TITLES } from '@cowprotocol/common-const'
import { CowGame } from '@cowprotocol/cow-runner-game'

import { t } from '@lingui/core/macro'
import { Trans, useLingui } from '@lingui/react/macro'

import { PageTitle } from 'modules/application'

import { CowSwapAnalyticsCategory } from 'common/analytics/types'

import * as styledEl from './CowRunner.styled'

export default function CowRunnerPage(): ReactNode {
  const { i18n } = useLingui()
  const cowAnalytics = useCowAnalytics()

  useEffect(() => {
    cowAnalytics.sendEvent({
      category: CowSwapAnalyticsCategory.GAMES,
      action: 'Playing CoW Runner game',
    })
  }, [cowAnalytics])

  return (
    <styledEl.Wrapper>
      <PageTitle title={i18n._(PAGE_TITLES.COW_RUNNER)} />
      <styledEl.Intro>
        <p>
          <Trans>Run! ...and try not getting sandwiched</Trans>{' '}
          <span role="img" aria-label={t`Sandwich icon`}>
            🥪
          </span>
          - <Trans>MEV is lethal these days!</Trans>
        </p>
      </styledEl.Intro>
      <styledEl.Content>
        <CowGame />
      </styledEl.Content>
    </styledEl.Wrapper>
  )
}
