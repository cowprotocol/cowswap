import type { ReactNode } from 'react'

import { Trans } from '@lingui/react/macro'
import styled from 'styled-components/macro'

import type { TwapOrderItem } from 'modules/twap'

import { getTwapPartWindow } from 'common/utils/getTwapPartStartTime.utils'

interface DcaSchedulePreviewProps {
  order: TwapOrderItem
}

const Schedule = styled.div`
  padding: 16px;
  display: grid;
  gap: 8px;
  font-size: 13px;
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
  const indices = n > 5 ? [0, 1, 2, n - 1] : Array.from({ length: n }, (_, i) => i)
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
    </Schedule>
  )
}
