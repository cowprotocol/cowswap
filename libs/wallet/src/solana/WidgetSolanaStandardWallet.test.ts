/**
 * @jest-environment node
 *
 * `@solana/web3.js` reads transaction bytes through `@solana/buffer-layout`, which rejects the
 * `Buffer` jsdom hands it: that one comes from another realm, so `instanceof Uint8Array` is false.
 */
import type { WidgetSolanaProvider } from '@cowprotocol/iframe-transport'

import { SolanaSignTransaction } from '@solana/wallet-standard-features'

import { WidgetSolanaStandardWallet } from './WidgetSolanaStandardWallet'

jest.mock('../reown/solanaNetwork', () => ({ IS_SOLANA_DEVNET: false }))

const ACCOUNT = 'GsbwXfJraMomNxBcjK7xK2xQx5MQgQx8Lk1Z9eJ8eJ8e'

function createProvider(): WidgetSolanaProvider {
  return {
    connect: jest.fn(async () => [ACCOUNT]),
    disconnect: jest.fn(async () => void 0),
    signTransactions: jest.fn(async (transactions: Uint8Array[]) => transactions),
    on: jest.fn(),
  } as unknown as WidgetSolanaProvider
}

describe('WidgetSolanaStandardWallet', () => {
  it('offers the host account and the signing feature while dapp mode is on', async () => {
    const wallet = new WidgetSolanaStandardWallet(createProvider())

    await wallet.features['standard:connect'].connect()

    expect(wallet.accounts.map(({ address }) => address)).toEqual([ACCOUNT])
    expect(wallet.accounts[0]?.features).toEqual([SolanaSignTransaction])
  })

  it('goes inert when the host leaves dapp mode, and tells whoever is listening', async () => {
    const wallet = new WidgetSolanaStandardWallet(createProvider())
    const onChange = jest.fn()

    await wallet.features['standard:connect'].connect()
    wallet.features['standard:events'].on('change', onChange)

    wallet.deactivate()

    expect(wallet.accounts).toEqual([])
    // Reown drops a connector whose wallet reports no accounts; without this it keeps the host
    // wallet in the connect modal that standalone mode is supposed to be free of.
    expect(onChange).toHaveBeenCalledWith({ accounts: [] })
  })

  it('refuses to connect or sign while inert, rather than signing with the host wallet', async () => {
    const provider = createProvider()
    const wallet = new WidgetSolanaStandardWallet(provider)

    wallet.deactivate()

    await expect(wallet.features['standard:connect'].connect()).rejects.toThrow('standalone mode')
    await expect(
      wallet.features[SolanaSignTransaction].signTransaction({
        account: { address: ACCOUNT } as never,
        transaction: Uint8Array.from([1, 2, 3]),
      }),
    ).rejects.toThrow('standalone mode')
    expect(provider.signTransactions).not.toHaveBeenCalled()
  })

  it('serves again once the host returns to dapp mode', async () => {
    const wallet = new WidgetSolanaStandardWallet(createProvider())

    wallet.deactivate()
    wallet.activate()

    const { accounts } = await wallet.features['standard:connect'].connect()

    expect(accounts.map(({ address }) => address)).toEqual([ACCOUNT])
    expect(wallet.accounts.map(({ address }) => address)).toEqual([ACCOUNT])
  })
})
