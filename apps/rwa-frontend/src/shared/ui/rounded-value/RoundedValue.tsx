import type { ReactNode } from 'react'

import { formatExactPercent, formatExactUsd, formatPercent, formatUsd, isBelowPrecision } from '@/shared/lib/format'
import { Tooltip } from '@/shared/ui/tooltip'

interface RoundedUsdProps {
  value: number | null | undefined
  alwaysShowExact?: boolean
}

interface RoundedValueProps {
  children: string
  exact: string
  alwaysShowExact?: boolean
}

export function RoundedPercent({ value }: { value: number | null | undefined }): ReactNode {
  return <RoundedValue exact={formatExactPercent(value)}>{formatPercent(value)}</RoundedValue>
}

export function RoundedUsd({ value, alwaysShowExact }: RoundedUsdProps): ReactNode {
  return (
    <RoundedValue exact={formatExactUsd(value)} alwaysShowExact={alwaysShowExact && typeof value === 'number'}>
      {formatUsd(value)}
    </RoundedValue>
  )
}

export function RoundedValue({ children, exact, alwaysShowExact = false }: RoundedValueProps): ReactNode {
  return alwaysShowExact || isBelowPrecision(children) ? <Tooltip content={exact}>{children}</Tooltip> : children
}
