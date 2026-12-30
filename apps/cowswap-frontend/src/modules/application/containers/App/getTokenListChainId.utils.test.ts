import { SupportedChainId } from '@cowprotocol/cow-sdk'

import { getTokenListChainId } from './getTokenListChainId.utils'

const WALLET_CHAIN = SupportedChainId.ROBINHOOD
const HOST_CHAIN = SupportedChainId.MAINNET

describe('getTokenListChainId', () => {
  it('keeps the selector chain while the selector is the source', () => {
    expect(
      getTokenListChainId({
        sourceChainId: HOST_CHAIN,
        source: 'selector',
        lockChainId: true,
        widgetChainId: WALLET_CHAIN,
      }),
    ).toBe(HOST_CHAIN)
  })

  it('uses the locked widget chain when the selector is closed', () => {
    expect(
      getTokenListChainId({
        sourceChainId: WALLET_CHAIN,
        source: 'wallet',
        lockChainId: true,
        widgetChainId: HOST_CHAIN,
      }),
    ).toBe(HOST_CHAIN)
  })

  it('keeps the wallet chain when the widget is not locked', () => {
    expect(
      getTokenListChainId({
        sourceChainId: WALLET_CHAIN,
        source: 'wallet',
        lockChainId: false,
        widgetChainId: HOST_CHAIN,
      }),
    ).toBe(WALLET_CHAIN)
  })

  it('keeps the wallet chain when the locked widget chain is missing or unsupported', () => {
    expect(
      getTokenListChainId({
        sourceChainId: WALLET_CHAIN,
        source: 'wallet',
        lockChainId: true,
        widgetChainId: undefined,
      }),
    ).toBe(WALLET_CHAIN)

    expect(
      getTokenListChainId({
        sourceChainId: WALLET_CHAIN,
        source: 'wallet',
        lockChainId: true,
        widgetChainId: 999999,
      }),
    ).toBe(WALLET_CHAIN)
  })
})
