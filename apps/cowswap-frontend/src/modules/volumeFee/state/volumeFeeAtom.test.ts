import { createStore } from 'jotai'

import { SupportedChainId } from '@cowprotocol/cow-sdk'
import { walletInfoAtom } from '@cowprotocol/wallet'

import { injectedWidgetPartnerFeeAtom } from 'entities/injectedWidget'

import { tradeTypeAtom } from 'modules/trade'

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

  // The Solana order book reads the fee from the order's app data, so a base58 recipient is paid.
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

  // Nothing on Solana can pay an EVM address, and the order book refuses the document outright.
  it('charges no partner fee on Solana when the recipient is an EVM address', () => {
    expect(readVolumeFee(SupportedChainId.SOLANA)).toBeUndefined()
  })

  it('charges no partner fee on Solana when the recipient is base58 but not a 32-byte public key', () => {
    const partnerFee = { bps: 50, recipient: { [SupportedChainId.SOLANA]: 'z'.repeat(44) } }

    expect(readVolumeFee(SupportedChainId.SOLANA, partnerFee)).toBeUndefined()
  })

  it('charges no partner fee on an EVM chain when the recipient is a Solana address', () => {
    const partnerFee = { bps: 50, recipient: SOLANA_RECIPIENT }

    expect(readVolumeFee(SupportedChainId.MAINNET, partnerFee)).toBeUndefined()
  })
})
