import { createStore } from 'jotai'

import { getCurrencyAddress } from '@cowprotocol/common-utils'
import { getAddressKey, SupportedChainId } from '@cowprotocol/cow-sdk'
import { walletInfoAtom } from '@cowprotocol/wallet'

import { correlatedTokensAtom } from 'entities/correlatedTokens'
import { injectedWidgetPartnerFeeAtom } from 'entities/injectedWidget'

import { derivedTradeStateAtom, tradeTypeAtom } from 'modules/trade'

import { TradeType } from 'common/modules/tradeNavigation'

import { volumeFeeAtom } from './volumeFeeAtom'

import { VolumeFee } from '../types'

jest.mock('@cowprotocol/wallet', () => {
  const { atom } = jest.requireActual<typeof import('jotai')>('jotai')

  return { walletInfoAtom: atom({ chainId: 1 }), walletDetailsAtom: atom({ isSafeApp: false }) }
})

jest.mock('common/state/featureFlagsState', () => {
  const { atom } = jest.requireActual<typeof import('jotai')>('jotai')

  return { featureFlagsAtom: atom({ isSafeAppFeeEnabled: false }) }
})

jest.mock('entities/injectedWidget', () => {
  const { atom } = jest.requireActual<typeof import('jotai')>('jotai')

  return { injectedWidgetPartnerFeeAtom: atom(undefined) }
})

jest.mock('entities/correlatedTokens', () => {
  const { atom } = jest.requireActual<typeof import('jotai')>('jotai')

  return { correlatedTokensAtom: atom({}) }
})

jest.mock('modules/trade', () => {
  const { atom } = jest.requireActual<typeof import('jotai')>('jotai')

  return { derivedTradeStateAtom: atom(undefined), tradeTypeAtom: atom(undefined) }
})

jest.mock('modules/tradeQuote', () => {
  const { atom } = jest.requireActual<typeof import('jotai')>('jotai')

  return { tradeQuotesAtom: atom({}) }
})

const EVM_RECIPIENT = '0x22af3D38E50ddedeb7C47f36faB321eC3Bb72A76'
const SOLANA_RECIPIENT = '943UYo6pSao4ogyeWtj8evhPUu1skvDP3ukp5iS5L4Yo'

const PARTNER_FEE = { bps: 50, recipient: EVM_RECIPIENT }
const DEFAULT_RECIPIENT = '0xF0d92d7166d72388812B5f4e696082b321C2c466'
const DEFAULT_FEE = { volumeBps: 1, recipient: DEFAULT_RECIPIENT }

// Plain token stubs: getCurrencyAddress() only reads chainId and address, and none of
// these are the native currency, so no real Token instance is needed.
const USDC = { chainId: SupportedChainId.MAINNET, address: '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48' }
const DAI = { chainId: SupportedChainId.MAINNET, address: '0x6B175474E89094C44Da98b954EedeAC495271d0F' }

// Passing `null` rather than `undefined` is the only way to turn the widget fee off here:
// an explicit `undefined` still triggers the default parameter and resolves PARTNER_FEE.
function readVolumeFee(chainId: SupportedChainId, partnerFee: unknown = PARTNER_FEE): VolumeFee | undefined {
  const store = createStore()

  store.set(walletInfoAtom, { chainId })
  store.set(injectedWidgetPartnerFeeAtom, partnerFee)
  store.set(tradeTypeAtom, { tradeType: TradeType.SWAP })

  return store.get(volumeFeeAtom)
}

describe('volumeFeeAtom', () => {
  it('resolves the widget partner fee on an EVM chain', () => {
    expect(readVolumeFee(SupportedChainId.MAINNET)).toEqual({ volumeBps: 50, recipient: EVM_RECIPIENT })
  })

  it('resolves a partner fee listed for Solana under its chain id', () => {
    const partnerFee = {
      bps: 50,
      recipient: { [SupportedChainId.MAINNET]: EVM_RECIPIENT, [SupportedChainId.SOLANA]: SOLANA_RECIPIENT },
    }

    expect(readVolumeFee(SupportedChainId.SOLANA, partnerFee)).toEqual({
      volumeBps: 50,
      recipient: SOLANA_RECIPIENT,
    })
  })

  it('charges no partner fee on Solana when the recipient is an EVM address', () => {
    expect(readVolumeFee(SupportedChainId.SOLANA)).toBeUndefined()
  })

  it('charges no partner fee on Solana when the recipient is base58 but not a 32-byte public key', () => {
    const partnerFee = { bps: 50, recipient: { [SupportedChainId.SOLANA]: 'z'.repeat(44) } }

    expect(readVolumeFee(SupportedChainId.SOLANA, partnerFee)).toBeUndefined()
  })

  it('falls back to the default fee on an EVM chain when the widget recipient is a Solana address', () => {
    const partnerFee = { bps: 50, recipient: SOLANA_RECIPIENT }

    expect(readVolumeFee(SupportedChainId.MAINNET, partnerFee)).toEqual(DEFAULT_FEE)
  })

  it('applies the default fee on an EVM chain when no widget fee is set', () => {
    expect(readVolumeFee(SupportedChainId.MAINNET, null)).toEqual(DEFAULT_FEE)
  })

  it('charges no fee on Solana when no widget fee is set', () => {
    expect(readVolumeFee(SupportedChainId.SOLANA, null)).toBeUndefined()
  })

  it('does not override a valid widget fee', () => {
    expect(readVolumeFee(SupportedChainId.MAINNET)).toEqual({ volumeBps: 50, recipient: EVM_RECIPIENT })
  })

  it('charges no default fee on a correlated pair', () => {
    const store = createStore()

    store.set(walletInfoAtom, { chainId: SupportedChainId.MAINNET })
    store.set(injectedWidgetPartnerFeeAtom, null)
    store.set(tradeTypeAtom, { tradeType: TradeType.SWAP })
    // A correlated entry lists every address in the group, so the pair only matches
    // when both of its sides are present.
    store.set(correlatedTokensAtom, {
      [SupportedChainId.MAINNET]: [
        {
          [getAddressKey(getCurrencyAddress(USDC as never))]: true,
          [getAddressKey(getCurrencyAddress(DAI as never))]: true,
        },
      ],
    })
    store.set(derivedTradeStateAtom, {
      inputCurrency: USDC,
      outputCurrency: DAI,
    } as never)

    expect(store.get(volumeFeeAtom)).toBeUndefined()
  })
})
