import { useState, type ChangeEvent } from 'react'

import { formatInputAmount } from '@cowprotocol/common-utils'
import { type Fraction, Rounding, type Token } from '@cowprotocol/currency'

import { useLivePricing } from './useDcaLiveReview'

import { isUsdStablecoin, parseDcaPrice } from '../utils/dcaPriceProtection.utils'

import type { DcaPriceInputUnit } from '../dcaPrice.types'

export function useDcaPriceInput(
  quote: Token | undefined,
  worstAcceptedPrice: Fraction | undefined,
  tokenValue: string,
  isCap: boolean,
  onChange: (value: string, source: DcaPriceInputUnit) => void,
): {
  unit: DcaPriceInputUnit
  setUnit(unit: DcaPriceInputUnit): void
  isStable: boolean
  isUsd: boolean
  usdValue?: Fraction
  canEditUsd: boolean
  displayValue: string
  enteredPrice: string
  applyDollarValue(): void
  onInputChange(event: ChangeEvent<HTMLInputElement>): void
} {
  const [unit, setUnit] = useState<DcaPriceInputUnit>('token')
  const [usdInput, setUsdInput] = useState<{ value: string; tokenValue: string }>()
  const isStable = isUsdStablecoin(quote)
  const { quoteTokenUsdPrice } = useLivePricing()
  const canEditUsd = quoteTokenUsdPrice?.greaterThan(0) === true
  const usdValue = canEditUsd ? worstAcceptedPrice?.multiply(quoteTokenUsdPrice) : undefined
  const hasUsdInput = usdInput?.tokenValue === tokenValue
  const isUsd = unit === 'usd'
  const displayValue = isUsd ? (hasUsdInput ? usdInput.value : formatInputAmount(usdValue)) : tokenValue

  function updatePrice(value: string): void {
    if (!isUsd) {
      setUsdInput(undefined)
      onChange(value, 'token')
      return
    }

    updateDollarPrice(value)
  }

  function updateDollarPrice(value: string): void {
    if (!quoteTokenUsdPrice?.greaterThan(0)) return
    const amount = parseDcaPrice(value.replace(/\.$/, ''))
    const rounding = isCap ? Rounding.ROUND_DOWN : Rounding.ROUND_UP
    const converted = amount?.divide(quoteTokenUsdPrice).toSignificant(18, undefined, rounding) ?? ''
    setUsdInput({ value, tokenValue: converted })
    onChange(converted, 'usd')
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
