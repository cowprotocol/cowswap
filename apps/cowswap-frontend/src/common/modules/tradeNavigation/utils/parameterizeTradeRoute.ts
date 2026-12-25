import { OrderKind } from '@cowprotocol/cow-sdk'

import { generatePath, type Params } from 'react-router'

import { Routes, RoutesValues } from 'common/constants/routes'

import { TradeUrlParams } from '../types'

export function addChainIdToRoute(route: RoutesValues, chainId: string | undefined): string {
  return route
    .replace('/:chainId?', chainId ? `/${encodeURIComponent(chainId)}` : '')
    .replace('/:inputCurrencyId?', '')
    .replace('/:outputCurrencyId?', '')
}

export function getAdvancedOrderPath(route: typeof Routes.TWAP | typeof Routes.DCA, params: Params): string {
  const { chainId = null, inputCurrencyId = null, outputCurrencyId = null } = params
  return generatePath(route, { chainId, inputCurrencyId, outputCurrencyId })
}

/**
 * When input currency is not set and user select output currency, we build a link like:
 * /limit/_/DAI
 */
export function parameterizeTradeRoute(
  {
    chainId,
    targetChainId,
    orderKind,
    inputCurrencyId,
    outputCurrencyId,
    inputCurrencyAmount,
    outputCurrencyAmount,
  }: TradeUrlParams,
  route: RoutesValues,
  withAmounts?: boolean,
): string {
  const path = route
    .replace('/:chainId?', chainId ? `/${encodeURIComponent(chainId)}` : '')
    .replace('/:inputCurrencyId?', inputCurrencyId ? `/${encodeURIComponent(inputCurrencyId)}` : '/_')
    .replace('/:outputCurrencyId?', outputCurrencyId ? `/${encodeURIComponent(outputCurrencyId)}` : '')

  if (withAmounts) {
    const params = new URLSearchParams()

    if (inputCurrencyAmount) {
      params.set('sellAmount', inputCurrencyAmount)
    }

    if (outputCurrencyAmount) {
      params.set('buyAmount', outputCurrencyAmount)
    }

    if (targetChainId) {
      params.set('targetChainId', targetChainId)
    }

    params.set('orderKind', orderKind || OrderKind.SELL)

    return `${path}?${params.toString()}`
  }

  if (targetChainId) {
    const params = new URLSearchParams()

    params.set('targetChainId', targetChainId.toString())

    return `${path}?${params.toString()}`
  }

  return path
}
