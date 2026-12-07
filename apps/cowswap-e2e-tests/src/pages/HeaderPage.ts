import { TEST_IDS } from '@cowprotocol/test-ids'

import type { Page, Locator } from '@playwright/test'

/** The app-wide header (network selector, wallet status) — present on every route, not just Swap. */
export class HeaderPage {
  readonly page: Page
  readonly header: Locator
  readonly networkDialog: Locator
  readonly snackbarPopup: Locator
  /** `WalletStatusButton`'s connected state — absent entirely while no wallet is connected. */
  readonly walletStatus: Locator
  /** AppKit's own connection modal, a custom element whose contents live in a shadow root. */
  readonly walletConnectionModal: Locator

  constructor(page: Page) {
    this.page = page
    this.header = page.locator('#cowswap-app-header')
    this.networkDialog = page.getByRole('dialog')
    this.snackbarPopup = page.locator(`[data-testid="${TEST_IDS.snackbarPopup}"]`).first()
    this.walletStatus = page.locator('#web3-status-connected')
    this.walletConnectionModal = page.locator('w3m-modal')
  }

  /**
   * Opens the app's network selector (its trigger is an unlabelled `<div>`, so it's targeted by
   * the currently active network's own label text, scoped to the header to avoid ambiguity) and
   * picks `targetNetworkLabel` from the resulting dialog — the same flow a user driving the UI
   * would follow, as opposed to switching chains directly on the mocked wallet.
   */
  async switchNetwork(currentNetworkLabel: string, targetNetworkLabel: string): Promise<void> {
    await this.header.getByText(currentNetworkLabel, { exact: true }).click()
    await this.networkDialog.getByRole('button', { name: targetNetworkLabel, exact: true }).click()
  }
}
