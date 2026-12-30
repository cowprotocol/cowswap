import { memo, type ReactNode } from 'react'

import { type Token } from '@cowprotocol/currency'
import { TokenLogo } from '@cowprotocol/tokens'
import { SegmentedRadioGroup } from '@cowprotocol/ui'

import { useLingui } from '@lingui/react/macro'

import { DcaPriceToken } from './DcaPriceToken.pure'

import type { DcaPriceInputUnit } from '../../dcaPrice.types'

interface DcaPriceUnitProps {
  token?: Token
  unit: DcaPriceInputUnit
  canSwitch: boolean
  onChange(unit: DcaPriceInputUnit): void
}

export const DcaPriceUnit = memo(function DcaPriceUnit(props: DcaPriceUnitProps): ReactNode {
  const { token, unit, canSwitch, onChange } = props
  const { t } = useLingui()
  if (!token?.symbol) return null
  if (!canSwitch) return <DcaPriceToken token={token} />

  return (
    <SegmentedRadioGroup<DcaPriceInputUnit>
      label={t`Price unit`}
      variant="fullWidth"
      value={unit}
      options={[
        { value: 'token', label: token.symbol, leadingIcon: <TokenLogo token={token} size={16} hideNetworkBadge /> },
        { value: 'usd', label: '$' },
      ]}
      onChange={onChange}
    />
  )
})
