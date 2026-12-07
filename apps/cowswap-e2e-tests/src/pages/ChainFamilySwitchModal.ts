import type { Page, Locator } from '@playwright/test'

/**
 * The confirmation the app puts in front of a switch to the other chain family (EVM <-> Solana)
 * when the connected wallet cannot sign there — `useCrossChainFamilySwitch`. Confirming
 * disconnects the wallet and opens the connection modal for one that fits the target network.
 *
 * A wallet covering both families never reaches this, which is what `expectNotShown` asserts.
 */
export class ChainFamilySwitchModal {
  readonly page: Page
  readonly dialog: Locator
  readonly confirmButton: Locator
  readonly cancelButton: Locator

  constructor(page: Page) {
    this.page = page
    // The title is the only stable handle: `ConfirmationModal` renders through the shared
    // `ConfirmBottomDrawerOrDialog`, which carries no id or test id of its own.
    this.dialog = page.getByRole('dialog').filter({ hasText: 'Switching network type' })
    this.confirmButton = this.dialog.getByRole('button', { name: 'Connect wallet', exact: true })
    this.cancelButton = this.dialog.getByRole('button', { name: 'Cancel', exact: true })
  }

  descriptionFor(sourceChainLabel: string, targetChainLabel: string): Locator {
    return this.dialog.getByText(`You're switching from ${sourceChainLabel} to ${targetChainLabel}.`)
  }

  cannotSignNoticeFor(targetChainLabel: string): Locator {
    return this.dialog.getByText(`Your current wallet can't sign on ${targetChainLabel}`)
  }

  async confirm(): Promise<void> {
    await this.confirmButton.click()
    await this.dialog.waitFor({ state: 'hidden' })
  }

  async cancel(): Promise<void> {
    await this.cancelButton.click()
    await this.dialog.waitFor({ state: 'hidden' })
  }
}
