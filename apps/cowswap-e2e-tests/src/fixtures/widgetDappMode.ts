import { expect, type FrameLocator, type Locator, type Page } from '@playwright/test'

import { test as mockWalletTest } from './mockWallet'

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
  /** Opens the configurator with the widget already in dapp mode, and waits for the iframe to boot. */
  open(): Promise<void>
  /** Picks a sell token on `chainLabel` inside the widget, the way a user crosses chain families. */
  selectSellToken(chainLabel: string, symbol: string): Promise<void>
  /** The wallet ids AppKit has recorded a disconnect for in `namespace`. */
  disconnectedWallets(namespace: string): Promise<string[]>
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
    async open() {
      await page.goto(CONFIGURATOR_URL, { waitUntil: 'domcontentloaded' })
      // The sell field is the first thing a user could act on, so it is what "open" has to mean:
      // the iframe exists long before its bundle has booted inside it.
      await widget.locator('#input-currency-input').waitFor({ timeout: 60_000 })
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

export { expect }
