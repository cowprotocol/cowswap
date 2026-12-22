const PART_POSTING_WINDOW_SECONDS = 120

/** `scheduled` until the part is posted to the order book, `finished` once it is filled, cancelled or expired */
export type TwapPartStatus = 'scheduled' | 'open' | 'finished'

export interface TwapProgress {
  /** Of `part`, `finished` only for the last one */
  status: TwapPartStatus
  /** 1-based: the first part that isn't finished, or the last one */
  part: number
  partsCount: number
  /** Unix seconds when a scheduled part starts, an open part expires, or the finished TWAP ends */
  targetTime: number
  /** Until `targetTime`, 0 once it has passed */
  secondsLeft: number
}

export interface TwapSchedule {
  /** Unix seconds */
  startTime: number
  /** Seconds between parts */
  interval: number
  /** Seconds a part stays valid, at most `interval` */
  partDuration: number
  partsCount: number
  /** The part whose interval was running when the TWAP was loaded, `index` is 0-based */
  loadedPart?: { index: number; status: TwapPartStatus }
}

/** 0-based part whose interval is running at `now` (unix seconds), negative before the TWAP starts */
export function getRunningPartIndex(
  { startTime, interval, partsCount }: Pick<TwapSchedule, 'startTime' | 'interval' | 'partsCount'>,
  now: number,
): number {
  return Math.min(Math.floor((now - startTime) / interval), partsCount - 1)
}

/**
 * Seconds until the current part starts or expires, 0 while a started part is about to be posted.
 * `Infinity` when no change is expected, e.g. for a part that wasn't posted within 2 minutes. `now` in unix seconds
 */
export function getSecondsUntilTwapUpdate(schedule: TwapSchedule, now: number): number {
  const { status, targetTime } = getTwapProgress(schedule, now)

  if (status === 'finished') return Infinity
  if (now < targetTime) return targetTime - now

  return now - targetTime < PART_POSTING_WINDOW_SECONDS ? 0 : Infinity
}

/** `now` in unix seconds, may lag behind the time `loadedPart` was loaded at */
export function getTwapProgress(schedule: TwapSchedule, now: number): TwapProgress {
  const { startTime, interval, partDuration, partsCount, loadedPart } = schedule
  const runningIndex = Math.max(0, loadedPart?.index ?? 0, getRunningPartIndex(schedule, now))
  const runningStart = startTime + runningIndex * interval
  const runningExpiry = runningStart + partDuration
  const runningStatus = loadedPart?.index === runningIndex ? loadedPart.status : 'scheduled'

  if (runningStatus !== 'finished' && now < runningExpiry) {
    return {
      status: runningStatus,
      part: runningIndex + 1,
      partsCount,
      ...getTimeLeft(runningStatus === 'open' ? runningExpiry : runningStart, now),
    }
  }

  const nextIndex = runningIndex + 1

  return nextIndex < partsCount
    ? { status: 'scheduled', part: nextIndex + 1, partsCount, ...getTimeLeft(startTime + nextIndex * interval, now) }
    : { status: 'finished', part: partsCount, partsCount, ...getTimeLeft(startTime + partsCount * interval, now) }
}

/** Whole minutes in `seconds`, rounded up and at least 1 */
export function toMinutesLeft(seconds: number): number {
  return Math.max(1, Math.ceil(seconds / 60))
}

function getTimeLeft(targetTime: number, now: number): Pick<TwapProgress, 'targetTime' | 'secondsLeft'> {
  return { targetTime, secondsLeft: Math.max(0, Math.ceil(targetTime - now)) }
}
