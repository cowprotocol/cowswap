/* eslint-disable @typescript-eslint/no-restricted-imports */ // TODO: Don't use 'modules' import
import { ReactNode } from 'react'

import { Currency, CurrencyAmount } from '@cowprotocol/currency'

import { Field } from 'legacy/state/types'

import { ReceiveAmountInfo } from 'modules/trade'

export interface CurrencyInfo {
  label?: string
  field: Field
  currency: Currency | null
  amount: CurrencyAmount<Currency> | null
  isIndependent: boolean
  receiveAmountInfo: ReceiveAmountInfo | null
  balance: CurrencyAmount<Currency> | null
  fiatAmount: CurrencyAmount<Currency> | null
  topContent?: ReactNode
  bottomContent?: ReactNode
  isUsdValuesMode?: boolean
}
