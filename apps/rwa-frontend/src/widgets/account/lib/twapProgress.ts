export interface LoadedTwapPart {
  index: number
  status: TwapPartStatus
}

export type TwapPartStatus = 'scheduled' | 'open' | 'finished'

export interface TwapProgress {
  status: TwapPartStatus
  part: number
  partsCount: number
  targetTime: number
  secondsLeft: number
}

export interface TwapSchedule {
  /** Unix seconds */
  startTime: number
  /** Seconds between parts */
  interval: number
  partDuration: number
  partsCount: number
  loadedPart?: LoadedTwapPart
}

export function getRunningPartIndex(
  { startTime, interval, partsCount }: Pick<TwapSchedule, 'startTime' | 'interval' | 'partsCount'>,
  now: number,
): number {
  return Math.min(Math.floor((now - startTime) / interval), partsCount - 1)
}

export function getSecondsUntilTwapUpdate(schedule: TwapSchedule, now: number): number {
  const { status, targetTime } = getTwapProgress(schedule, now)

  return status === 'finished' ? Infinity : Math.max(0, targetTime - now)
}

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

export function withLoadedPart(
  schedule: TwapSchedule,
  loadedPart: LoadedTwapPart | null | undefined,
  now: number,
): TwapSchedule {
  if (loadedPart !== undefined) return { ...schedule, loadedPart: loadedPart ?? undefined }

  const index = getRunningPartIndex(schedule, now)

  return index < 0 ? schedule : { ...schedule, loadedPart: { index, status: 'open' } }
}

function getTimeLeft(targetTime: number, now: number): Pick<TwapProgress, 'targetTime' | 'secondsLeft'> {
  return { targetTime, secondsLeft: Math.max(0, Math.ceil(targetTime - now)) }
}
