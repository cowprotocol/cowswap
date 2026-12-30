import type { ReactNode } from 'react'

import type { Fraction } from '@cowprotocol/currency'
import { NewTooltip } from '@cowprotocol/ui'

import { Trans, useLingui } from '@lingui/react/macro'
import styled from 'styled-components/macro'

const MarketTooltip = styled(NewTooltip)`
  cursor: help;
  text-decoration: underline dotted;
  text-underline-offset: 3px;
`

export function DcaMarketLabel({
  isCap,
  market,
  base,
  quote,
}: {
  isCap: boolean
  market?: Fraction
  base?: string
  quote?: string
}): ReactNode {
  const { t } = useLingui()
  const price = market?.toSignificant(6, { groupSeparator: ',' })
  if (!price || !base || !quote) return <span>{isCap ? t`Max price vs market` : t`Min price vs market`}</span>

  return (
    <span>
      {isCap ? t`Max price` : t`Min price`}{' '}
      <MarketTooltip content={t`${price} ${quote} per ${base}`}>
        <Trans>vs market</Trans>
      </MarketTooltip>
    </span>
  )
}
