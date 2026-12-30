import { ReactNode } from 'react'

import { Command } from '@cowprotocol/types'

import { PriceImpact } from 'legacy/hooks/usePriceImpact'

import { CurrencyInputPanelProps } from 'common/pure/CurrencyInputPanel'
import { CurrencyInfo } from 'common/pure/CurrencyInputPanel/types'

export interface TradeWidgetActions {
  onCurrencySelection: CurrencyInputPanelProps['onCurrencySelection']
  onUserInput: CurrencyInputPanelProps['onUserInput']
  onChangeRecipient: (recipient: string | null) => void

  onSwitchTokens(): void
}

export interface TradeWidgetParams {
  recipient?: string | null
  compactView: boolean
  showRecipient: boolean
  isTradePriceUpdating: boolean
  isSellingEthSupported?: boolean
  priceImpact: PriceImpact
  disableQuotePolling?: boolean
  disableNativeSelling?: boolean
  disablePriceImpact?: boolean
  disableSuggestedSlippageApi?: boolean
  hideTradeWarnings?: boolean
  enableSmartSlippage?: boolean
  isMarketOrderWidget?: boolean
  displayTokenName?: boolean
  displayChainName?: boolean
  isPriceStatic?: boolean
  allowSwapSameToken?: boolean
  enableSellEqBuy?: boolean
  customSelectTokenButton?: ReactNode
  tokenSelectorLayout?: 'inline'
}

export interface TradeWidgetProps {
  id?: string
  slots: TradeWidgetSlots
  inputCurrencyInfo: CurrencyInfo
  outputCurrencyInfo: CurrencyInfo
  actions: TradeWidgetActions
  params: TradeWidgetParams
  disableOutput?: boolean
  confirmModal?: ReactNode
  genericModal?: ReactNode
  onGenericModalDismiss?: Command
  isGenericModalPending?: boolean
}

export interface TradeWidgetSlots {
  settingsWidget: ReactNode
  lockScreen?: ReactNode
  topContent?: ReactNode
  middleContent?: ReactNode
  bottomContent?(warnings: ReactNode | null, captcha: ReactNode | null): ReactNode
  outerContent?: ReactNode
  updaters?: ReactNode
  selectTokenWidget?: ReactNode
}
