import { OrderClass } from '@cowprotocol/cow-sdk'

import { Order } from 'api/operator'

import { getUiOrderType, UiOrderType } from './getUiOrderType'

const order = (overrides: Partial<Order>): Order =>
  ({ class: OrderClass.LIMIT, fullAppData: undefined, ...overrides }) as Order

describe('getUiOrderType', () => {
  it('prefers the appData order class', () => {
    const fullAppData = JSON.stringify({ metadata: { orderClass: { orderClass: 'market' } } })

    expect(getUiOrderType(order({ fullAppData }))).toBe(UiOrderType.MARKET)
  })

  it('treats an EVM order without an appData class as a limit order', () => {
    expect(getUiOrderType(order({}))).toBe(UiOrderType.LIMIT)
  })

  it('treats a Solana order without an appData class as a market order', () => {
    expect(getUiOrderType(order({ solana: {} as Order['solana'] }))).toBe(UiOrderType.MARKET)
  })
})
