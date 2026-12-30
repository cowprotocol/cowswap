import { type ReactNode } from 'react'

import { useDcaLiveReview, ReviewContext, PricingContext } from '../hooks/useDcaLiveReview'

import type { DcaQuote } from '../hooks/useDcaQuote'
import type { DcaTiming } from '../utils/dcaTiming.utils'

interface DcaReviewProviderProps {
  timing: DcaTiming
  prices: DcaQuote
  children: ReactNode
}

export function DcaReviewProvider(props: DcaReviewProviderProps): ReactNode {
  const { timing, prices, children } = props
  const { pricing, live } = useDcaLiveReview(timing, prices)
  return (
    <ReviewContext.Provider value={live}>
      <PricingContext.Provider value={pricing}>{children}</PricingContext.Provider>
    </ReviewContext.Provider>
  )
}
