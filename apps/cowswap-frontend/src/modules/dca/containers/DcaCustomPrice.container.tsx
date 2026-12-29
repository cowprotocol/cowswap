import { type ReactNode, useId } from 'react'

import { type Fraction, type Token } from '@cowprotocol/currency'
import { FiatAmount } from '@cowprotocol/ui'

import { Trans, useLingui } from '@lingui/react/macro'

import { useDcaPriceInput } from '../hooks/useDcaPriceInput'
import * as styledEl from '../pure/DcaPrice/DcaPrice.styled'
import { DcaPriceToken } from '../pure/DcaPrice/DcaPriceToken.pure'
import { DcaPriceUnit } from '../pure/DcaPrice/DcaPriceUnit.pure'
import { formatSliderPercent } from '../utils/dcaPriceLimit.utils'

import type { PriceUnitWarning } from '../hooks/useDcaPriceUnitWarning'

export function DcaCustomPrice({
  unitWarning,
  delta,
  base,
  quote,
  price,
  tokenValue,
  isCap,
  onChange,
}: {
  delta?: number
  unitWarning?: PriceUnitWarning
  base?: Token
  quote?: Token
  price: Fraction | undefined
  tokenValue: string
  isCap: boolean
  onChange(value: string, enteredInUsd?: boolean): void
}): ReactNode {
  const { t } = useLingui()
  const baseSymbol = base?.symbol
  const quoteSymbol = quote?.symbol
  const entered = groupPrice(tokenValue)
  const multiple = Math.floor(1 + (delta ?? 0) / 100)
  const premium = formatSliderPercent(delta ?? 0)
  const inputId = useId()
  const { applyDollarValue, unit, setUnit, isStable, isUsd, usdValue, canEditUsd, displayValue, updatePrice } =
    useDcaPriceInput(quote, price, tokenValue, isCap, onChange)

  return (
    <>
      <styledEl.CustomPriceField>
        <label htmlFor={inputId}>
          {isCap ? (
            <Trans>
              Max price per <DcaPriceToken token={base} />
            </Trans>
          ) : (
            <Trans>
              Min price per <DcaPriceToken token={base} />
            </Trans>
          )}
        </label>
        <styledEl.PriceInput $stable={isStable}>
          {isUsd && <span aria-hidden="true">$</span>}
          <input
            id={inputId}
            inputMode="decimal"
            aria-label={isUsd ? t`Price in USD` : undefined}
            value={groupPrice(displayValue)}
            placeholder="0.00"
            readOnly={isUsd && !canEditUsd}
            onChange={(e) => handlePriceChange(e.currentTarget, e.nativeEvent as InputEvent, updatePrice)}
          />
          {isStable ? (
            <styledEl.PriceSymbol htmlFor={inputId}>{quote?.symbol}</styledEl.PriceSymbol>
          ) : (
            <DcaPriceUnit token={quote} unit={unit} canSwitch={canEditUsd || isUsd} onChange={setUnit} />
          )}
        </styledEl.PriceInput>
        {(isUsd || usdValue) && (
          <styledEl.PriceEquivalent>
            {isUsd ? (
              price && (
                <>
                  ~{price.toSignificant(6, { groupSeparator: ',' })} {quote?.symbol}
                </>
              )
            ) : (
              <FiatAmount amount={usdValue} />
            )}
          </styledEl.PriceEquivalent>
        )}
      </styledEl.CustomPriceField>
      {unitWarning && (
        <styledEl.PriceWarning>
          {multiple >= 2
            ? t`${entered} ${quoteSymbol} per ${baseSymbol} is at least ${multiple} times the market price.`
            : t`${entered} ${quoteSymbol} per ${baseSymbol} is less than half the market price.`}
          <br />
          <Trans>Did you mean ${entered}?</Trans>{' '}
          <styledEl.PriceWarningAction type="button" $ownLine={false} onClick={applyDollarValue}>
            <Trans>Switch to dollars</Trans>
          </styledEl.PriceWarningAction>
          <label>
            <input
              type="checkbox"
              checked={unitWarning.accepted}
              onChange={(event) => unitWarning.onAccept(event.target.checked)}
            />{' '}
            <Trans>
              Keep {entered} {quoteSymbol} per {baseSymbol} ({premium})
            </Trans>
          </label>
        </styledEl.PriceWarning>
      )}
    </>
  )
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

  const caret = input.selectionStart ?? input.value.length
  const digits = input.value.slice(0, caret).replaceAll(',', '').length
  input.value = formatted
  let position = 0
  for (let count = 0; count < digits; position++) {
    if (input.value[position] !== ',') count++
  }
  if (event.inputType === 'deleteContentForward' && formatted[position] === ',') position++
  input.setSelectionRange(position, position)
  updatePrice(raw)
}
