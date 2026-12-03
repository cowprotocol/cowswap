import { TEST_IDS } from '@cowprotocol/test-ids'

import { test, expect } from '../fixtures/widgetDappMode'
import { PUBLIC_ANVIL_KEY, TEST_SOLANA_SECRET_KEY } from '../mockWallet/testKeys'

test.use({
  mockWalletKey: PUBLIC_ANVIL_KEY,
  // The host lends Solana only, which is the case the widget keeps getting wrong.
  mockWalletNamespaces: 'solana',
  solanaWalletSecretKey: TEST_SOLANA_SECRET_KEY,
  mockWalletTopWindowOnly: true,
})

test.describe('Widget in dapp mode', () => {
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
