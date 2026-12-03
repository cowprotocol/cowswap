import { atom } from 'jotai'

import { Currency } from '@cowprotocol/currency'

export interface RememberedProtocolFeeBps {
  bps: number
  sellCurrency: Currency
  buyCurrency: Currency
}

export const rememberedProtocolFeeBpsAtom = atom<RememberedProtocolFeeBps | null>(null)
