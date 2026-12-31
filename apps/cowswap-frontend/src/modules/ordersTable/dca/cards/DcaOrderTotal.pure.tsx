import type { ReactNode } from 'react'

import { Trans } from '@lingui/react/macro'

import * as styledEl from './DcaOrderCard.styled'

import type { DcaOrderCardProps } from './DcaOrderCard.pure'

export function DcaOrderTotal(props: DcaOrderCardProps): ReactNode {
  const { totalSold, totalReceived, filled, numOfParts, skipped } = props
  return (
    <styledEl.Progress>
      <strong>
        {filled === 0 && totalSold ? (
          <Trans>{totalSold} spent</Trans>
        ) : (
          <>
            {totalSold ?? '—'} → {totalReceived ?? '—'}
          </>
        )}
      </strong>
      <styledEl.Secondary>
        {filled !== undefined && (
          <Trans>
            {filled} of {numOfParts} filled
          </Trans>
        )}
        {skipped !== undefined && skipped > 0 && (
          <>
            {' '}
            · <Trans>{skipped} skipped</Trans>
          </>
        )}
      </styledEl.Secondary>
    </styledEl.Progress>
  )
}
