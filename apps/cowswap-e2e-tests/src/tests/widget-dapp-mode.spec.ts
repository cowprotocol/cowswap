import { SupportedChainId } from '@cowprotocol/cow-sdk'
import { TEST_IDS } from '@cowprotocol/test-ids'

import { test, expect } from '../fixtures/widgetDappMode'
import { E2E_WALLET_INFO } from '../mockWallet/injectedShim'
import { PUBLIC_ANVIL_KEY, TEST_SOLANA_SECRET_KEY } from '../mockWallet/testKeys'

const COW_MAINNET = '0xDEf1CA1fb7FBcDC777520aa7f396b4E015F497aB'

test.use({
  mockWalletKey: PUBLIC_ANVIL_KEY,
  solanaWalletSecretKey: TEST_SOLANA_SECRET_KEY,
  // The wallet lives in the host page only: registering it inside the iframe too would let the
  // widget connect to it directly and pass a test the real lending path would fail.
  mockWalletTopWindowOnly: true,
})

test.describe('Widget in dapp mode', () => {
  test.use({ mockWalletNamespaces: 'solana' })

  test('[WDG-01] borrows the host page Solana wallet instead of asking to connect @smoke', async ({
    widgetDappMode,
  }) => {
    await widgetDappMode.open()

    // Dapp mode deliberately hides the widget's own wallet button (`TradeWidgetForm.tsx` gates it on
    // `standaloneMode !== false`), so the sell balance is the signal instead: `CurrencyInputPanel`
    // renders that row only for a resolved account, and here the only account there can be is the
    // host's.
    await expect(
      widgetDappMode.widget.locator(`#input-currency-input [data-testid="${TEST_IDS.currencyBalanceText}"]`),
    ).toBeVisible()
    await expect(widgetDappMode.widget.getByRole('button', { name: /connect wallet/i })).toHaveCount(0)
  })
})

test.describe('Widget in dapp mode, with a wallet covering both chain families', () => {
  // Phantom's shape: one wallet registered in both namespaces, connected on Solana only — which is
  // how a user arrives after picking Solana in the connect dialog.
  test.use({
    mockWalletNamespaces: 'both',
    mockWalletAutoConnectNamespace: 'solana',
  })

  test('[WDG-02] has the host connect its EVM namespace when the widget moves to an EVM chain', async ({
    mocks,
    wallet,
    widgetDappMode,
  }) => {
    // Balances are per account, so a row for the EVM address can only render once that address is
    // the widget's — which is the whole claim under test.
    mocks.balances.set(wallet.address, SupportedChainId.MAINNET, { [COW_MAINNET]: '5000000000000000000' })

    await widgetDappMode.open()
    await widgetDappMode.settleOnSolana()

    await widgetDappMode.selectSellToken('Ethereum', 'COW')

    // Deliberately not "the Connect Wallet button is gone": that absence also holds while the form
    // reads "Select a token", and a failed quote outranks the wallet check in `validateTradeForm` —
    // so it would pass for reasons that have nothing to do with this fix. The balance is the
    // positive signal.
    await expect(
      widgetDappMode.widget.locator(`[data-testid="${TEST_IDS.currencyBalanceText}"]`).filter({ hasText: '5 COW' }),
    ).toBeVisible()

    // Pinned to the sell field on purpose. COW is also Ethereum's default *buy* token, so an
    // assertion that merely finds COW somewhere passes while the host overwrites the user's pick
    // with the chain defaults — which is exactly how that bug stayed hidden here.
    await expect(widgetDappMode.widget.locator(`#input-currency-input ${selectedToken('COW')}`)).toBeVisible()

    // The host has to end up showing the wallet it now lends, not the one it lent before: AppKit
    // keeps the namespace the last connect left active, and the configurator's whole wallet UI
    // reads that.
    await expect(widgetDappMode.hostAccount).toHaveAttribute('address', addressPattern(wallet.address))
    // Carried across, never disconnected — switching back must not cost another approval.
    await expect.poll(() => widgetDappMode.disconnectedWallets('solana')).toEqual([])
  })

  test('[WDG-06] still has the host wallet when the widget comes back to Solana', async ({
    mocks,
    wallet,
    widgetDappMode,
  }) => {
    mocks.balances.set(wallet.address, SupportedChainId.MAINNET, { [COW_MAINNET]: '5000000000000000000' })

    await widgetDappMode.open()
    await widgetDappMode.settleOnSolana()

    // Out to the other family and back. Once the host holds an account in both namespaces, the one
    // the widget needs is no longer the one AppKit has active — and the widget has to keep getting
    // the Solana wallet regardless of which namespace the host is currently showing.
    await widgetDappMode.selectSellToken('Ethereum', 'COW')
    await expect(
      widgetDappMode.widget.locator(`[data-testid="${TEST_IDS.currencyBalanceText}"]`).filter({ hasText: '5 COW' }),
    ).toBeVisible()

    await widgetDappMode.selectSellToken('Solana', 'WSOL')

    await expect(
      widgetDappMode.widget.locator(`#input-currency-input [data-testid="${TEST_IDS.currencyBalanceText}"]`),
    ).toBeVisible()
    await expect(widgetDappMode.widget.getByRole('button', { name: /connect wallet/i })).toHaveCount(0)
  })
})

test.describe('Widget in dapp mode, with a wallet covering both chain families on EVM', () => {
  test.use({
    mockWalletNamespaces: 'both',
    mockWalletAutoConnectNamespace: 'eip155',
  })

  test('[WDG-03] has the host connect its Solana namespace when the widget moves to Solana', async ({
    wallet,
    widgetDappMode,
  }) => {
    await widgetDappMode.open()

    await widgetDappMode.selectSellToken('Solana', 'WSOL')

    await expect(widgetDappMode.hostAccount).toHaveAttribute('address', wallet.solanaAddress)
    await expect.poll(() => widgetDappMode.disconnectedWallets('eip155')).toEqual([])
  })
})

/**
 * The drop below answers a move the widget made. A wallet connected while the widget is standing
 * still is the opposite case: the widget's report is older than the wallet, so reading it as a move
 * disconnects the wallet the user picked a moment ago.
 */
test.describe('Widget in dapp mode, connecting a Solana-only wallet from the host', () => {
  test.use({ mockWalletNamespaces: 'solana', mockWalletAutoConnect: false })

  test('[WDG-07] keeps the wallet while the widget is still reporting the EVM chain it came up on', async ({
    widgetDappMode,
  }) => {
    await widgetDappMode.open()

    await widgetDappMode.connectHostWallet()

    // The host moves the widget to the family its new wallet can sign for, and the balance row is
    // what says the widget actually got that wallet — `CurrencyInputPanel` renders it only for a
    // resolved account, and in dapp mode the only account there can be is the host's.
    await expect(
      widgetDappMode.widget.locator(`#input-currency-input [data-testid="${TEST_IDS.currencyBalanceText}"]`),
    ).toBeVisible()
    await expect(widgetDappMode.hostAccount).toBeVisible()
    await expect.poll(() => widgetDappMode.disconnectedWallets('solana')).toEqual([])
  })
})

test.describe('Widget in dapp mode, connecting an EVM-only wallet from the host', () => {
  test.use({ mockWalletNamespaces: 'eip155', mockWalletAutoConnect: false })

  test('[WDG-08] moves the widget off Solana rather than leaving it with a wallet that cannot sign there', async ({
    widgetDappMode,
  }) => {
    await widgetDappMode.open()

    // On Solana with nothing connected: the widget offers the chain whether or not a wallet is lent.
    await widgetDappMode.selectSellToken('Solana', 'WSOL')

    await widgetDappMode.connectHostWallet({ walletName: E2E_WALLET_INFO.name })

    // Crossing families re-seeds the pair from the new chain's defaults, so the move is pinned on
    // WSOL being gone rather than on a particular token arriving.
    await expect(widgetDappMode.widget.locator(selectedToken('WSOL'))).toHaveCount(0)
    // Not the balance row the other specs use: the widget lands on the wallet's own chain, which
    // this one gives no balance fixture. The form's button is the account signal instead —
    // `validateTradeForm` puts "Connect Wallet" there for a missing account, and dapp mode leaves
    // the widget no way to get one, so the only account it can be showing is the host's.
    await expect(widgetDappMode.widget.getByRole('button', { name: /connect wallet/i })).toHaveCount(0)
    await expect(widgetDappMode.hostAccount).toBeVisible()
    await expect.poll(() => widgetDappMode.disconnectedWallets('eip155')).toEqual([])
  })
})

/**
 * A wallet covering one family cannot be carried into the other, and the host lends the widget one
 * provider per family — so an address that can no longer sign for what the widget shows has to go.
 * The host stops there: picking the next wallet is its own UI's job, which is what keeps an
 * integrator's side of this to a single rule. These two pin the drop.
 */
test.describe('Widget in dapp mode, with an EVM-only wallet', () => {
  test.use({ mockWalletNamespaces: 'eip155' })

  test('[WDG-04] disconnects the host wallet when the widget moves to Solana', async ({ widgetDappMode }) => {
    await widgetDappMode.open()

    await widgetDappMode.selectSellToken('Solana', 'WSOL')

    // The durable record of a drop: AppKit puts a namespace straight back into
    // `connected_namespaces` right afterwards, so that one would call a dropped wallet connected.
    await expect.poll(() => widgetDappMode.disconnectedWallets('eip155')).not.toEqual([])
    await expect(widgetDappMode.hostWalletList).toHaveCount(0)
    // The host owns the selection, so a disconnect must not drag the widget back off the chain the
    // user just picked — the wallet list that opens is for Solana. Not pinned to a field: crossing
    // families re-seeds the pair with the new chain's defaults, which can leave the picked token on
    // either side.
    await expect(widgetDappMode.widget.locator(selectedToken('WSOL'))).toBeVisible()
  })
})

test.describe('Widget in dapp mode, with a Solana-only wallet', () => {
  test.use({ mockWalletNamespaces: 'solana' })

  test('[WDG-05] disconnects the host wallet when the widget moves to an EVM chain', async ({ widgetDappMode }) => {
    await widgetDappMode.open()
    await widgetDappMode.settleOnSolana()

    await widgetDappMode.selectSellToken('Ethereum', 'COW')

    await expect.poll(() => widgetDappMode.disconnectedWallets('solana')).not.toEqual([])
    await expect(widgetDappMode.hostWalletList).toHaveCount(0)
    await expect(widgetDappMode.widget.locator(selectedToken('COW'))).toBeVisible()
  })
})

/** AppKit stores the address as the wallet checksummed it; the mock hands it back in its own case. */
function addressPattern(address: string): RegExp {
  return new RegExp(`^${address}$`, 'i')
}

function selectedToken(symbol: string): string {
  return `[aria-label="Selected token: ${symbol}"]`
}
