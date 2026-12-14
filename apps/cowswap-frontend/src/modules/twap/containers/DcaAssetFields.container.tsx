import type { ReactNode } from 'react'

import { getCurrencyAddress } from '@cowprotocol/common-utils'
import { useWalletInfo, useWalletDetails } from '@cowprotocol/wallet'

import { Trans, useLingui } from '@lingui/react/macro'

import { Field } from 'legacy/state/types'

import { useAdvancedOrdersActions, useAdvancedOrdersDerivedState } from 'modules/advancedOrders'
import { useOpenTokenSelectWidget } from 'modules/tokensList'

import { useIsProviderNetworkDeprecated } from 'common/hooks/useIsProviderNetworkDeprecated'
import { useIsProviderNetworkUnsupported } from 'common/hooks/useIsProviderNetworkUnsupported'
import { CurrencyArrowSeparator } from 'common/pure/CurrencyArrowSeparator'
import { CurrencyInputPanel } from 'common/pure/CurrencyInputPanel'
import { CurrencySelectButton } from 'common/pure/CurrencySelectButton'

import * as Styled from './DcaFormWidget.styled'

export function DcaAssetFields(): ReactNode {
  const { t } = useLingui()
  const openTokenPicker = useOpenTokenSelectWidget()
  const { chainId } = useWalletInfo()
  const { allowsOffchainSigning } = useWalletDetails()
  const unsupported = useIsProviderNetworkUnsupported()
  const deprecated = useIsProviderNetworkDeprecated()
  const {
    inputCurrency: sell,
    outputCurrency: buy,
    inputCurrencyAmount: sellAmount,
    inputCurrencyBalance: balance,
    inputCurrencyFiatAmount: fiatAmount,
  } = useAdvancedOrdersDerivedState()
  const { onUserInput, onCurrencySelection: selectAsset, onSwitchTokens } = useAdvancedOrdersActions()
  const sellLabel = t`Sell each time`

  return (
    <>
      <Styled.AssetPair>
        <Styled.Asset>
          <span>
            <Trans>Sell</Trans>
          </span>
          <CurrencySelectButton
            currency={sell}
            loading={false}
            onClick={() =>
              openTokenPicker(sell, Field.INPUT, buy ?? undefined, (token) => selectAsset(Field.INPUT, token))
            }
          />
        </Styled.Asset>
        <CurrencyArrowSeparator isLoading={false} disabled={!sell || !buy} onSwitchTokens={onSwitchTokens} />
        <Styled.Asset>
          <span>
            <Trans>Buy</Trans>
          </span>
          <CurrencySelectButton
            currency={buy}
            loading={false}
            onClick={() =>
              openTokenPicker(buy, Field.OUTPUT, sell ?? undefined, (token) => selectAsset(Field.OUTPUT, token))
            }
          />
        </Styled.Asset>
      </Styled.AssetPair>
      <CurrencyInputPanel
        key={`${chainId}:${sell ? getCurrencyAddress(sell) : ''}`}
        id="dca-sell"
        chainId={chainId}
        areCurrenciesLoading={false}
        bothCurrenciesSet={Boolean(sell && buy)}
        isProviderNetworkUnsupported={unsupported}
        isProviderNetworkDeprecated={deprecated}
        allowsOffchainSigning={allowsOffchainSigning}
        showOnlyCurrencySymbol
        inputDisabled={!sell}
        onCurrencySelection={selectAsset}
        onUserInput={onUserInput}
        openTokenSelectWidget={(token, field, onSelect) => openTokenPicker(token, field, buy ?? undefined, onSelect)}
        topLabel={sellLabel}
        inputLabel={sellLabel}
        currencyInfo={{
          field: Field.INPUT,
          currency: sell,
          amount: sellAmount,
          balance,
          fiatAmount,
          isIndependent: true,
          receiveAmountInfo: null,
        }}
      />
    </>
  )
}
