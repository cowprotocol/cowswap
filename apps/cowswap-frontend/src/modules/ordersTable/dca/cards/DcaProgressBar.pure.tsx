import type { ReactNode } from 'react'

import * as styledEl from './DcaOrderCard.styled'

export interface DcaProgressBarProps {
  numOfParts: number
  filled?: number
  skipped?: number
  open?: number
}

export function DcaProgressBar(props: DcaProgressBarProps): ReactNode {
  const { numOfParts, filled, skipped } = props
  if (filled === undefined || numOfParts <= 0) return null

  return (
    <styledEl.ProgressBar aria-hidden>
      <span style={{ width: `${(100 * filled) / numOfParts}%` }} />
      {skipped !== undefined && <span style={{ width: `${(100 * skipped) / numOfParts}%` }} />}
    </styledEl.ProgressBar>
  )
}
