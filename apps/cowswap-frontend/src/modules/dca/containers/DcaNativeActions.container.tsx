import { type ReactNode } from 'react'

import { WRAPPED_NATIVE_CURRENCIES } from '@cowprotocol/common-const'
import { getIsNativeToken } from '@cowprotocol/common-utils'
import { ButtonSecondary, ButtonSize, InlineBanner } from '@cowprotocol/ui'

import { Trans } from '@lingui/react/macro'

import { Field } from 'legacy/state/types'

import {
  useAdvancedOrdersActions,
  useAdvancedOrdersDerivedState,
  useComposableCowContractData,
} from 'modules/advancedOrders'
import { useWrapNativeFlow } from 'modules/trade'

export function DcaNativeActions(): ReactNode {
  const wrap = useWrapNativeFlow()
  const { onCurrencySelection } = useAdvancedOrdersActions()
  const { inputCurrency } = useAdvancedOrdersDerivedState()
  const { chainId } = useComposableCowContractData()
  const wrapped = chainId ? WRAPPED_NATIVE_CURRENCIES[chainId] : undefined
  const symbol = wrapped?.symbol
  return (
    <InlineBanner>
      <Trans>DCA needs a wrapped sell token.</Trans>{' '}
      {wrapped && inputCurrency && getIsNativeToken(inputCurrency) && (
        <ButtonSecondary
          buttonSize={ButtonSize.SMALL}
          type="button"
          onClick={() => onCurrencySelection(Field.INPUT, wrapped)}
        >
          <Trans>Switch to {symbol}</Trans>
        </ButtonSecondary>
      )}{' '}
      <ButtonSecondary buttonSize={ButtonSize.SMALL} type="button" onClick={() => void wrap()}>
        <Trans>Wrap native token</Trans>
      </ButtonSecondary>
    </InlineBanner>
  )
}
