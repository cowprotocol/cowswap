import { getTwapPartWindow } from 'common/utils/getTwapPartStartTime.utils'

import { ORDERS_TABLE_PAGE_SIZE } from '../../state/params/ordersTableParams.constants'

export interface DcaPartsSchedule {
  timing: { t: number; span: number }
  scheduled?: number
  first?: number
  numOfParts: number
}
export function getPreviewPage(
  props: DcaPartsSchedule,
  page: number,
  previewSize: number,
): {
  total: number
  currentPage: number
  upcoming: { number: number; start: number }[]
} {
  const { scheduled = 0, first, timing, numOfParts } = props
  const total = previewSize + scheduled
  const currentPage = Math.min(page, Math.ceil(total / ORDERS_TABLE_PAGE_SIZE) || 1)
  const offset = (currentPage - 1) * ORDERS_TABLE_PAGE_SIZE
  const from = Math.max(0, offset - previewSize)
  const to = Math.min(scheduled, offset + ORDERS_TABLE_PAGE_SIZE - previewSize)
  const upcoming = first
    ? Array.from({ length: to - from }, (_, index) => {
        const number = numOfParts - scheduled + from + index + 1
        return { number, start: getTwapPartWindow(first, number - 1, timing).start }
      })
    : []
  return { total, currentPage, upcoming }
}
