import { atom, useSetAtom } from 'jotai'
import { useEffect } from 'react'

/**
 * `validTo` the pending swap will sign.
 * `getOrderValidTo` reads `Date.now()`, so the confirm countdown must reuse this instead of calling it again.
 */
export const signedOrderValidToAtom = atom<number | undefined>(undefined)

export function usePublishSignedOrderValidTo(validTo: number | undefined): void {
  const setSignedOrderValidTo = useSetAtom(signedOrderValidToAtom)

  useEffect(() => {
    setSignedOrderValidTo(validTo)

    return () => {
      setSignedOrderValidTo(undefined)
    }
  }, [setSignedOrderValidTo, validTo])
}
