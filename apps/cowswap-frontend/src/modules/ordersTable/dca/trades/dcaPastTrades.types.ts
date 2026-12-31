export interface DcaPastTrade {
  number: number
  start: number
  status: 'filled' | 'skipped'
  explorerUrl?: string
  sold?: string
  received?: string
  fillPrice?: string
  surplusUsd?: string
  surplus?: string
}

export interface PastTradePlan {
  sellSymbol: string
  buySymbol: string
  partSellAmount: string
  cadence: string
  recipient?: string
  recipientUrl?: string
  explorerUrl?: string
  numOfParts: number
  priceLimit?: string
  priceProtectionKind: 'cap' | 'floor'
  filled?: number
  skipped?: number
  open?: number
  current?: { number: number; until: string; amount: string; explorerUrl?: string }
  scheduled?: number
  until?: number
  totalReceived?: string
  avgFill?: string
  surplusUsd?: string
  surplus?: string
}

export type TradeFilter = DcaPastTrade['status'] | 'all'
