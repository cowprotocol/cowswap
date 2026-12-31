import { getPreviewPage } from './dcaOrderParts.utils'

const schedule = { first: 100, numOfParts: 30, scheduled: 30, timing: { t: 60, span: 30 } }

describe('DCA parts preview', () => {
  it('starts at the first scheduled part and clamps the last page', () => {
    expect(getPreviewPage(schedule, 1, 0).upcoming[0]).toEqual({ number: 1, start: 100 })
    const last = getPreviewPage(schedule, 4, 0)
    expect(last.currentPage).toBe(3)
    expect(last.upcoming.at(-1)).toEqual({ number: 30, start: 1840 })
  })

  it('leaves room for recent and open trades without skipping the next scheduled part', () => {
    const active = { ...schedule, scheduled: 20 }
    const first = getPreviewPage(active, 1, 4)
    expect(first.upcoming).toHaveLength(6)
    expect(first.upcoming.at(-1)).toEqual({ number: 16, start: 1000 })
    expect(getPreviewPage(active, 2, 4).upcoming[0]).toEqual({ number: 17, start: 1060 })
  })
})
