import type { ReactNode } from 'react'

import {
  EMPTY_VALUE,
  formatCompactUsd,
  formatExactPercent,
  formatExactUsd,
  formatPercent,
  formatUsd,
  isSameFormattedValue,
} from '@/shared/lib/format'
import { Tooltip } from '@/shared/ui/tooltip'

const APPROXIMATE_PREFIX = '≈ '

interface RoundedNumberProps {
  value: number | null | undefined
}

interface RoundedUsdProps extends RoundedNumberProps {
  approximate?: boolean
}

interface RoundedValueProps {
  children: string
  exact: string
}

export function RoundedCompactUsd({ value }: RoundedNumberProps): ReactNode {
  return <RoundedValue exact={formatExactUsd(value)}>{formatCompactUsd(value)}</RoundedValue>
}

export function RoundedPercent({ value }: RoundedNumberProps): ReactNode {
  return <RoundedValue exact={formatExactPercent(value)}>{formatPercent(value)}</RoundedValue>
}

export function RoundedUsd({ value, approximate = false }: RoundedUsdProps): ReactNode {
  const rounded = <RoundedValue exact={formatExactUsd(value)}>{formatUsd(value)}</RoundedValue>

  if (!approximate || value === null || value === undefined) return rounded

  return (
    <>
      {APPROXIMATE_PREFIX}
      {rounded}
    </>
  )
}

export function RoundedValue({ children, exact }: RoundedValueProps): ReactNode {
  return children === EMPTY_VALUE || isSameFormattedValue(children, exact) ? (
    children
  ) : (
    <Tooltip content={exact}>{children}</Tooltip>
  )
}
