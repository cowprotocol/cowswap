import { type ReactNode } from 'react'

import { useDcaLiveReview, ReviewContext, PricingContext } from '../hooks/useDcaLiveReview'

import type { DcaQuote } from '../hooks/useDcaQuote'
import type { DcaTiming } from '../utils/dcaTiming.utils'

export function DcaReviewProvider({
  timing,
  prices,
  children,
}: {
  timing: DcaTiming
  prices: DcaQuote
  children: ReactNode
}): ReactNode {
  const { pricing, live } = useDcaLiveReview(timing, prices)
  return (
    <ReviewContext.Provider value={live}>
      <PricingContext.Provider value={pricing}>{children}</PricingContext.Provider>
    </ReviewContext.Provider>
  )
}
