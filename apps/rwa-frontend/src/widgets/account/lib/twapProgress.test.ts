import { getTwapProgress } from './twapProgress'

const SCHEDULE = { startTime: 1_790_000_000, interval: 3600, partsCount: 10, isAwaitingFirstPart: false }

describe('getTwapProgress', () => {
  it('counts down to the first part before the TWAP starts', () => {
    expect(getTwapProgress(SCHEDULE, SCHEDULE.startTime - 2 * 3600)).toEqual({
      isScheduled: true,
      part: 1,
      partsCount: 10,
      targetTime: SCHEDULE.startTime,
      secondsLeft: 2 * 3600,
      isLastPart: false,
    })
  })

  it('stays scheduled after the start until the first part is in the order book', () => {
    expect(getTwapProgress({ ...SCHEDULE, isAwaitingFirstPart: true }, SCHEDULE.startTime + 30)).toEqual({
      isScheduled: true,
      part: 1,
      partsCount: 10,
      targetTime: SCHEDULE.startTime,
      secondsLeft: 0,
      isLastPart: false,
    })
  })

  it('counts down to the next part', () => {
    expect(getTwapProgress(SCHEDULE, SCHEDULE.startTime + 3 * 3600 - 24 * 60)).toEqual({
      isScheduled: false,
      part: 4,
      partsCount: 10,
      targetTime: SCHEDULE.startTime + 3 * 3600,
      secondsLeft: 24 * 60,
      isLastPart: false,
    })
  })

  it('moves on to the next part at the moment a part starts', () => {
    expect(getTwapProgress(SCHEDULE, SCHEDULE.startTime + 3600 - 5)).toMatchObject({ part: 2, secondsLeft: 5 })
    expect(getTwapProgress(SCHEDULE, SCHEDULE.startTime + 3600)).toMatchObject({ part: 3, secondsLeft: 3600 })
  })

  it('counts down to the end of the last part', () => {
    expect(getTwapProgress(SCHEDULE, SCHEDULE.startTime + 9 * 3600 + 48 * 60)).toEqual({
      isScheduled: false,
      part: 10,
      partsCount: 10,
      targetTime: SCHEDULE.startTime + 10 * 3600,
      secondsLeft: 12 * 60,
      isLastPart: true,
    })
  })
})
