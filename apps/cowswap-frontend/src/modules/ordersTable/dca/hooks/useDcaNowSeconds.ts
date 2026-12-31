import { useEffect, useState } from 'react'

export function useDcaNowSeconds(history: boolean): number {
  const [now, setNow] = useState(nowSeconds)
  useEffect(() => {
    if (history) return
    const timer = setInterval(() => setNow(nowSeconds()), 15000)
    return () => clearInterval(timer)
  }, [history])
  return now
}

function nowSeconds(): number {
  return Math.floor(Date.now() / 1000)
}
