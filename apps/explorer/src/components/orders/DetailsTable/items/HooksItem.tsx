import { PropsWithChildren, ReactNode } from 'react'

import { DetailRow } from '../../../common/DetailRow'
import { DetailsTableTooltips } from '../detailsTableTooltips'

type HooksItemProps = PropsWithChildren<{ isNested?: boolean }>

export function HooksItem({ children, isNested }: HooksItemProps): ReactNode {
  return (
    <DetailRow label="Hooks" tooltipText={DetailsTableTooltips.hooks} isNested={isNested} stack>
      {children}
    </DetailRow>
  )
}
