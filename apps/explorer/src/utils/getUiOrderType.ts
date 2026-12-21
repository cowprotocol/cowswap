import { SOLANA_LIMIT_ORDER_PROD_APP_DATA, SOLANA_LIMIT_ORDER_STAGING_APP_DATA } from '@cowprotocol/common-const'
import { cowAppDataLatestScheme } from '@cowprotocol/cow-sdk'
import { isEoaTwapPollFundsHook } from '@cowprotocol/hook-dapp-lib'

import { Order } from 'api/operator'
import { decodeFullAppData } from 'utils/decodeFullAppData'

/**
 * UiOrderType based on appData.
 *
 * Similar to CoW Swap, but not exactly like it.
 *
 * Here, MARKET remains as MARKET, while on CoW Swap it's translated to SWAP.
 * Also, we keep the LIQUIDITY order type as it, while there it's translated to LIMIT.
 *
 * In summary, it matches 1:1 appData.metadata.orderClass.orderClass enum
 */
export enum UiOrderType {
  MARKET = 'MARKET',
  LIMIT = 'LIMIT',
  LIQUIDITY = 'LIQUIDITY',
  TWAP = 'TWAP',
}

export function getUiOrderType({ fullAppData, solana, appData }: Order): UiOrderType {
  // A Solana order from before the order book served appData signs one of two agreed constants as its
  // opaque appData and registers no doc, so that raw value is the only limit/market signal.
  if (solana && (appData === SOLANA_LIMIT_ORDER_STAGING_APP_DATA || appData === SOLANA_LIMIT_ORDER_PROD_APP_DATA))
    return UiOrderType.LIMIT

  const typeFromAppData = getUiOrderTypeFromAppData(fullAppData)

  // 1. AppData info has priority as it's what's more precise
  if (typeFromAppData) {
    return typeFromAppData
  }

  // 2. The order book's `class` always reads `limit`. Solana's has none, and its limit orders were caught above.
  return solana ? UiOrderType.MARKET : UiOrderType.LIMIT
}

export function isEoaTwapPartOrder({ fullAppData }: Pick<Order, 'fullAppData'>): boolean {
  const metadata = decodeFullAppData(fullAppData)?.metadata as cowAppDataLatestScheme.Metadata | undefined
  const preHooks = metadata?.hooks?.pre

  return preHooks?.some(isEoaTwapPollFundsHook) ?? false
}

function getUiOrderTypeFromAppData(fullAppData: Order['fullAppData']): UiOrderType | undefined {
  const appDataOrderClass = decodeFullAppData(fullAppData)?.metadata?.orderClass as
    | cowAppDataLatestScheme.OrderClass
    | undefined
    | string
  const orderClassAsString =
    typeof appDataOrderClass === 'string'
      ? appDataOrderClass.toUpperCase()
      : appDataOrderClass?.orderClass.toUpperCase() || ''

  return UiOrderType[orderClassAsString]
}
