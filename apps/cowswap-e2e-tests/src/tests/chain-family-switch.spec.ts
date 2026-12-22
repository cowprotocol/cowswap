import type { Hex } from 'viem'

import { SupportedChainId } from '@cowprotocol/cow-sdk'

import { test, expect } from '../fixtures'

/**
 * Switching between the EVM and Solana chain families turns on what the *connected wallet* covers,
 * which is the one thing a unit test cannot see: AppKit decides it from the namespaces the wallet
 * registered connectors in. So each block below connects a differently shaped wallet and drives the
 * same user flow — pick a sell token from the other family in the token selector, the step where
 * `useOpenTokenSelectWidget` consults `useCrossChainFamilySwitch` — to pin the two outcomes:
 *
 * - a single-family wallet (EVM-only like Rabby, Solana-only like Squads) cannot sign on the target
 *   network, so the switch is confirmed with the user and the wallet disconnected;
 * - a wallet covering both families switches seamlessly, staying connected throughout.
 *
 * `mockWalletNamespaces` is what shapes the wallet — see the option's own doc comment.
 */
test.use({ mockWalletKey: process.env.INTEGRATION_TEST_PRIVATE_KEY as Hex | undefined })

// Solana's default sell token is wrapped SOL, the way the EVM chains default to wrapped native.
const WSOL = 'WSOL'
const SOL = 'SOL'
const WETH = 'WETH'

test.describe('Chain family switching', () => {
  test.beforeEach(async ({ mocks }) => {
    // Nothing here trades; an account's order list is only background polling.
    mocks.cowApi.set('accountOrders', [])
  })

  test.describe('Solana-only wallet', () => {
    test.use({ mockWalletNamespaces: 'solana', mockWalletAutoConnect: false })

    test.beforeEach(async ({ wallet, swapPage }) => {
      await wallet.openApp({ chainId: SupportedChainId.SOLANA })
      await wallet.connectViaModal({ walletName: 'E2E Solana Wallet' })
      await swapPage.unlockIfNeeded()
      await swapPage.waitForBothCurrenciesResolved()
    })

    test('[CS-415] asks before dropping a Solana-only wallet for an EVM sell token', async ({
      swapPage,
      chainFamilySwitchModal,
    }) => {
      await expect(swapPage.sellTokenSelect).toHaveAttribute('aria-label', `Selected token: ${WSOL}`)

      await swapPage.tokens.openInput()
      await swapPage.tokens.selectChain('Ethereum')
      await swapPage.tokens.pick(WETH)

      await expect(chainFamilySwitchModal.descriptionFor('Solana', 'Ethereum')).toBeVisible()
      await expect(chainFamilySwitchModal.cannotSignNoticeFor('Ethereum')).toBeVisible()
    })

    test('[CS-415] keeps the Solana wallet and its token when the switch is declined', async ({
      swapPage,
      header,
      chainFamilySwitchModal,
    }) => {
      await swapPage.tokens.openInput()
      await swapPage.tokens.selectChain('Ethereum')
      await swapPage.tokens.pick(WETH)
      await chainFamilySwitchModal.cancel()
      // Declining leaves the user in the picker they were using — close it the way they would.
      await swapPage.tokens.close()

      await expect(swapPage.page).toHaveURL(new RegExp(`/#/${SupportedChainId.SOLANA}/swap`))
      await expect(header.walletStatus).toBeVisible()
      await expect(swapPage.sellTokenSelect).toHaveAttribute('aria-label', `Selected token: ${WSOL}`)
    })

    test('[CS-415] disconnects and asks for another wallet once the switch is confirmed', async ({
      swapPage,
      header,
      chainFamilySwitchModal,
    }) => {
      await swapPage.tokens.openInput()
      await swapPage.tokens.selectChain('Ethereum')
      await swapPage.tokens.pick(WETH)
      await chainFamilySwitchModal.confirm()

      await expect(swapPage.page).toHaveURL(new RegExp(`/#/${SupportedChainId.MAINNET}/swap`))
      await expect(header.walletStatus).toBeHidden()
      await expect(header.walletConnectionModal).toBeVisible()
    })
  })

  test.describe('EVM-only wallet', () => {
    test('[CS-414] asks before dropping an EVM-only wallet for a Solana sell token @smoke', async ({
      wallet,
      swapPage,
      chainFamilySwitchModal,
    }) => {
      await wallet.openApp({ chainId: SupportedChainId.MAINNET })
      await swapPage.unlockIfNeeded()
      await swapPage.waitForBothCurrenciesResolved()

      await swapPage.tokens.openInput()
      await swapPage.tokens.selectChain('Solana')
      await swapPage.tokens.pick(SOL)

      await expect(chainFamilySwitchModal.descriptionFor('Ethereum', 'Solana')).toBeVisible()
      await expect(chainFamilySwitchModal.cannotSignNoticeFor('Solana')).toBeVisible()
    })
  })

  test.describe('MetaMask covering both families', () => {
    test.use({ mockWalletNamespaces: 'both', mockWalletBrand: 'metamask', mockWalletAutoConnect: false })

    test('[CS-477] switches the MetaMask extension without asking or disconnecting', async ({
      wallet,
      swapPage,
      header,
      chainFamilySwitchModal,
    }) => {
      await wallet.openApp({ chainId: SupportedChainId.SOLANA })
      await wallet.connectViaModal({ namespace: 'solana' })
      await swapPage.unlockIfNeeded()
      await swapPage.waitForBothCurrenciesResolved()

      await swapPage.tokens.openInput()
      await swapPage.tokens.selectChain('Ethereum')
      await swapPage.tokens.pick(WETH)

      // The switch has to have landed before the hidden check: `toBeHidden()` passes on its first
      // poll, so asserting it while the app is still deciding can never catch the modal.
      await expect(swapPage.page).toHaveURL(new RegExp(`/#/${SupportedChainId.MAINNET}/swap`))
      await expect(chainFamilySwitchModal.dialog).toBeHidden()
      await expect(header.walletStatus).toContainText(wallet.address.slice(0, 6))
    })
  })

  test.describe('Wallet covering both families', () => {
    test.use({ mockWalletNamespaces: 'both', mockWalletAutoConnect: false })

    test('[CS-477] switches a dual-namespace wallet without asking or disconnecting @smoke', async ({
      wallet,
      swapPage,
      header,
      chainFamilySwitchModal,
    }) => {
      await wallet.openApp({ chainId: SupportedChainId.SOLANA })
      await wallet.connectViaModal({ namespace: 'solana' })
      await swapPage.unlockIfNeeded()
      await swapPage.waitForBothCurrenciesResolved()

      await expect(header.walletStatus).toContainText(wallet.solanaAddress.slice(0, 6))

      await swapPage.tokens.openInput()
      await swapPage.tokens.selectChain('Ethereum')
      await swapPage.tokens.pick(WETH)

      await expect(swapPage.page).toHaveURL(new RegExp(`/#/${SupportedChainId.MAINNET}/swap`))
      await expect(chainFamilySwitchModal.dialog).toBeHidden()
      await expect(swapPage.sellTokenSelect).toHaveAttribute('aria-label', `Selected token: ${WETH}`)
      // The wallet is carried into the EVM namespace rather than reconnected from scratch.
      await expect(header.walletStatus).toContainText(wallet.address.slice(0, 6))
    })
  })
})
