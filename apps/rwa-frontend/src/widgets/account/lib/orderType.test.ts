import { getOrderType } from './orderType'

function appData(orderClass: string): string {
  return JSON.stringify({ appCode: 'CoW RWA', metadata: { orderClass: { orderClass } } })
}

describe('getOrderType', () => {
  it.each([
    ['market', 'swap'],
    ['hooks', 'swap'],
    ['limit', 'limit'],
    ['liquidity', 'limit'],
    ['twap', 'twap'],
  ])('maps the app data order class %s to %s', (orderClass, type) => {
    expect(getOrderType({ fullAppData: appData(orderClass) })).toBe(type)
  })

  it.each([
    ['missing', undefined],
    ['null', null],
    ['invalid', '{not json'],
    ['without an order class', JSON.stringify({ metadata: {} })],
    ['with an unknown order class', appData('unknown')],
  ])('falls back to limit when the app data is %s', (_case, fullAppData) => {
    expect(getOrderType({ fullAppData })).toBe('limit')
  })
})
