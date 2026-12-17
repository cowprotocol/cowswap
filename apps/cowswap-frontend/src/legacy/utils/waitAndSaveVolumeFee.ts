import type { Currency, CurrencyAmount, SerializedFraction } from '@cowprotocol/currency'

import type { WaitAndSaveVolumeFee } from '../state/orders/actions'

export function isWaitAndSaveVolumeFee(fee: WaitAndSaveVolumeFee | undefined): fee is WaitAndSaveVolumeFee {
  if (!fee || !isPositiveFraction(fee.token)) return false
  if (fee.fiat && !isPositiveFraction(fee.fiat)) return false

  return true
}

export function toWaitAndSaveVolumeFee(
  amount: CurrencyAmount<Currency> | undefined,
  fiatAmount?: CurrencyAmount<Currency> | null,
): WaitAndSaveVolumeFee | undefined {
  if (!amount || !amount.greaterThan(0)) return undefined

  const token = toSerializedFraction(amount)
  if (!token) return undefined

  const fiat = toSerializedFraction(fiatAmount)
  const fee: WaitAndSaveVolumeFee = {
    token,
    ...(fiat ? { fiat } : {}),
  }

  return isWaitAndSaveVolumeFee(fee) ? fee : undefined
}

function isDecimalUint(value: string): boolean {
  return /^\d+$/.test(value)
}

function isPositiveFraction(fraction: SerializedFraction): boolean {
  return (
    isDecimalUint(fraction.numerator) &&
    isDecimalUint(fraction.denominator) &&
    fraction.denominator !== '0' &&
    fraction.numerator !== '0'
  )
}

function toSerializedFraction(amount: CurrencyAmount<Currency> | null | undefined): SerializedFraction | undefined {
  if (!amount || !amount.greaterThan(0)) return undefined

  const { numerator, denominator } = amount.toJSON()
  const fraction = { numerator, denominator }

  return isPositiveFraction(fraction) ? fraction : undefined
}
