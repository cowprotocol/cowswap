import { SupportedChainId } from '@cowprotocol/cow-sdk'

import { POLL_FUNDS_QUOTE_GAS, STATE_GAS_POLL_FUNDS_QUOTE_GAS } from 'entities/twap/composable-cow-poller.constants'

import { type EoaTwapQuotePreHookParams, getEoaTwapQuotePreHooks } from './getEoaTwapQuotePreHooks'

const EOA_TWAP: EoaTwapQuotePreHookParams = {
  orderClass: 'twap',
  isTwapEoaEnabled: true,
  isEoa: true,
  chainId: SupportedChainId.MAINNET,
}

const EXPECTED_QUOTE_HOOK = {
  target: '0x0000000000000000000000000000000000000000',
  callData: '0x',
}

describe('getEoaTwapQuotePreHooks', () => {
  it.each([
    ['Ethereum', SupportedChainId.MAINNET, STATE_GAS_POLL_FUNDS_QUOTE_GAS],
    ['Sepolia', SupportedChainId.SEPOLIA, STATE_GAS_POLL_FUNDS_QUOTE_GAS],
    ['Avalanche', SupportedChainId.AVALANCHE, POLL_FUNDS_QUOTE_GAS],
    ['Gnosis Chain', SupportedChainId.GNOSIS_CHAIN, POLL_FUNDS_QUOTE_GAS],
  ])('returns a stable no-op hook for an EOA TWAP on %s', (_label, chainId, gasLimit) => {
    const hooks = getEoaTwapQuotePreHooks({ ...EOA_TWAP, chainId })

    expect(hooks).toEqual([{ ...EXPECTED_QUOTE_HOOK, gasLimit }])
    expect(getEoaTwapQuotePreHooks({ ...EOA_TWAP, chainId })).toBe(hooks)
  })

  it.each([
    ['the feature flag is off', { isTwapEoaEnabled: false }],
    ['the wallet is not an EOA', { isEoa: false }],
    ['EOA detection is still loading', { isEoa: null }],
    ['the order class is market', { orderClass: 'market' }],
    ['the order class is limit', { orderClass: 'limit' }],
    ['there is no chain', { chainId: undefined }],
    ['the chain is not EVM', { chainId: SupportedChainId.SOLANA }],
  ] satisfies Array<[string, Partial<EoaTwapQuotePreHookParams>]>)('returns undefined when %s', (_label, override) => {
    expect(getEoaTwapQuotePreHooks({ ...EOA_TWAP, ...override })).toBeUndefined()
  })
})
