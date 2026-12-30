import { getTwapProgress, type TwapPartStatus, type TwapSchedule, withLoadedPart } from './twapProgress'

const START = 1_790_000_000
const HOUR = 3600
const SCHEDULE: TwapSchedule = { startTime: START, interval: HOUR, partDuration: HOUR, partsCount: 3 }

function withPart(index: number, status: TwapPartStatus): TwapSchedule {
  return { ...SCHEDULE, loadedPart: { index, status } }
}

describe('getTwapProgress', () => {
  it('counts down to the first part before the TWAP starts', () => {
    expect(getTwapProgress(SCHEDULE, START - 2 * HOUR)).toEqual({
      status: 'scheduled',
      part: 1,
      partsCount: 3,
      targetTime: START,
      secondsLeft: 2 * HOUR,
    })
  })

  it('keeps a started part scheduled until it is posted', () => {
    expect(getTwapProgress(withPart(1, 'scheduled'), START + HOUR + 30)).toEqual({
      status: 'scheduled',
      part: 2,
      partsCount: 3,
      targetTime: START + HOUR,
      secondsLeft: 0,
    })
  })

  it('counts down to the expiry of a posted part', () => {
    expect(getTwapProgress(withPart(1, 'open'), START + HOUR + 600)).toEqual({
      status: 'open',
      part: 2,
      partsCount: 3,
      targetTime: START + 2 * HOUR,
      secondsLeft: HOUR - 600,
    })
  })

  it('schedules the next part once the running one is finished', () => {
    expect(getTwapProgress(withPart(0, 'finished'), START + 60)).toEqual({
      status: 'scheduled',
      part: 2,
      partsCount: 3,
      targetTime: START + HOUR,
      secondsLeft: HOUR - 60,
    })
  })

  it('schedules the part that starts after the TWAP was loaded', () => {
    expect(getTwapProgress(withPart(0, 'open'), START + HOUR)).toMatchObject({
      status: 'scheduled',
      part: 2,
      secondsLeft: 0,
    })
  })

  it('schedules the next part when the running one expires before its interval ends', () => {
    const schedule = { ...withPart(0, 'open'), partDuration: 600 }

    expect(getTwapProgress(schedule, START + 599)).toMatchObject({ status: 'open', part: 1, secondsLeft: 1 })
    expect(getTwapProgress(schedule, START + 600)).toMatchObject({
      status: 'scheduled',
      part: 2,
      secondsLeft: HOUR - 600,
    })
  })

  it('never goes back before the loaded part when now lags behind it', () => {
    expect(getTwapProgress(withPart(1, 'open'), START + HOUR - 20)).toMatchObject({
      status: 'open',
      part: 2,
      targetTime: START + 2 * HOUR,
    })
    expect(getTwapProgress(withPart(1, 'finished'), START + HOUR - 20)).toMatchObject({ status: 'scheduled', part: 3 })
  })

  it('finishes with the last part', () => {
    expect(getTwapProgress(withPart(2, 'finished'), START + 2 * HOUR + 600)).toEqual({
      status: 'finished',
      part: 3,
      partsCount: 3,
      targetTime: START + 3 * HOUR,
      secondsLeft: HOUR - 600,
    })
    expect(getTwapProgress(withPart(2, 'open'), START + 3 * HOUR)).toMatchObject({ status: 'finished', part: 3 })
  })
})

describe('withLoadedPart', () => {
  it('shows the running part as open until it is loaded', () => {
    expect(withLoadedPart(SCHEDULE, undefined, START + HOUR + 60)).toEqual(withPart(1, 'open'))
    expect(withLoadedPart(SCHEDULE, { index: 1, status: 'scheduled' }, START + HOUR + 60)).toEqual(
      withPart(1, 'scheduled'),
    )
  })

  it('has no part to show before the TWAP starts', () => {
    expect(withLoadedPart(SCHEDULE, undefined, START - 60)).toEqual(SCHEDULE)
    expect(withLoadedPart(SCHEDULE, null, START - 60).loadedPart).toBe(undefined)
  })
})
