import { TEST_IDS } from '@cowprotocol/test-ids'

import { expect, type FrameLocator, type Locator, type Page } from '@playwright/test'

import { test as mockWalletTest } from './mockWallet'

import { E2E_SOLANA_WALLET_INFO } from '../mockWallet/solanaStandardShim'

const CONFIGURATOR_URL = 'http://localhost:4200'
const WIDGET_APP_URL = 'http://localhost:3000'

// `WIDGET_IFRAME_ID` in libs/widget-lib/src/cowSwapWidget.constants.ts. Copied rather than imported:
// this project has no path mapping into the workspace libs, and one string does not earn one.
const WIDGET_IFRAME_ID = 'cowswap-widget-iframe'

// `sidebar.component.tsx` persists the whole form under this key, and `resolveConfiguratorFormValues`
// merges whatever it finds onto the defaults — so a handful of fields is a complete seed.
const CONFIGURATOR_FORM_VALUES_STORAGE_KEY = 'widget-cfg-form-values'

/**
 * `SafeLocalStorageKeys.DISCONNECTED_CONNECTOR_IDS` in @reown/appkit-common: the wallets AppKit has
 * been told to drop, per namespace, which is what stops it reconnecting them on the next load.
 *
 * Deliberately not `@appkit/connected_namespaces`, the obvious-looking key: AppKit puts the
 * namespace straight back there after a disconnect — within the same tick — even while recording
 * the connector here and setting wagmi's own `disconnected` flag. Nor the host's account button,
 * which also disappears when AppKit merely makes another namespace the active one, and so says
 * nothing about whether the wallet is still connected underneath.
 */
const APPKIT_DISCONNECTED_CONNECTORS_KEY = '@appkit/disconnected_connector_ids'

export interface WidgetDappModeApi {
  /**
   * The widget's iframe. Every assertion about what the user sees in the widget goes through this,
   * never through `page`, which is the host.
   */
  readonly widget: FrameLocator
  /**
   * AppKit's account button on the host page, which is the configurator's whole wallet UI. Its
   * `address` attribute carries the account of whichever namespace AppKit holds active, so it is
   * also what says which wallet the host believes it is lending. Absent while nothing is connected.
   */
  readonly hostAccount: Locator
  /**
   * The host's own AppKit wallet list — what a single-family wallet is offered through.
   *
   * The card, not `w3m-modal` around it: the modal host stays in the DOM when closed, full screen
   * at `opacity: 0`, which Playwright still calls visible. Asserting on it passes whether or not
   * anything opened. The card is rendered only while the list is up.
   */
  readonly hostWalletList: Locator
  /**
   * The widget's own trade-form button when it has no account to trade with. Dapp mode gives the
   * widget no way to get one, so its absence says the host's wallet arrived.
   */
  readonly widgetConnectWallet: Locator
  /** The widget's sell balance row, which `CurrencyInputPanel` renders only for a resolved account. */
  readonly widgetSellBalance: Locator
  /** Opens the configurator with the widget already in dapp mode, and waits for the iframe to boot. */
  open(): Promise<void>
  /**
   * Waits for the widget to arrive on Solana, where a connected Solana wallet puts it.
   *
   * `open()` only means the form is there, and the host's move to Solana reaches the widget a
   * moment later — a token picked in between is thrown away by the navigation that follows it.
   */
  settleOnSolana(): Promise<void>
  /**
   * Connects a wallet through the host's own button — the only connect a dapp-mode page has, since
   * the widget is given none. `namespace` answers the "Select Chain" step AppKit shows for a wallet
   * registered in more than one of them.
   */
  connectHostWallet(opts?: { walletName?: string; namespace?: 'eip155' | 'solana' }): Promise<void>
  /** Picks a sell token on `chainLabel` inside the widget, the way a user crosses chain families. */
  selectSellToken(chainLabel: string, symbol: string): Promise<void>
  /** The wallet ids AppKit has recorded a disconnect for in `namespace`. */
  disconnectedWallets(namespace: string): Promise<string[]>
  /** A balance row in the widget reading `amount`, on whichever side carries it. */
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
 * Drives the widget the way a dapp-mode integrator embeds it: the configurator is the host page and
 * owns the wallet, the widget runs in an iframe and borrows it over the transport.
 *
 * The two live on different origins (4200 and 3000), which is the point — it is the same boundary
 * a partner's page has, so a wallet the host holds genuinely has to cross it.
 */
export const test = mockWalletTest.extend<WidgetDappModeFixtures>({
  // `auto: true` so the seed is installed before anything navigates, whether or not the body
  // touches the handle — Playwright builds fixtures lazily otherwise.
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
      return widget.getByTestId(TEST_IDS.currencyBalanceText).filter({ hasText: amount })
    },
    selectedToken(symbol) {
      return widget.locator(selectedTokenSelector(symbol))
    },
    selectedSellToken(symbol) {
      return widget.locator(`#input-currency-input ${selectedTokenSelector(symbol)}`)
    },
    async open() {
      await page.goto(CONFIGURATOR_URL, { waitUntil: 'domcontentloaded' })
      // The sell field is the first thing a user could act on, so it is what "open" has to mean:
      // the iframe exists long before its bundle has booted inside it.
      await widget.locator('#input-currency-input').waitFor({ timeout: 60_000 })
    },
    async settleOnSolana() {
      await expect(widget.locator(`#input-currency-input ${selectedTokenSelector('WSOL')}`)).toBeVisible()
    },
    async connectHostWallet({ walletName = E2E_SOLANA_WALLET_INFO.name, namespace } = {}) {
      await page.getByTestId('connect-button').click()
      // AppKit renders its wallet list as `<w3m-list-wallet name="...">` inside a shadow root,
      // which Playwright pierces. Matching the `name` attribute rather than the rendered text
      // avoids also hitting the "installed" badge and the wallet image beside it.
      await page.locator(`w3m-list-wallet[name="${walletName}"]`).first().click()

      if (namespace) await page.getByTestId(`wui-list-chain-${namespace}`).click()

      await expect(page.getByTestId('account-button')).toBeVisible()
    },
    async selectSellToken(chainLabel, symbol) {
      await widget.locator('#input-currency-input .open-currency-select-button').click()
      await widget.locator('#token-search-input').waitFor()

      // The widget is narrow enough for the compact chain strip (icons plus "View all"), so the
      // labelled rows the main app's `TokenSelector.selectChain` clicks only exist behind it.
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
