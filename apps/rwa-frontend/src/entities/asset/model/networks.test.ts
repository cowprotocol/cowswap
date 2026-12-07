/**
 * @jest-environment node
 */

import { SupportedChainId } from '@cowprotocol/cow-sdk'

import { isListedAsset, RWA_CHAIN_IDS } from './networks'
import { getAllAssets, getAllAssetSummaries, getAssetByTicker, getAssets, getAssetSummaries } from './registry'

const chainIdsOf = (assets: { tokens: { chainId: number }[] }[]): number[] =>
  [...new Set(assets.flatMap((asset) => asset.tokens.map((token) => token.chainId)))].sort()

describe('isListedAsset', () => {
  it.each([
    { chainIds: [SupportedChainId.ROBINHOOD, SupportedChainId.MAINNET], expected: true },
    { chainIds: [SupportedChainId.ROBINHOOD], expected: true },
    { chainIds: [SupportedChainId.SEPOLIA], expected: false },
  ])('is $expected for tokens on $chainIds', ({ chainIds, expected }) => {
    expect(isListedAsset({ tokens: chainIds.map((chainId) => ({ chainId })) })).toBe(expected)
  })
})

describe('registry views', () => {
  it('lists tokens on every RWA network, and on no other', () => {
    expect(chainIdsOf(getAssets())).toEqual([...RWA_CHAIN_IDS].sort())
    expect(chainIdsOf(getAssetSummaries())).toEqual([...RWA_CHAIN_IDS].sort())
  })

  it('lists a Robinhood-only asset, and keeps it for holdings', () => {
    const run = getAssetByTicker('RUN')

    expect(run?.tokens.map((token) => token.chainId)).toEqual([SupportedChainId.ROBINHOOD])
    expect(getAllAssets().find((asset) => asset.ticker === 'RUN')?.tokens.length).toBeGreaterThan(0)
    expect(getAllAssetSummaries().some((asset) => asset.ticker === 'RUN')).toBe(true)
  })

  it('keeps Robinhood tokens for holdings', () => {
    expect(chainIdsOf(getAllAssets())).toContain(SupportedChainId.ROBINHOOD)
  })
})
