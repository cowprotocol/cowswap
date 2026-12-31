import { useState, type ReactNode } from 'react'

import { UI } from '@cowprotocol/ui'

import { Trans } from '@lingui/react/macro'
import styled from 'styled-components/macro'

import type { TwapOrderItem } from 'modules/twap'

import { getTwapPartWindow } from 'common/utils/getTwapPartStartTime.utils'

interface DcaSchedulePreviewProps {
  order: { order: Pick<TwapOrderItem['order'], 'n' | 't' | 't0' | 'span'> }
}

const Schedule = styled.div`
  padding: 16px;
  display: grid;
  gap: 8px;
  font-size: 13px;
  button {
    cursor: pointer;
    color: var(${UI.COLOR_PRIMARY_PAPER});
    font-weight: 600;
  }
  div {
    display: flex;
    justify-content: space-between;
    gap: 8px;
    flex-wrap: wrap;
  }
`

export function DcaSchedulePreview(props: DcaSchedulePreviewProps): ReactNode {
  const { order } = props
  const { n, t0 } = order.order
  const [offset, setOffset] = useState(0)
  const limit = 10
  const indices = Array.from({ length: Math.min(limit, n - offset) }, (_, i) => i + offset)
  return (
    <Schedule>
      <strong>
        <Trans>Scheduled starts</Trans>
      </strong>
      {indices.map((index) => {
        const { start } = getTwapPartWindow(t0, index, order.order)
        return (
          <div key={index}>
            <span>#{index + 1}</span>
            <time dateTime={new Date(start * 1000).toISOString()}>
              {new Date(start * 1000).toLocaleString(undefined, {
                dateStyle: 'medium',
                timeStyle: 'short',
                timeZone: 'UTC',
              })}{' '}
              UTC
            </time>
          </div>
        )
      })}
      {n > limit && (
        <div>
          <button type="button" disabled={!offset} onClick={() => setOffset(offset - limit)}>
            <Trans>Previous</Trans>
          </button>
          <span>
            {offset + 1}–{offset + indices.length} / {n}
          </span>
          <button type="button" disabled={offset + limit >= n} onClick={() => setOffset(offset + limit)}>
            <Trans>Next</Trans>
          </button>
        </div>
      )}
    </Schedule>
  )
}
