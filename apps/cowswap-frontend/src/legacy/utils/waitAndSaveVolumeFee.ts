import type { Currency, CurrencyAmount } from '@cowprotocol/currency'

import type { WaitAndSaveVolumeFee } from '../state/orders/actions'

export function isWaitAndSaveVolumeFee(fee: WaitAndSaveVolumeFee | undefined): fee is WaitAndSaveVolumeFee {
  if (!fee || !isPositiveFraction(fee.numerator, fee.denominator)) return false
  if (fee.fiat && !isPositiveFraction(fee.fiat.numerator, fee.fiat.denominator)) return false

  return true
}

export function toWaitAndSaveVolumeFee(
  amount: CurrencyAmount<Currency> | undefined,
  fiatAmount?: CurrencyAmount<Currency> | null,
): WaitAndSaveVolumeFee | undefined {
  if (!amount || !amount.greaterThan(0)) return undefined

  const fiat = toFiatFraction(fiatAmount)
  const fee: WaitAndSaveVolumeFee = {
    numerator: amount.numerator.toString(),
    denominator: amount.denominator.toString(),
    ...(fiat ? { fiat } : {}),
  }

  return isWaitAndSaveVolumeFee(fee) ? fee : undefined
}

function isDecimalUint(value: string): boolean {
  return /^\d+$/.test(value)
}

function isPositiveFraction(numerator: string, denominator: string): boolean {
  return isDecimalUint(numerator) && isDecimalUint(denominator) && denominator !== '0' && numerator !== '0'
}

function toFiatFraction(
  amount: CurrencyAmount<Currency> | null | undefined,
): { numerator: string; denominator: string } | undefined {
  if (!amount || !amount.greaterThan(0)) return undefined

  const fiat = {
    numerator: amount.numerator.toString(),
    denominator: amount.denominator.toString(),
  }

  return isPositiveFraction(fiat.numerator, fiat.denominator) ? fiat : undefined
}
