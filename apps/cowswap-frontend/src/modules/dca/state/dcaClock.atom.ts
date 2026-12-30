import { atom } from 'jotai'

const MINUTE = 60_000
export const dcaMinuteAtom = atom(Math.floor(Date.now() / MINUTE) * MINUTE)

dcaMinuteAtom.onMount = (set) => {
  let timer: ReturnType<typeof setTimeout>
  function tick(): void {
    clearTimeout(timer)
    const now = Date.now()
    set(Math.floor(now / MINUTE) * MINUTE)
    timer = setTimeout(tick, MINUTE - (now % MINUTE))
  }
  tick()
  document.addEventListener('visibilitychange', tick)
  window.addEventListener('pageshow', tick)
  return () => {
    clearTimeout(timer)
    document.removeEventListener('visibilitychange', tick)
    window.removeEventListener('pageshow', tick)
  }
}
