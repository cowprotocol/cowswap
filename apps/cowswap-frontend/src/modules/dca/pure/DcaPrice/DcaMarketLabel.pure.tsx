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

interface DcaMarketLabelProps {
  isCap: boolean
  market?: Fraction
  base?: string
  quote?: string
}

export function DcaMarketLabel(props: DcaMarketLabelProps): ReactNode {
  const { isCap, market, base, quote } = props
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
