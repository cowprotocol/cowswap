import { ReactNode } from 'react'

import { DateDisplay } from '../../../common/DateDisplay'
import { DetailRow } from '../../../common/DetailRow'
import { DetailsTableTooltips } from '../detailsTableTooltips'

interface SubmissionTimeItemProps {
  creationDate: Date
  showIcon: boolean
  isTwapPart?: boolean
}

export function SubmissionTimeItem({ creationDate, showIcon, isTwapPart }: SubmissionTimeItemProps): ReactNode {
  return (
    <DetailRow
      label={isTwapPart ? 'Part Start Time' : 'Submission Time'}
      tooltipText={isTwapPart ? DetailsTableTooltips.twapPartStart : DetailsTableTooltips.submission}
    >
      <DateDisplay date={creationDate} showIcon={showIcon} />
    </DetailRow>
  )
}
