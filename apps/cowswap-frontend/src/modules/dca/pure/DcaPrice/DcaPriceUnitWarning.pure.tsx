import type { ReactNode } from 'react'

import { Trans, useLingui } from '@lingui/react/macro'

import * as styledEl from './styles'

import { formatSliderPercent } from '../../utils/dcaPriceProtection.utils'

import type { PriceUnitWarning } from '../../hooks/useDcaPriceUnitWarning'

interface DcaPriceUnitWarningProps {
  entered: string
  quoteSymbol?: string
  baseSymbol?: string
  delta?: number
  unitWarning: PriceUnitWarning
  applyDollarValue(): void
}

export function DcaPriceUnitWarning(props: DcaPriceUnitWarningProps): ReactNode {
  const { entered, quoteSymbol, baseSymbol, delta = 0, unitWarning, applyDollarValue } = props
  const { t } = useLingui()
  const multiple = Math.floor(1 + delta / 100)
  const premium = formatSliderPercent(delta)
  return (
    <styledEl.PriceWarning>
      {delta > 100 && delta % 100 === 0
        ? t`${entered} ${quoteSymbol} per ${baseSymbol} is ${multiple} times the market price.`
        : multiple >= 2
          ? t`${entered} ${quoteSymbol} per ${baseSymbol} is more than ${multiple} times the market price.`
          : t`${entered} ${quoteSymbol} per ${baseSymbol} is less than half the market price.`}
      <br />
      <Trans>Did you mean ${entered}?</Trans>{' '}
      <styledEl.PriceWarningAction type="button" $ownLine={false} onClick={applyDollarValue}>
        <Trans>Switch to dollars</Trans>
      </styledEl.PriceWarningAction>
      <label>
        <input
          type="checkbox"
          checked={unitWarning.accepted}
          onChange={(event) => unitWarning.onAccept(event.target.checked)}
        />{' '}
        <Trans>
          Keep {entered} {quoteSymbol} per {baseSymbol} ({premium})
        </Trans>
      </label>
    </styledEl.PriceWarning>
  )
}
