import type { ReactNode } from 'react'

import { formatExactPercent, formatExactUsd, formatPercent, formatUsd, isBelowPrecision } from '@/shared/lib/format'
import { Tooltip } from '@/shared/ui/tooltip'

interface RoundedValueProps {
  children: string
  exact: string
}

export function RoundedPercent({ value }: { value: number | null | undefined }): ReactNode {
  return <RoundedValue exact={formatExactPercent(value)}>{formatPercent(value)}</RoundedValue>
}

export function RoundedUsd({ value }: { value: number | null | undefined }): ReactNode {
  return <RoundedValue exact={formatExactUsd(value)}>{formatUsd(value)}</RoundedValue>
}

export function RoundedValue({ children, exact }: RoundedValueProps): ReactNode {
  return isBelowPrecision(children) ? <Tooltip content={exact}>{children}</Tooltip> : children
}
