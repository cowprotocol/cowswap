import type { DcaPriceProtectionKind } from 'modules/dca'

import type { DcaPartCounts, DcaOpenPart } from './dcaOrder.types'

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

export interface DcaPastTradesPlan extends Partial<DcaPartCounts> {
  sellSymbol: string
  buySymbol: string
  partSellAmount: string
  cadence: string
  recipient?: string
  recipientUrl?: string
  explorerUrl?: string
  numOfParts: number
  priceLimit?: string
  priceProtectionKind: DcaPriceProtectionKind
  current?: DcaOpenPart
  until?: number
  totalReceived?: string
  avgFill?: string
  surplusUsd?: string
  surplus?: string
}

export type TradeFilter = DcaPastTrade['status'] | 'all'
