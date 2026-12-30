import { type ReactNode, useId } from 'react'

import { type Fraction, type Token } from '@cowprotocol/currency'
import { FiatAmount } from '@cowprotocol/ui'

import { Trans, useLingui } from '@lingui/react/macro'

import { useDcaPriceInput } from '../hooks/useDcaPriceInput'
import { DcaPriceToken } from '../pure/DcaPrice/DcaPriceToken.pure'
import { DcaPriceUnit } from '../pure/DcaPrice/DcaPriceUnit.pure'
import { DcaPriceUnitWarning } from '../pure/DcaPrice/DcaPriceUnitWarning.pure'
import * as styledEl from '../pure/DcaPrice/styles'

import type { DcaPriceInputUnit } from '../dcaPrice.types'
import type { PriceUnitWarning } from '../hooks/useDcaPriceUnitWarning'

interface DcaCustomPriceProps {
  delta?: number
  unitWarning?: PriceUnitWarning
  base?: Token
  quote?: Token
  worstAcceptedPrice?: Fraction
  tokenValue: string
  isCap: boolean
  onChange(value: string, source: DcaPriceInputUnit): void
}

export function DcaCustomPrice(props: DcaCustomPriceProps): ReactNode {
  const { unitWarning, delta, base, quote, worstAcceptedPrice, tokenValue, isCap, onChange } = props
  const { t } = useLingui()
  const inputId = useId()
  const {
    applyDollarValue,
    unit,
    setUnit,
    isStable,
    isUsd,
    usdValue,
    canEditUsd,
    displayValue,
    enteredPrice,
    onInputChange,
  } = useDcaPriceInput(quote, worstAcceptedPrice, tokenValue, isCap, onChange)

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
            value={displayValue}
            placeholder="0.00"
            readOnly={isUsd && !canEditUsd}
            onChange={onInputChange}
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
              worstAcceptedPrice && (
                <>
                  ~{worstAcceptedPrice.toSignificant(6, { groupSeparator: ',' })} {quote?.symbol}
                </>
              )
            ) : (
              <FiatAmount amount={usdValue} />
            )}
          </styledEl.PriceEquivalent>
        )}
      </styledEl.CustomPriceField>
      {unitWarning && (
        <DcaPriceUnitWarning
          entered={enteredPrice}
          quoteSymbol={quote?.symbol}
          baseSymbol={base?.symbol}
          delta={delta}
          unitWarning={unitWarning}
          applyDollarValue={applyDollarValue}
        />
      )}
    </>
  )
}
