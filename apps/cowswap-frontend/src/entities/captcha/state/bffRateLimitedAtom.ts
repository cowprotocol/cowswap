import { atom } from 'jotai'

import { setOnBffRateLimited } from '@cowprotocol/common-utils'

/** Set when a BFF call is paused by a 429, cleared only when a captcha JWT arrives. */
export const bffRateLimitedAtom = atom(false)

bffRateLimitedAtom.onMount = (setAtom) => {
  setOnBffRateLimited(() => setAtom(true))

  return () => setOnBffRateLimited(null)
}
