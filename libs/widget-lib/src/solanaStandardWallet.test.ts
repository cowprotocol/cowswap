import { SolanaProviderEvent } from '@cowprotocol/iframe-transport'

import {
  solanaProviderFromStandardWallet,
  type StandardWallet,
  type StandardWalletAccount,
} from './solanaStandardWallet'

const ACCOUNT = { address: 'CoWSoLaNaAcCoUnT11111111111111111111111111' }
const OTHER_ACCOUNT = { address: 'OtherAccount1111111111111111111111111111111' }
const SOLANA_ACCOUNT = {
  address: 'SoLaNaCaPaBlE111111111111111111111111111111',
  chains: ['solana:mainnet'],
  features: ['solana:signTransaction'],
}
const EVM_ACCOUNT = { address: '0x1111111111111111111111111111111111111111', chains: ['eip155:1'], features: [] }

type ChangeListener = (properties: { accounts?: readonly StandardWalletAccount[] }) => void

function createStandardWallet(
  overrides: Partial<Record<string, unknown>> = {},
  walletAccounts: readonly StandardWalletAccount[] = [ACCOUNT],
): {
  wallet: StandardWallet
  emitChange: ChangeListener
  signTransaction: jest.Mock
} {
  // A set, not a single slot: the production adapter registers one `change` subscription per event
  // it exposes, and a fixture that kept only the last one would silently drop the others — making
  // "this handler was not called" true because nothing ever called it.
  const changeListeners = new Set<ChangeListener>()
  const accounts = walletAccounts

  const signTransaction = jest.fn(
    async (...inputs: readonly { transaction: Uint8Array }[]) =>
      inputs.map(({ transaction }) => ({ signedTransaction: Uint8Array.from([...transaction, 0xff]) })) as readonly {
        signedTransaction: Uint8Array
      }[],
  )

  const wallet: StandardWallet = {
    accounts,
    features: {
      'standard:connect': { connect: async () => ({ accounts }) },
      'standard:disconnect': { disconnect: jest.fn(async () => void 0) },
      'standard:events': {
        on: (_event: 'change', listener: ChangeListener) => {
          changeListeners.add(listener)

          return () => {
            changeListeners.delete(listener)
          }
        },
      },
      'solana:signTransaction': { signTransaction },
      ...overrides,
    },
  }

  return {
    wallet,
    emitChange: (properties) => changeListeners.forEach((listener) => listener(properties)),
    signTransaction,
  }
}

describe('solanaProviderFromStandardWallet', () => {
  it('refuses a wallet that cannot sign Solana transactions', () => {
    const { wallet } = createStandardWallet({ 'solana:signTransaction': undefined })
    const withoutSigning: StandardWallet = {
      accounts: wallet.accounts,
      features: Object.fromEntries(
        Object.entries(wallet.features).filter(([name]) => name !== 'solana:signTransaction'),
      ),
    }

    expect(() => solanaProviderFromStandardWallet(withoutSigning)).toThrow('solana:signTransaction')
  })

  it('connects and reports the wallet accounts as base58 addresses', async () => {
    const { wallet } = createStandardWallet()

    await expect(solanaProviderFromStandardWallet(wallet).connect()).resolves.toEqual([ACCOUNT.address])
  })

  it('signs transactions through the wallet', async () => {
    const { wallet, signTransaction } = createStandardWallet()

    // The fake wallet appends 0xff.
    await expect(
      solanaProviderFromStandardWallet(wallet).signTransactions([Uint8Array.from([1, 2, 3])], ACCOUNT.address),
    ).resolves.toEqual([Uint8Array.from([1, 2, 3, 0xff])])
    expect(signTransaction).toHaveBeenCalledWith({ account: ACCOUNT, transaction: Uint8Array.from([1, 2, 3]) })
  })

  it('signs a batch in one call, preserving order', async () => {
    const { wallet } = createStandardWallet()

    await expect(
      solanaProviderFromStandardWallet(wallet).signTransactions(
        [Uint8Array.from([1, 2, 3]), Uint8Array.from([4, 5, 6])],
        ACCOUNT.address,
      ),
    ).resolves.toEqual([Uint8Array.from([1, 2, 3, 0xff]), Uint8Array.from([4, 5, 6, 0xff])])
  })

  it('reports an account switch', () => {
    const { wallet, emitChange } = createStandardWallet()
    const provider = solanaProviderFromStandardWallet(wallet)
    const onAccountsChanged = jest.fn()

    provider.on?.(SolanaProviderEvent.ACCOUNTS_CHANGED, onAccountsChanged)
    emitChange({ accounts: [OTHER_ACCOUNT] })

    expect(onAccountsChanged).toHaveBeenCalledWith([OTHER_ACCOUNT.address])
  })

  it('reads an empty account list as a disconnect, not an account switch', () => {
    const { wallet, emitChange } = createStandardWallet()
    const provider = solanaProviderFromStandardWallet(wallet)
    const onAccountsChanged = jest.fn()
    const onDisconnect = jest.fn()

    provider.on?.(SolanaProviderEvent.ACCOUNTS_CHANGED, onAccountsChanged)
    provider.on?.(SolanaProviderEvent.DISCONNECT, onDisconnect)
    emitChange({ accounts: [] })

    expect(onDisconnect).toHaveBeenCalledWith([])
    expect(onAccountsChanged).not.toHaveBeenCalled()
  })

  it('ignores the other chains of a multi-chain wallet, for both connecting and signing', async () => {
    const { wallet, signTransaction } = createStandardWallet({}, [EVM_ACCOUNT, SOLANA_ACCOUNT])
    const provider = solanaProviderFromStandardWallet(wallet)

    await expect(provider.connect()).resolves.toEqual([SOLANA_ACCOUNT.address])

    await provider.signTransactions([Uint8Array.from([1, 2, 3])], SOLANA_ACCOUNT.address)

    expect(signTransaction).toHaveBeenCalledWith({ account: SOLANA_ACCOUNT, transaction: Uint8Array.from([1, 2, 3]) })
  })

  it('refuses to sign with a Solana account that does not carry the signing feature', async () => {
    const watchOnly = { address: OTHER_ACCOUNT.address, chains: ['solana:mainnet'], features: ['solana:signMessage'] }
    const { wallet } = createStandardWallet({}, [watchOnly])

    await expect(
      solanaProviderFromStandardWallet(wallet).signTransactions([Uint8Array.from([1, 2, 3])], watchOnly.address),
    ).rejects.toThrow('no connected Solana account')
  })

  it('refuses to sign for an account the wallet has since switched away from', async () => {
    const { wallet, signTransaction } = createStandardWallet({}, [OTHER_ACCOUNT])

    // The request named the account the widget built for; signing with whatever is current now
    // would hand back bytes from a signer nobody asked for.
    await expect(
      solanaProviderFromStandardWallet(wallet).signTransactions([Uint8Array.from([1, 2, 3])], ACCOUNT.address),
    ).rejects.toThrow(`can no longer sign for ${ACCOUNT.address}`)
    expect(signTransaction).not.toHaveBeenCalled()
  })

  it('reads a switch to an account of another chain as a disconnect', () => {
    const { wallet, emitChange } = createStandardWallet()
    const provider = solanaProviderFromStandardWallet(wallet)
    const onAccountsChanged = jest.fn()
    const onDisconnect = jest.fn()

    provider.on?.(SolanaProviderEvent.ACCOUNTS_CHANGED, onAccountsChanged)
    provider.on?.(SolanaProviderEvent.DISCONNECT, onDisconnect)
    emitChange({ accounts: [EVM_ACCOUNT] })

    expect(onDisconnect).toHaveBeenCalledWith([])
    expect(onAccountsChanged).not.toHaveBeenCalled()
  })

  it('keeps the other subscription when one handler is registered for both events', () => {
    const { wallet, emitChange } = createStandardWallet()
    const provider = solanaProviderFromStandardWallet(wallet)
    const both = jest.fn()

    provider.on?.(SolanaProviderEvent.ACCOUNTS_CHANGED, both)
    provider.on?.(SolanaProviderEvent.DISCONNECT, both)
    provider.removeListener?.(SolanaProviderEvent.ACCOUNTS_CHANGED, both)
    emitChange({ accounts: [] })

    expect(both).toHaveBeenCalledWith([])
  })

  it('stops reporting changes once the listener is removed', () => {
    const { wallet, emitChange } = createStandardWallet()
    const provider = solanaProviderFromStandardWallet(wallet)
    const onAccountsChanged = jest.fn()

    provider.on?.(SolanaProviderEvent.ACCOUNTS_CHANGED, onAccountsChanged)
    provider.removeListener?.(SolanaProviderEvent.ACCOUNTS_CHANGED, onAccountsChanged)
    emitChange({ accounts: [OTHER_ACCOUNT] })

    expect(onAccountsChanged).not.toHaveBeenCalled()
  })
})
