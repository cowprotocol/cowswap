import { ReactNode } from 'react'

import { DetailRow } from '../../../common/DetailRow'
import { RowWithCopyButton } from '../../../common/RowWithCopyButton'
import { DetailsTableTooltips } from '../detailsTableTooltips'

export function AppDataItem({ appData, isNested }: { appData: string; isNested?: boolean }): ReactNode {
  return (
    <DetailRow label="AppData" tooltipText={DetailsTableTooltips.appData} isNested={isNested}>
      <RowWithCopyButton textToCopy={appData} contentsToDisplay={appData} />
    </DetailRow>
  )
}
