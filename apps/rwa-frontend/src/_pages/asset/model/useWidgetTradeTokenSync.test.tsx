import { createStore, Provider } from 'jotai'
import type { ReactNode } from 'react'

import { CowWidgetEvents, type OnTradeParamsPayload } from '@cowprotocol/events'

import { renderHook } from '@testing-library/react'

import { tradeBuyTokenKeyAtom, tradeSellTokenKeyAtom } from './tradeSelectionAtoms'
import { useWidgetTradeTokenSync } from './useWidgetTradeTokenSync'

import type { TradeSelection } from './useTradeSelection'

import { getTokenKey, type RwaAsset, type RwaToken } from '@/entities/asset'

const ASSET_TOKEN: RwaToken = {
  chainId: 1,
  address: '0x1111111111111111111111111111111111111111',
  symbol: 'NVDAx',
  name: 'NVIDIA xStock',
  decimals: 18,
  issuer: 'xStocks',
}
const ASSET = { ticker: 'NVDA', tokens: [ASSET_TOKEN] } as RwaAsset
const SELECTION = { chainId: 1, side: 'buy', assetToken: ASSET_TOKEN } as TradeSelection
const SELL_SELECTION = { ...SELECTION, side: 'sell' } as TradeSelection
const STORED_SELL_TOKEN_KEY = '1:0xdac17f958d2ee523a2206206994597c13d831ec7'
const STORED_BUY_TOKEN_KEY = '1:0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48'
const ROBINHOOD_CHAIN_ID = 4663

function renderSync(selection: TradeSelection = SELECTION): {
  store: ReturnType<typeof createStore>
  emit: (payload: OnTradeParamsPayload) => void
} {
  const store = createStore()
  const wrapper = ({ children }: { children: ReactNode }): ReactNode => <Provider store={store}>{children}</Provider>
  const { result } = renderHook(() => useWidgetTradeTokenSync(ASSET, selection), { wrapper })
  const [listener] = result.current

  if (listener.event !== CowWidgetEvents.ON_CHANGE_TRADE_PARAMS) throw new Error('Unexpected listener')

  return { store, emit: (payload) => listener.handler(payload) }
}

function tradeParams(sellChainId: number, sellAddress: string): OnTradeParamsPayload {
  return {
    sellToken: { chainId: sellChainId, address: sellAddress },
    buyToken: { chainId: ASSET_TOKEN.chainId, address: ASSET_TOKEN.address },
  } as OnTradeParamsPayload
}

describe('useWidgetTradeTokenSync', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('stores the quote token picked in the widget on a network of the asset', () => {
    const { store, emit } = renderSync()
    const usdc = '0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48'

    emit(tradeParams(1, usdc))

    expect(store.get(tradeSellTokenKeyAtom)).toBe(getTokenKey({ chainId: 1, address: usdc }))
  })

  it('keeps the stored quote token while the widget is on a network the asset has no token on', () => {
    const { store, emit } = renderSync()

    store.set(tradeSellTokenKeyAtom, STORED_SELL_TOKEN_KEY)
    emit(tradeParams(ROBINHOOD_CHAIN_ID, '0xeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee'))

    expect(store.get(tradeSellTokenKeyAtom)).toBe(STORED_SELL_TOKEN_KEY)
  })

  it('keeps the stored buy token when the sell token is omitted and the buy token is on another network', () => {
    const { store, emit } = renderSync(SELL_SELECTION)

    store.set(tradeBuyTokenKeyAtom, STORED_BUY_TOKEN_KEY)
    emit({
      buyToken: { chainId: ROBINHOOD_CHAIN_ID, address: '0xeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee' },
    } as OnTradeParamsPayload)

    expect(store.get(tradeBuyTokenKeyAtom)).toBe(STORED_BUY_TOKEN_KEY)
  })
})
