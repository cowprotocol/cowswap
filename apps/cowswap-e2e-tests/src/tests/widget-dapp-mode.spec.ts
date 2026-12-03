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
    // positive signal, and not pinned to a field: moving to Ethereum re-seeds the pair with that
    // chain's defaults, which can leave COW on either side.
    await expect(
      widgetDappMode.widget.locator(`[data-testid="${TEST_IDS.currencyBalanceText}"]`).filter({ hasText: '5 COW' }),
    ).toBeVisible()
  })
})
