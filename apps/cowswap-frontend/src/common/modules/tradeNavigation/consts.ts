import { TradeType as WidgetTradeType } from '@cowprotocol/widget-lib'

export const TRADE_URL_SELL_AMOUNT_KEY = 'sellAmount'
export const TRADE_URL_BUY_AMOUNT_KEY = 'buyAmount'
export const TRADE_URL_ORDER_KIND_KEY = 'orderKind'
export const TRADE_URL_PRICE_PERCENTAGE_KEY = 'pricePercentage'

/**
 * One-shot flag: the trade state from URL is applied as is, even when only chainId was changed
 */
export const TRADE_URL_FORCE_NAVIGATE_KEY = 'forceTradeNavigate'

export enum TradeType {
  SWAP = 'SWAP',
  LIMIT_ORDER = 'LIMIT_ORDER',
  TWAP = 'TWAP',
  DCA = 'DCA',
  YIELD = 'YIELD',
}

/**
 * Also known as a programmatic order
 */
export function isAdvancedTrade(tradeType?: TradeType | null): tradeType is TradeType.TWAP | TradeType.DCA {
  return tradeType === TradeType.TWAP || tradeType === TradeType.DCA
}

export function isSingleChainTrade(tradeType?: TradeType | null): boolean {
  return tradeType === TradeType.LIMIT_ORDER || isAdvancedTrade(tradeType)
}

export const TradeTypeToWidgetTradeTypeMap: Record<TradeType, WidgetTradeType> = {
  [TradeType.SWAP]: WidgetTradeType.SWAP,
  [TradeType.LIMIT_ORDER]: WidgetTradeType.LIMIT,
  [TradeType.TWAP]: WidgetTradeType.ADVANCED,
  [TradeType.DCA]: WidgetTradeType.ADVANCED,
  [TradeType.YIELD]: WidgetTradeType.YIELD,
}
