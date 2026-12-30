import { useAtomValue } from 'jotai'
import { memo, type ReactNode } from 'react'

import { WRAPPED_NATIVE_CURRENCIES } from '@cowprotocol/common-const'
import { getIsNativeToken } from '@cowprotocol/common-utils'

import { Trans } from '@lingui/react/macro'

import { Field } from 'legacy/state/types'

import { useAdvancedOrdersActions, useComposableCowContractData } from 'modules/advancedOrders'
import { useWrapNativeFlow } from 'modules/trade'

import * as styledEl from '../pure/DcaSummary/DcaSummary.styled'
import { dcaInputAtom } from '../state/dcaOrder.atoms'

export const DcaNativeActions = memo(function DcaNativeActions(): ReactNode {
  const wrap = useWrapNativeFlow()
  const { onCurrencySelection } = useAdvancedOrdersActions()
  const inputCurrency = useAtomValue(dcaInputAtom)
  const { chainId } = useComposableCowContractData()
  const wrapped = chainId ? WRAPPED_NATIVE_CURRENCIES[chainId] : undefined
  const nativeSymbol = inputCurrency?.symbol
  const symbol = wrapped?.symbol
  if (!wrapped || !inputCurrency || !getIsNativeToken(inputCurrency)) return null

  return (
    <styledEl.FundingStrip data-tone="error">
      <Trans>
        DCA cannot sell {nativeSymbol} directly, only {symbol} (1 {symbol} = 1 {nativeSymbol}).
      </Trans>
      <styledEl.NativeActions>
        <Trans>
          <styledEl.StripAction type="button" onClick={() => onCurrencySelection(Field.INPUT, wrapped)}>
            Switch to {symbol}
          </styledEl.StripAction>{' '}
          or{' '}
          <styledEl.StripAction type="button" onClick={() => void wrap()}>
            Wrap {nativeSymbol} to {symbol} first
          </styledEl.StripAction>
        </Trans>
      </styledEl.NativeActions>
    </styledEl.FundingStrip>
  )
})
