export interface TwapProgress {
  /** No part has been posted to the order book yet */
  isScheduled: boolean
  /** 1-based: the next part, or the last one once it has started */
  part: number
  partsCount: number
  /** Unix seconds when `part` starts, or when the last part ends */
  targetTime: number
  /** Until `targetTime`, 0 once it has passed */
  secondsLeft: number
  isLastPart: boolean
}

export interface TwapSchedule {
  /** Unix seconds */
  startTime: number
  /** Seconds between parts */
  interval: number
  partsCount: number
  isAwaitingFirstPart: boolean
}

/** `now` in unix seconds */
export function getTwapProgress(
  { startTime, interval, partsCount, isAwaitingFirstPart }: TwapSchedule,
  now: number,
): TwapProgress {
  if (now < startTime || isAwaitingFirstPart) {
    return {
      isScheduled: true,
      part: 1,
      partsCount,
      ...getTimeLeft(startTime, now),
      isLastPart: partsCount === 1,
    }
  }

  const nextIndex = Math.floor((now - startTime) / interval) + 1

  if (nextIndex < partsCount) {
    return {
      isScheduled: false,
      part: nextIndex + 1,
      partsCount,
      ...getTimeLeft(startTime + nextIndex * interval, now),
      isLastPart: false,
    }
  }

  return {
    isScheduled: false,
    part: partsCount,
    partsCount,
    ...getTimeLeft(startTime + partsCount * interval, now),
    isLastPart: true,
  }
}

/** Whole minutes in `seconds`, rounded up and at least 1 */
export function toMinutesLeft(seconds: number): number {
  return Math.max(1, Math.ceil(seconds / 60))
}

function getTimeLeft(targetTime: number, now: number): Pick<TwapProgress, 'targetTime' | 'secondsLeft'> {
  return { targetTime, secondsLeft: Math.max(0, Math.ceil(targetTime - now)) }
}
