import type { Hex } from 'viem'

import { SupportedChainId } from '@cowprotocol/cow-sdk'

import { test, expect } from '../fixtures'
import { TEST_SOLANA_ADDRESS, TEST_SOLANA_SECRET_KEY } from '../mockWallet/testKeys'

test.use({
  mockWalletKey: process.env.INTEGRATION_TEST_PRIVATE_KEY as Hex | undefined,
  mockWalletNamespaces: 'solana',
  solanaWalletSecretKey: TEST_SOLANA_SECRET_KEY,
})

test.describe('Solana mock wallet', () => {
  test.describe('without reconnect seeding', () => {
    test.use({ mockWalletAutoConnect: false })

    test('[SOL-01] The registered Wallet Standard wallet connects and reports its account @smoke', async ({
      wallet,
      page,
    }) => {
      await wallet.openApp({ chainId: SupportedChainId.SOLANA })

      await wallet.connectViaModal({ walletName: 'E2E Solana Wallet' })

      expect(wallet.solanaAddress).toBe(TEST_SOLANA_ADDRESS)
      await expect(page.locator('#web3-status-connected')).toContainText(TEST_SOLANA_ADDRESS.slice(0, 4))
    })
  })

  test.describe('with reconnect seeding', () => {
    test.use({ mockWalletAutoConnect: true })

    test('[SOL-02] The wallet comes back on load without touching the modal', async ({ wallet, page }) => {
      await wallet.openApp({ chainId: SupportedChainId.SOLANA })

      await expect(page.locator('#web3-status-connected')).toContainText(wallet.solanaAddress.slice(0, 4))
    })
  })
})
