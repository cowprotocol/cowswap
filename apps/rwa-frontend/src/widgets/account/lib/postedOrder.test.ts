import { OrderStatus } from '@cowprotocol/cow-sdk'
import type { OnPostedOrderPayload } from '@cowprotocol/events'

import { AAPLX_ARBITRUM, AAPLX_MAINNET, OWNER, USDC } from './fixtures'
import { getAwaitedOrders, getPostedOpenOrders, toPostedOrder } from './postedOrder'

import type { OpenOrder } from '../api/openOrders'

const NOW = 1_790_000_000_000
const ID = `0x${'ab'.repeat(52)}7fffffff`
const USDC_TOKEN = { address: USDC, symbol: 'USDC', decimals: 6 }
const TARGET = { owner: OWNER, tokens: [AAPLX_MAINNET, AAPLX_ARBITRUM] }

function payload(overrides: object = {}): OnPostedOrderPayload {
  return {
    chainId: 1,
    orderUid: ID,
    orderType: 'LIMIT',
    inputToken: USDC_TOKEN,
    outputToken: AAPLX_MAINNET,
    inputAmount: 230_000_000n,
    outputAmount: 1_000_000n,
    ...overrides,
  } as unknown as OnPostedOrderPayload
}

describe('getPostedOpenOrders', () => {
  it('shows a swap or limit order from the data of the trade form', () => {
    const [order] = getPostedOpenOrders([toPostedOrder(payload(), OWNER, NOW)], TARGET)

    expect(order).toMatchObject({
      uid: ID,
      status: OrderStatus.OPEN,
      side: 'buy',
      assetAmount: '1000000',
      counterAmount: '230000000',
      counterToken: { symbol: 'USDC', decimals: 6 },
      validTo: 0x7fffffff,
      postedUntil: NOW + 60_000,
    })
  })

  it.each([
    ['another wallet', { ...TARGET, owner: USDC }],
    ['another asset', { ...TARGET, tokens: [{ ...AAPLX_MAINNET, address: OWNER }] }],
  ])('does not show it for %s', (_, target) => {
    expect(getPostedOpenOrders([toPostedOrder(payload(), OWNER, NOW)], target)).toEqual([])
  })
})

describe('getAwaitedOrders', () => {
  const twap = toPostedOrder(payload({ orderType: 'TWAP' }), OWNER, NOW)

  it.each([{ orderType: 'TWAP' }, { isEthFlow: true }, { isSafeWallet: true }])(
    'waits for an order with %s, which only the server can list',
    (overrides) => {
      const posted = [toPostedOrder(payload(overrides), OWNER, NOW)]

      expect(getPostedOpenOrders(posted, TARGET)).toEqual([])
      expect(getAwaitedOrders(posted, TARGET, [], NOW + 59_000)).toEqual(posted)
      expect(getAwaitedOrders(posted, TARGET, [], NOW + 60_000)).toEqual([])
    },
  )

  it('stops once the order is listed, a TWAP by its hash', () => {
    expect(getAwaitedOrders([twap], TARGET, [{ uid: ID } as OpenOrder], NOW)).toEqual([])
    expect(
      getAwaitedOrders([twap], TARGET, [{ uid: 'event', cowShedTwap: { hash: ID } } as unknown as OpenOrder], NOW),
    ).toEqual([])
  })

  it('waits for a cross-chain order that sells the asset, but not for one that buys it', () => {
    const buy = toPostedOrder(payload({ isCrossChain: true }), OWNER, NOW)
    const sell = toPostedOrder(
      payload({ isCrossChain: true, inputToken: AAPLX_MAINNET, outputToken: USDC_TOKEN }),
      OWNER,
      NOW,
    )

    expect(getAwaitedOrders([buy, sell], TARGET, [], NOW)).toEqual([sell])
  })
})
