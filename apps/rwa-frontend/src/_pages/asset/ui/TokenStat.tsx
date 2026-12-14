import type { ReactNode } from 'react'

import { formatTokenStat } from '../lib/tokenStat'

import { formatExactUsd } from '@/shared/lib/format'
import { RoundedValue } from '@/shared/ui/rounded-value'

export function TokenStat({ value }: { value: number | null | undefined }): ReactNode {
  return <RoundedValue exact={formatExactUsd(value)}>{formatTokenStat(value)}</RoundedValue>
}
