import type { ReactNode } from 'react'

import {
  EMPTY_VALUE,
  formatCompactUsd,
  formatExactPercent,
  formatExactUsd,
  formatPercent,
  formatUsd,
} from '@/shared/lib/format'
import { Tooltip } from '@/shared/ui/tooltip'

interface RoundedNumberProps {
  value: number | null | undefined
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

export function RoundedUsd({ value }: RoundedNumberProps): ReactNode {
  return <RoundedValue exact={formatExactUsd(value)}>{formatUsd(value)}</RoundedValue>
}

export function RoundedValue({ children, exact }: RoundedValueProps): ReactNode {
  return children === EMPTY_VALUE ? children : <Tooltip content={exact}>{children}</Tooltip>
}
