import { useState, type ChangeEvent } from 'react'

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
  enteredPrice: string
  applyDollarValue(): void
  onInputChange(event: ChangeEvent<HTMLInputElement>): void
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

  function onInputChange(event: ChangeEvent<HTMLInputElement>): void {
    handlePriceChange(event.currentTarget, event.nativeEvent as InputEvent, updatePrice)
  }

  return {
    applyDollarValue,
    unit,
    setUnit,
    isStable,
    isUsd,
    usdValue,
    canEditUsd,
    displayValue: groupPrice(displayValue),
    enteredPrice: groupPrice(tokenValue),
    onInputChange,
  }
}

function applyFormattedPrice(input: HTMLInputElement, formatted: string, inputType: string): void {
  const caret = input.selectionStart ?? input.value.length
  const digits = input.value.slice(0, caret).replaceAll(',', '').length
  input.value = formatted
  let position = 0
  for (let count = 0; count < digits; position++) {
    if (input.value[position] !== ',') count++
  }
  if (inputType === 'deleteContentForward' && formatted[position] === ',') position++
  input.setSelectionRange(position, position)
}

function groupPrice(value: string): string {
  return value.replace(/^\d+/, (digits) => digits.replace(/\B(?=(\d{3})+$)/g, ','))
}

function handlePriceChange(input: HTMLInputElement, event: InputEvent, updatePrice: (value: string) => void): void {
  const raw = input.value.replaceAll(',', '')
  if (raw.length > 100 || !/^\d*\.?\d*$/.test(raw)) return

  const formatted = groupPrice(raw)
  // Reject malformed pasted prices such as 1,50 instead of interpreting them as 150.
  if (event.data?.includes(',') && input.value !== formatted) return
  if (event.inputType === 'insertFromPaste' && input.value.includes(',') && input.value !== formatted) return

  applyFormattedPrice(input, formatted, event.inputType)
  updatePrice(raw)
}
