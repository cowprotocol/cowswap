import { expect, type FrameLocator, type Page } from '@playwright/test'

import { test as mockWalletTest } from './mockWallet'

const CONFIGURATOR_URL = 'http://localhost:4200'
const WIDGET_APP_URL = 'http://localhost:3000'

// `WIDGET_IFRAME_ID` in libs/widget-lib/src/cowSwapWidget.constants.ts. Copied rather than imported:
// this project has no path mapping into the workspace libs, and one string does not earn one.
const WIDGET_IFRAME_ID = 'cowswap-widget-iframe'

// `sidebar.component.tsx` persists the whole form under this key, and `resolveConfiguratorFormValues`
// merges whatever it finds onto the defaults — so a handful of fields is a complete seed.
const CONFIGURATOR_FORM_VALUES_STORAGE_KEY = 'widget-cfg-form-values'

export interface WidgetDappModeApi {
  /**
   * The widget's iframe. Every assertion about what the user sees in the widget goes through this,
   * never through `page`, which is the host.
   */
  readonly widget: FrameLocator
  /** Opens the configurator with the widget already in dapp mode, and waits for the iframe to boot. */
  open(): Promise<void>
  /** Picks a sell token on `chainLabel` inside the widget, the way a user crosses chain families. */
  selectSellToken(chainLabel: string, symbol: string): Promise<void>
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
  }
}

export { expect }
