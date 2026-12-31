import type { ReactNode } from 'react'

import { Trans } from '@lingui/react/macro'

import * as styledEl from './DcaOrderCard.styled'

interface DcaOrderHeaderProps {
  history: boolean
}

export function DcaOrderHeader(props: DcaOrderHeaderProps): ReactNode {
  return (
    <styledEl.Container>
      <style>{styledEl.responsive}</style>
      <styledEl.Header data-history={props.history}>
        <span>
          <Trans>Plan</Trans>
        </span>
        <span>{props.history ? <Trans>Avg. fill</Trans> : <Trans>Price limit</Trans>}</span>
        <span>{props.history ? <Trans>Ended</Trans> : <Trans>Next</Trans>}</span>
        <span>{props.history ? <Trans>Total</Trans> : <Trans>Progress</Trans>}</span>
        <span>
          <Trans>Status</Trans>
        </span>
      </styledEl.Header>
    </styledEl.Container>
  )
}
