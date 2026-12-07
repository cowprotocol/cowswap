import { SupportedChainId } from '@cowprotocol/cow-sdk'

import { SUPPORTED_NETWORKS } from './networks'

describe('SUPPORTED_NETWORKS', () => {
  it('gives Robinhood an RPC and an explorer so a wallet can add the chain', () => {
    const robinhood = SUPPORTED_NETWORKS.find((network) => network.id === SupportedChainId.ROBINHOOD)

    expect(robinhood).toEqual(
      expect.objectContaining({
        id: SupportedChainId.ROBINHOOD,
      }),
    )

    if (!robinhood || !('rpcUrls' in robinhood) || !robinhood.blockExplorers?.default.url) {
      throw new Error('Robinhood is missing an RPC or explorer')
    }

    expect(robinhood.rpcUrls.default.http[0]).toEqual(expect.any(String))
    expect(robinhood.rpcUrls.default.http[0]?.length).toBeGreaterThan(0)
    expect(robinhood.blockExplorers.default.url.length).toBeGreaterThan(0)
  })
})
