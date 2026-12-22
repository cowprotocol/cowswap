import { TEST_IDS } from '@cowprotocol/test-ids'

import { expect, type FrameLocator, type Locator, type Page } from '@playwright/test'

import { test as mockWalletTest } from './mockWallet'

import { E2E_SOLANA_WALLET_INFO } from '../mockWallet/solanaStandardShim'

const CONFIGURATOR_URL = 'http://localhost:4200'
const WIDGET_APP_URL = 'http://localhost:3000'

// `WIDGET_IFRAME_ID` in libs/widget-lib: copied, this project has no path mapping into the libs.
const WIDGET_IFRAME_ID = 'cowswap-widget-iframe'

// `resolveConfiguratorFormValues` merges onto the defaults, so a few fields are a complete seed.
const CONFIGURATOR_FORM_VALUES_STORAGE_KEY = 'widget-cfg-form-values'

/**
 * The only durable record of a drop. AppKit puts a namespace straight back into
 * `@appkit/connected_namespaces` within the same tick, and the account button also disappears when
 * another namespace merely becomes the active one.
 */
const APPKIT_DISCONNECTED_CONNECTORS_KEY = '@appkit/disconnected_connector_ids'

export interface WidgetDappModeApi {
  /** The widget's iframe — `page` is the host, so every widget assertion goes through this. */
  readonly widget: FrameLocator
  /** Its `address` is the active namespace's account, i.e. the wallet the host believes it lends. */
  readonly hostAccount: Locator
  /** The card, not `w3m-modal`: the modal host stays in the DOM at `opacity: 0` and reads visible. */
  readonly hostWalletList: Locator
  /** Dapp mode gives the widget no way to get an account, so its absence says the host's arrived. */
  readonly widgetConnectWallet: Locator
  /** The widget's sell balance row, which `CurrencyInputPanel` renders only for a resolved account. */
  readonly widgetSellBalance: Locator
  /** Opens the configurator with the widget already in dapp mode, and waits for the iframe to boot. */
  open(): Promise<void>
  /** `open()` only means the form is there; a token picked before this is lost to the navigation. */
  settleOnSolana(): Promise<void>
  /** `namespace` answers the "Select Chain" step AppKit shows for a multi-namespace wallet. */
  connectHostWallet(opts?: { walletName?: string; namespace?: 'eip155' | 'solana' }): Promise<void>
  /** Picks a sell token on `chainLabel` inside the widget, the way a user crosses chain families. */
  selectSellToken(chainLabel: string, symbol: string): Promise<void>
  /** The wallet ids AppKit has recorded a disconnect for in `namespace`. */
  disconnectedWallets(namespace: string): Promise<string[]>
  /** A balance reading exactly `amount`, e.g. `5 COW`, on whichever side carries it. */
  balanceReading(amount: string): Locator
  /** A token selected on either side of the widget's form. */
  selectedToken(symbol: string): Locator
  /** The same, pinned to the sell field, for a symbol the buy side could also be showing. */
  selectedSellToken(symbol: string): Locator
}

interface WidgetDappModeFixtures {
  widgetDappMode: WidgetDappModeApi
}

/**
 * The configurator as the host page, the widget in its iframe borrowing the host's wallet. The two
 * run on different origins, which is the point: the wallet has to cross the same boundary a
 * partner's page puts there.
 */
export const test = mockWalletTest.extend<WidgetDappModeFixtures>({
  // `auto: true`: Playwright builds fixtures lazily, and the seed has to precede any navigation.
  widgetDappMode: [
    async ({ context, page }, use) => {
      await context.addInitScript(
        ([origin, key, values]) => {
          if (window.location.origin !== origin) return

          window.localStorage.setItem(key, values)
        },
        [
          CONFIGURATOR_URL,
          CONFIGURATOR_FORM_VALUES_STORAGE_KEY,
          JSON.stringify({ widgetMode: 'dapp', enableSolana: true, baseUrl: WIDGET_APP_URL }),
        ] as const,
      )

      await use(createWidgetDappModeApi(page))
    },
    { auto: true },
  ],
})

function createWidgetDappModeApi(page: Page): WidgetDappModeApi {
  const widget = page.frameLocator(`iframe#${WIDGET_IFRAME_ID}`)

  return {
    widget,
    hostAccount: page.getByTestId('account-button'),
    hostWalletList: page.locator('[data-testid="w3m-modal-card"]'),
    widgetConnectWallet: widget.getByRole('button', { name: /connect wallet/i }),
    widgetSellBalance: widget.locator(`#input-currency-input [data-testid="${TEST_IDS.currencyBalanceText}"]`),
    balanceReading(amount) {
      // `TokenAmount` puts the full-precision reading in `title`, which is what makes this exact —
      // Playwright's `hasText` is a substring filter, so '5 COW' would also accept '15 COW'.
      return widget.locator(`[data-testid="${TEST_IDS.currencyBalanceText}"] > [title="${amount}"]`)
    },
    selectedToken(symbol) {
      return widget.locator(selectedTokenSelector(symbol))
    },
    selectedSellToken(symbol) {
      return widget.locator(`#input-currency-input ${selectedTokenSelector(symbol)}`)
    },
    async open() {
      await page.goto(CONFIGURATOR_URL, { waitUntil: 'domcontentloaded' })
      // The iframe exists long before its bundle has booted, so wait for something actionable.
      await widget.locator('#input-currency-input').waitFor({ timeout: 60_000 })
    },
    async settleOnSolana() {
      await expect(widget.locator(`#input-currency-input ${selectedTokenSelector('WSOL')}`)).toBeVisible()
    },
    async connectHostWallet({ walletName = E2E_SOLANA_WALLET_INFO.name, namespace } = {}) {
      await page.getByTestId('connect-button').click()
      // By `name` rather than text: the rendered row also carries an "installed" badge and an image.
      await page.locator(`w3m-list-wallet[name="${walletName}"]`).first().click()

      if (namespace) await page.getByTestId(`wui-list-chain-${namespace}`).click()

      await expect(page.getByTestId('account-button')).toBeVisible()
    },
    async selectSellToken(chainLabel, symbol) {
      await widget.locator('#input-currency-input .open-currency-select-button').click()
      await widget.locator('#token-search-input').waitFor()

      // The widget is narrow enough for the compact chain strip, so the labelled rows sit behind it.
      const viewAll = widget.getByRole('button', { name: /view all/i })

      if (await viewAll.count()) await viewAll.first().click()

      await widget.getByText(chainLabel, { exact: true }).first().click()
      await widget.locator('#token-search-input').fill(symbol)
      await widget.locator(`#token-search-results [data-token-symbol="${symbol}"]`).first().click()
    },
    async disconnectedWallets(namespace) {
      const raw = await page.evaluate((key) => window.localStorage.getItem(key), APPKIT_DISCONNECTED_CONNECTORS_KEY)
      const byNamespace: unknown = raw ? JSON.parse(raw) : {}
      const ids = (byNamespace as Record<string, string[] | undefined>)[namespace] ?? []

      // AppKit seeds each namespace with an empty id before any wallet has been dropped from it.
      return ids.filter(Boolean).sort()
    },
  }
}

function selectedTokenSelector(symbol: string): string {
  return `[aria-label="Selected token: ${symbol}"]`
}

export { expect }
