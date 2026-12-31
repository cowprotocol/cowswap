import { atom } from 'jotai'

export const dcaHistoryClockAtom = atom(null)
export const dcaOrderClockAtom = atom(nowSeconds())

export function nowSeconds(): number {
  return Math.floor(Date.now() / 1000)
}

dcaOrderClockAtom.onMount = (set) => {
  const tick = (): void => set(nowSeconds())
  tick()
  const timer = setInterval(tick, 15_000)
  document.addEventListener('visibilitychange', tick)
  window.addEventListener('pageshow', tick)
  return () => {
    clearInterval(timer)
    document.removeEventListener('visibilitychange', tick)
    window.removeEventListener('pageshow', tick)
  }
}
