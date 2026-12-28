import { getIsSafeAppIframe } from '@cowprotocol/common-utils'
import { SupportedChainId } from '@cowprotocol/cow-sdk'

import { getInitialChainId } from './getInitialChainId'

const mockConstants = { IS_SOLANA_WALLET_ENABLED: true }

jest.mock('../constants', () => ({
  get IS_SOLANA_WALLET_ENABLED() {
    return mockConstants.IS_SOLANA_WALLET_ENABLED
  },
}))

jest.mock('@cowprotocol/common-utils', () => ({
  ...jest.requireActual('@cowprotocol/common-utils'),
  getIsSafeAppIframe: jest.fn(),
}))

const getIsSafeAppIframeMock = getIsSafeAppIframe as jest.Mock

function rememberEvmWallet(): void {
  localStorage.setItem('@appkit/eip155:connected_connector_id', 'injected')
}

function rememberSolanaWallet(): void {
  localStorage.setItem('@appkit/solana:connected_connector_id', 'Solflare')
}

function setActiveNamespace(namespace: 'eip155' | 'solana'): void {
  localStorage.setItem('@appkit/active_namespace', namespace)
}

describe('getInitialChainId', () => {
  beforeEach(() => {
    localStorage.clear()
    window.location.hash = ''
    mockConstants.IS_SOLANA_WALLET_ENABLED = true
    getIsSafeAppIframeMock.mockReturnValue(false)
  })

  it('falls back to Mainnet when no wallet is remembered', () => {
    expect(getInitialChainId()).toBe(SupportedChainId.MAINNET)
  })

  it('starts on Solana when only a Solana wallet is remembered', () => {
    rememberSolanaWallet()

    expect(getInitialChainId()).toBe(SupportedChainId.SOLANA)
  })

  it('starts on Solana for a Solana-only wallet left behind on the EVM namespace', () => {
    rememberSolanaWallet()
    setActiveNamespace('eip155')

    expect(getInitialChainId()).toBe(SupportedChainId.SOLANA)
  })

  it('starts on Solana when the EVM wallet was disconnected', () => {
    rememberSolanaWallet()
    localStorage.setItem('cowswap-wallet.recentConnectorId', '"injected"')
    setActiveNamespace('eip155')

    expect(getInitialChainId()).toBe(SupportedChainId.SOLANA)
  })

  it('follows the last active namespace when both wallets are remembered', () => {
    rememberSolanaWallet()
    rememberEvmWallet()

    setActiveNamespace('eip155')
    expect(getInitialChainId()).toBe(SupportedChainId.MAINNET)

    setActiveNamespace('solana')
    expect(getInitialChainId()).toBe(SupportedChainId.SOLANA)
  })

  it('prefers the chain in the URL over the remembered wallet', () => {
    rememberSolanaWallet()
    window.location.hash = '#/1/swap/WETH'

    expect(getInitialChainId()).toBe(SupportedChainId.MAINNET)
  })

  it('ignores a remembered Solana wallet inside a Safe App', () => {
    rememberSolanaWallet()
    getIsSafeAppIframeMock.mockReturnValue(true)

    expect(getInitialChainId()).toBe(SupportedChainId.MAINNET)
  })

  it('ignores a remembered Solana wallet where Solana wallets are disabled', () => {
    rememberSolanaWallet()
    mockConstants.IS_SOLANA_WALLET_ENABLED = false

    expect(getInitialChainId()).toBe(SupportedChainId.MAINNET)
  })
})
