import type { Currency, CurrencyAmount } from '@cowprotocol/currency'

import type { WaitAndSaveVolumeFee } from '../state/orders/actions'

export function isWaitAndSaveVolumeFee(fee: WaitAndSaveVolumeFee | undefined): fee is WaitAndSaveVolumeFee {
  return !!fee && isDecimalUint(fee.numerator) && isDecimalUint(fee.denominator) && fee.denominator !== '0'
}

export function toWaitAndSaveVolumeFee(amount: CurrencyAmount<Currency> | undefined): WaitAndSaveVolumeFee | undefined {
  if (!amount || !amount.greaterThan(0)) return undefined

  const fee = {
    numerator: amount.numerator.toString(),
    denominator: amount.denominator.toString(),
  }

  return isWaitAndSaveVolumeFee(fee) ? fee : undefined
}

function isDecimalUint(value: string): boolean {
  return /^\d+$/.test(value)
}
