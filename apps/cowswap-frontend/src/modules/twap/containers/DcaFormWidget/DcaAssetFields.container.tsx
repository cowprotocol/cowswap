import type { ReactNode } from 'react'

import { getCurrencyAddress } from '@cowprotocol/common-utils'

import { Trans, useLingui } from '@lingui/react/macro'

import { Field } from 'legacy/state/types'

import { useOpenTokenSelectWidget } from 'modules/tokensList'

import { CurrencyArrowSeparator } from 'common/pure/CurrencyArrowSeparator'
import { CurrencyInputPanel } from 'common/pure/CurrencyInputPanel'
import { CurrencySelectButton } from 'common/pure/CurrencySelectButton'

import * as Styled from './DcaFormWidget.styled'

import type { useDcaAssets } from './useDcaAssets'

export function DcaAssetFields({ assets }: { assets: ReturnType<typeof useDcaAssets> }): ReactNode {
  const { t } = useLingui()
  const openTokenPicker = useOpenTokenSelectWidget()
  const { chainId, sell, buy, sellAmount, balance, fiatAmount, selectAsset } = assets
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
        <CurrencyArrowSeparator isLoading={false} disabled={!sell || !buy} onSwitchTokens={assets.switchAssets} />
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
        isProviderNetworkUnsupported={false}
        isProviderNetworkDeprecated={false}
        allowsOffchainSigning={false}
        skipUsdPricing
        showOnlyCurrencySymbol
        inputDisabled={!sell}
        onCurrencySelection={selectAsset}
        onUserInput={assets.updateSellAmount}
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
