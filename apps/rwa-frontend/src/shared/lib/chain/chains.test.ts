import { SupportedChainId } from '@cowprotocol/cow-sdk'

import { getPublicRpcUrls } from './chains'

describe('getPublicRpcUrls', () => {
  it('uses the chain RPC first on Plasma, Ink and Robinhood', () => {
    expect(getPublicRpcUrls(SupportedChainId.PLASMA)?.[0]).not.toContain('rpc.walletconnect.org')
    expect(getPublicRpcUrls(SupportedChainId.INK)?.[0]).not.toContain('rpc.walletconnect.org')
    expect(getPublicRpcUrls(SupportedChainId.ROBINHOOD)?.[0]).not.toContain('rpc.walletconnect.org')
  })

  it('keeps Reown as the first RPC on chains it serves', () => {
    expect(getPublicRpcUrls(SupportedChainId.MAINNET)?.[0]).toContain('rpc.walletconnect.org')
  })
})
