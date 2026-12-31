import type { ReactNode } from 'react'

import { Trans, useLingui } from '@lingui/react/macro'

import * as styledEl from './DcaOrderCard.styled'
import { DcaProgressBar, type DcaProgressBarProps } from './DcaProgressBar.pure'

interface DcaOrderProgressProps extends DcaProgressBarProps {
  warning?: ReactNode
  scheduled?: number
}

export function DcaOrderProgress(props: DcaOrderProgressProps): ReactNode {
  const { filled, numOfParts, skipped, open, scheduled, warning } = props
  const { t } = useLingui()
  const counts = [skipped && t`${skipped} skipped`, open && t`${open} open`, scheduled && t`${scheduled} scheduled`]
    .filter(Boolean)
    .join(' · ')
  const percent = filled !== undefined && numOfParts > 0 ? Math.round((100 * filled) / numOfParts) : undefined
  return (
    <styledEl.Progress>
      <strong>
        {percent === undefined ? (
          '—'
        ) : (
          <Trans>
            {filled} of {numOfParts} filled ({percent}%)
          </Trans>
        )}
      </strong>
      <DcaProgressBar numOfParts={numOfParts} filled={filled} skipped={skipped} />
      {warning ?? <styledEl.Secondary>{counts}</styledEl.Secondary>}
    </styledEl.Progress>
  )
}
