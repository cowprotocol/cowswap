import { useState } from 'react'

import { formatInputAmount, FractionUtils } from '@cowprotocol/common-utils'
import { type Fraction, Rounding, type Token } from '@cowprotocol/currency'

import { useUsdPrice } from 'modules/usdAmount'

import { isUsdStablecoin, parseDcaPrice } from '../utils/dcaPriceLimit.utils'

export function useDcaPriceInput(
  quote: Token | undefined,
  price: Fraction | undefined,
  tokenValue: string,
  isCap: boolean,
  onChange: (value: string, enteredInUsd?: boolean) => void,
): {
  unit: 'token' | 'usd'
  setUnit(unit: 'token' | 'usd'): void
  isStable: boolean
  isUsd: boolean
  usdValue: Fraction | undefined
  canEditUsd: boolean
  displayValue: string
  applyDollarValue(): void
  updatePrice(value: string): void
} {
  const [unit, setUnit] = useState<'token' | 'usd'>('token')
  const [usdInput, setUsdInput] = useState<{ value: string; tokenValue: string }>()
  const isStable = isUsdStablecoin(quote)
  const tokenUsdPrice = useUsdPrice(isStable ? undefined : quote)?.price
  const usdRate = tokenUsdPrice && FractionUtils.fromPrice(tokenUsdPrice)
  const canEditUsd = usdRate?.greaterThan(0) === true
  const usdValue = canEditUsd ? price?.multiply(usdRate) : undefined
  const hasUsdInput = usdInput?.tokenValue === tokenValue
  const isUsd = unit === 'usd'
  const displayValue = isUsd ? (hasUsdInput ? usdInput.value : formatInputAmount(usdValue)) : tokenValue

  function updatePrice(value: string): void {
    if (!isUsd) {
      setUsdInput(undefined)
      onChange(value)
      return
    }

    updateDollarPrice(value)
  }

  function updateDollarPrice(value: string): void {
    if (!usdRate?.greaterThan(0)) return
    const amount = parseDcaPrice(value.replace(/\.$/, ''))
    const rounding = isCap ? Rounding.ROUND_DOWN : Rounding.ROUND_UP
    const converted = amount?.divide(usdRate).toSignificant(18, undefined, rounding) ?? ''
    setUsdInput({ value, tokenValue: converted })
    onChange(converted, true)
  }

  function applyDollarValue(): void {
    if (!canEditUsd) return
    setUnit('usd')
    updateDollarPrice(tokenValue)
  }

  return { applyDollarValue, unit, setUnit, isStable, isUsd, usdValue, canEditUsd, displayValue, updatePrice }
}
