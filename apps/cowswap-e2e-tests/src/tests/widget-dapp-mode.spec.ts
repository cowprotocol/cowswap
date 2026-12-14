import { SupportedChainId } from '@cowprotocol/cow-sdk'
import { TEST_IDS } from '@cowprotocol/test-ids'

import { test, expect } from '../fixtures/widgetDappMode'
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
 * A wallet covering one family cannot be carried into the other, so the host has to get hold of a
 * second one. It offers, it never takes: AppKit holds both namespaces at once, so the wallet the
 * user connected by hand stays where it is. Dropping it used to happen here and was the one
 * irreversible thing this flow did, on a report that cannot be told apart from the widget echoing
 * the chain the host just gave it. These two pin the wallet surviving.
 */
test.describe('Widget in dapp mode, with an EVM-only wallet', () => {
  test.use({ mockWalletNamespaces: 'eip155' })

  test('[WDG-04] offers a Solana wallet, keeping the EVM one, when the widget moves to Solana', async ({
    wallet,
    widgetDappMode,
  }) => {
    await widgetDappMode.open()

    await widgetDappMode.selectSellToken('Solana', 'WSOL')

    await expect(widgetDappMode.hostWalletList).toBeVisible()
    // Both halves on purpose. `disconnectedWallets` is the durable record of a drop — AppKit puts a
    // namespace straight back into `connected_namespaces` afterwards, so that one would call a
    // dropped wallet connected. And the account button proves the wallet is still *presented*, not
    // merely un-dropped: the whole point is that the user keeps what they connected by hand.
    await expect.poll(() => widgetDappMode.disconnectedWallets('eip155')).toEqual([])
    await expect(widgetDappMode.hostAccount).toHaveAttribute('address', addressPattern(wallet.address))
    // The host owns the selection, so a disconnect must not drag the widget back off the chain the
    // user just picked — the wallet list that opens is for Solana. Not pinned to a field: crossing
    // families re-seeds the pair with the new chain's defaults, which can leave the picked token on
    // either side.
    await expect(widgetDappMode.widget.locator(selectedToken('WSOL'))).toBeVisible()
  })
})

test.describe('Widget in dapp mode, with a Solana-only wallet', () => {
  test.use({ mockWalletNamespaces: 'solana' })

  test('[WDG-05] offers an EVM wallet, keeping the Solana one, when the widget moves to Ethereum', async ({
    wallet,
    widgetDappMode,
  }) => {
    await widgetDappMode.open()

    await widgetDappMode.selectSellToken('Ethereum', 'COW')

    await expect(widgetDappMode.hostWalletList).toBeVisible()
    await expect.poll(() => widgetDappMode.disconnectedWallets('solana')).toEqual([])
    await expect(widgetDappMode.hostAccount).toHaveAttribute('address', addressPattern(wallet.solanaAddress))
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
