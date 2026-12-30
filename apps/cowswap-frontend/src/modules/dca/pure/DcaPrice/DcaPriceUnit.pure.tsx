import { memo, type ReactNode } from 'react'

import { type Token } from '@cowprotocol/currency'
import { TokenLogo } from '@cowprotocol/tokens'
import { SegmentedRadioGroup } from '@cowprotocol/ui'

import { useLingui } from '@lingui/react/macro'

import { DcaPriceToken } from './DcaPriceToken.pure'

export const DcaPriceUnit = memo(function DcaPriceUnit({
  token,
  unit,
  canSwitch,
  onChange,
}: {
  token?: Token
  unit: 'token' | 'usd'
  canSwitch: boolean
  onChange(unit: 'token' | 'usd'): void
}): ReactNode {
  const { t } = useLingui()
  if (!token?.symbol) return null
  if (!canSwitch) return <DcaPriceToken token={token} />

  return (
    <SegmentedRadioGroup<'token' | 'usd'>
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
