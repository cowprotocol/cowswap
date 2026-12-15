import { atom } from 'jotai'

import { QuoteParams } from '../hooks/useQuoteParams'

/** Latest debounced quote request built for the current trade. */
export const tradeQuoteParamsAtom = atom<QuoteParams | null>(null)
