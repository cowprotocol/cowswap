import {
  COW_CDN,
  SupportedLocale,
  LOCALE_DISPLAY_NAMES,
  SOLANA_TOKEN_LIST_URL,
  SUPPORTED_LOCALES,
  DEFAULT_DEADLINE_FROM_NOW,
} from '@cowprotocol/common-const'
import { SupportedChainId } from '@cowprotocol/cow-sdk'
import { CowWidgetEventListeners, CowWidgetEvents, ToastMessageType } from '@cowprotocol/events'
import { CowSwapWidgetPaletteParams, TokenInfo, TradeType, WidgetHookEvents } from '@cowprotocol/widget-lib'

import { Moon, Sun } from 'react-feather'

import { DEFAULT_ROOT_STYLE_JSON } from './components/controls/AppearanceStyleControls/AppearanceStyleControls.utils'
import { ConfiguratorFormValues, TokenListItem, WidgetMode } from './configurator.types'
import { isWorkspaceWidgetSdkSelectable } from './utils/env/env.constants'
import { NPM_WIDGET_REACT_LATEST_VERSION } from './utils/widget-sdk-versions/widget-sdk-versions.constants'

import type { SelectInputOption } from './components/ui/inputs/Select/base/BaseSelectInput.types'

// Preview:

/** Live preview `appCode` when Basics is blank; embed snippet treats this like unset and substitutes the snippet placeholder app code. */
export const CONFIGURATOR_WIDGET_PREVIEW_APP_CODE_FALLBACK = 'CoW Widget Configurator' as const

/** Strip the preview analytics suffix before exporting embed snippets. */
export function sanitizeConfiguratorAppCode(appCode: string): string {
  return appCode.replace(` (${CONFIGURATOR_WIDGET_PREVIEW_APP_CODE_FALLBACK})`, '').trim()
}

/** Scope preview appCode so configurator traffic can be excluded from analytics. */
export function scopeConfiguratorAppCode(appCode: string): string {
  const trimmed = appCode.trim()

  return trimmed
    ? `${trimmed} (${CONFIGURATOR_WIDGET_PREVIEW_APP_CODE_FALLBACK})`
    : CONFIGURATOR_WIDGET_PREVIEW_APP_CODE_FALLBACK
}

/**
 * Older widget apps (custom baseUrl) may not post READY, so we hide the preview loader after this timeout.
 * Note it matches widget-lib iframe loading timeout (30s).
 **/
export const WIDGET_PREVIEW_READY_FALLBACK_MS = 30_000

// UTM:

export const UTM_PARAMS = 'utm_content=cow-widget-configurator&utm_medium=web&utm_source=widget.cow.fi' as const

// Form options:

export const LOCALE_OPTIONS: SelectInputOption<SupportedLocale>[] = [
  { label: 'Browser default', value: '' },
  ...SUPPORTED_LOCALES.map((option) => ({ label: LOCALE_DISPLAY_NAMES[option] || option, value: option })),
]

export type ThemeOptionValue = 'light' | 'dark'

export const THEME_OPTIONS: SelectInputOption<ThemeOptionValue>[] = [
  { label: 'Light', value: 'light', icon: Sun },
  { label: 'Dark', value: 'dark', icon: Moon },
]

export const WIDGET_MODE_OPTIONS: SelectInputOption<WidgetMode>[] = [
  { label: 'Dapp mode', value: 'dapp' },
  { label: 'Standalone mode', value: 'standalone' },
]

export const TRADE_MODES = [TradeType.SWAP, TradeType.LIMIT, TradeType.ADVANCED, TradeType.YIELD]

export const TRADE_MODES_OPTIONS: SelectInputOption<TradeType>[] = TRADE_MODES.map((option) => ({
  label: option,
  value: option,
}))

export const TRADE_TYPE_OPTIONS: SelectInputOption<TradeType>[] = Object.values(TradeType).map((option) => ({
  label: option,
  value: option,
}))

export const WIDGET_HOOKS_OPTIONS: SelectInputOption<WidgetHookEvents>[] = Object.values(WidgetHookEvents).map(
  (option) => ({ label: option, value: option }),
)

// Persistence:

export const CONFIGURATOR_FORM_VALUES_STORAGE_KEY = 'widget-cfg-form-values'
export const CONFIGURATOR_CUSTOM_COLORS_BY_THEME_STORAGE_KEY = 'widget-cfg-custom-colors'
export const CONFIGURATOR_THEME_STORAGE_KEY = 'widget-cfg-theme'
export const CONFIGURATOR_SIDEBAR_OPEN_STORAGE_KEY = 'widget-cfg-sidebar-open'
export const CONFIGURATOR_SIDEBAR_WIDTH_STORAGE_KEY = 'widget-cfg-sidebar-width'

// Defaults:

export const DEFAULT_STATE = {
  sellToken: 'USDC',
  buyToken: 'COW',
  sellAmount: 100000,
  buyAmount: 0,
} as const

export const DEFAULT_TOKEN_LISTS: TokenListItem[] = [
  { url: `${COW_CDN}/tokens/CowSwap.json`, enabled: true, enabledForSell: false, enabledForBuy: false },
  { url: `${COW_CDN}/token-lists/CoinGecko.1.json`, enabled: true, enabledForSell: false, enabledForBuy: false },
  { url: 'https://www.gemini.com/uniswap/manifest.json', enabled: false, enabledForSell: false, enabledForBuy: false },
  { url: 'https://messari.io/tokenlist/messari-verified', enabled: false, enabledForSell: false, enabledForBuy: false },
  {
    url: 'https://static.optimism.io/optimism.tokenlist.json',
    enabled: false,
    enabledForSell: false,
    enabledForBuy: false,
  },
  { url: 'https://app.tryroll.com/tokens.json', enabled: false, enabledForSell: false, enabledForBuy: false },
  // The widget reads `tokenLists` as "show only these", so leaving Solana's out means Solana has no
  // list at all. On an EVM chain the widget imports it as a widget-specific list and shows the entry
  // in its list settings, but `parseTokenInfo` drops every token whose chainId is not the active
  // one, so no Solana token reaches an EVM token selector.
  { url: SOLANA_TOKEN_LIST_URL, enabled: true, enabledForSell: false, enabledForBuy: false },
]

export const DEFAULT_CUSTOM_TOKENS: TokenInfo[] = [
  {
    chainId: 1,
    address: '0x69D29F1b0cC37d8d3B61583c99Ad0ab926142069',
    name: 'ƎԀƎԀ',
    decimals: 9,
    symbol: 'ƎԀƎԀ',
    logoURI: 'https://assets.coingecko.com/coins/images/31948/large/photo_2023-09-25_14-05-49.jpg?1696530754',
  },
  {
    chainId: 1,
    address: '0x9F9643209dCCe8D7399D7BF932354768069Ebc64',
    name: 'Invest Club Global',
    decimals: 18,
    symbol: 'ICG',
    logoURI: 'https://assets.coingecko.com/coins/images/34316/large/thatone_200%281%29.png?1704621005',
  },
]

// Mirrors swap/yield default transaction deadline in the embedded widget.
export const DEFAULT_SWAP_DEADLINE_MINUTES = DEFAULT_DEADLINE_FROM_NOW / 60

// Mirrors the default limit order deadline: 7 days.
export const DEFAULT_LIMIT_DEADLINE_MINUTES = 7 * 24 * 60

// Mirrors the default advanced/TWAP order deadline: 1 hour.
export const DEFAULT_ADVANCED_DEADLINE_MINUTES = 60

export const DEFAULT_CONFIGURATOR_FORM_VALUES: ConfiguratorFormValues = {
  // Basics:

  appCode: '',
  widgetMode: 'dapp',
  locale: '',

  // Trade Setup:

  enabledTradeTypes: TRADE_MODES,
  currentTradeType: TRADE_MODES[0],
  chainId: SupportedChainId.MAINNET,
  disableCrossChainSwap: false,
  enableSolana: false,

  // Tokens:

  sellToken: DEFAULT_STATE.sellToken,
  sellTokenAmount: DEFAULT_STATE.sellAmount,
  buyToken: DEFAULT_STATE.buyToken,
  buyTokenAmount: DEFAULT_STATE.buyAmount,
  tokenListUrls: DEFAULT_TOKEN_LISTS,
  customTokens: [],
  prioritizedTokensText: {},

  // Theme Colors:

  theme: 'light',

  // Layout:

  disableScrollbars: false,
  showIframeOutline: false,
  rootStyleJson: DEFAULT_ROOT_STYLE_JSON,
  bodyWrapperStyleJson: '{}',
  cardStyleJson: '{}',

  // Behavior:

  disableProgressBar: false,
  disablePostTradeTips: false,
  disableFeatureTips: false,
  disablePricePercentageShortcuts: false,
  disableTokenImport: false,
  disableSwitchingTokens: false,
  hideRecentTokens: false,
  hideFavoriteTokens: false,
  hideBridgeInfo: false,
  hideWaitAndSave: false,
  hideWrapBanner: false,
  hideOrdersTable: false,
  disableWindowOpen: false,
  disableTradeWhenPriceImpactIsUnknown: false,
  disableTradeWhenPriceImpactIsHigherThan: undefined,

  // Deadlines:

  swapDeadline: undefined,
  limitDeadline: undefined,
  advancedDeadline: undefined,

  // Integrations:

  partnerFeeBps: 0,

  // Customization:

  customImages: {},
  customSounds: {},

  // Advanced:

  // `local` (workspace build) is only selectable where `isWorkspaceWidgetSdkSelectable` allows it. Elsewhere, default to the latest npm release.
  sdkVersion: isWorkspaceWidgetSdkSelectable ? 'local' : NPM_WIDGET_REACT_LATEST_VERSION,
  baseUrl: null,
  rpcUrlsText: {},
  enabledWidgetHooks: [],
  rawParamsJson: '{}',
}

// Palettes:

// TODO: Move default palette to a new lib that only exposes the palette colors.
// This way it can be consumed by both the configurator and the widget.
export const DEFAULT_LIGHT_PALETTE: CowSwapWidgetPaletteParams = {
  primary: '#052b65',
  background: '#FFFFFF',
  paper: '#FFFFFF',
  text: '#052B65',
  danger: '#D41300',
  warning: '#F8D06B',
  alert: '#DB971E',
  info: '#0d5ed9',
  success: '#007B28',
}

export const DEFAULT_DARK_PALETTE: CowSwapWidgetPaletteParams = {
  primary: '#0d5ed9',
  background: '#303030',
  paper: '#0c264b',
  text: '#CAE9FF',
  danger: '#f44336',
  warning: '#F8D06B',
  alert: '#DB971E',
  info: '#428dff',
  success: '#00D897',
}

// TODO: Make it possible to define per-theme props in the style properties.
// TODO: This is not used.
// Keep in sync with the widget theme defaults from libs/ui/src/colors.ts
export const DEFAULT_WIDGET_SHADOW = {
  light: '0 12px 12px rgba(5, 43, 101, 0.06)',
  dark: '0 24px 32px rgba(0, 0, 0, 0.06)',
} as const

// Widget events:

export const COW_LISTENERS: CowWidgetEventListeners = [
  {
    event: CowWidgetEvents.ON_TOAST_MESSAGE,
    handler: (event) => {
      // You cn implement a more complex way to handle toast messages
      switch (event.messageType) {
        case ToastMessageType.SWAP_ETH_FLOW_SENT_TX:
          console.info('[configurator:ON_TOAST_MESSAGE:complex] 🍞 New eth flow order. Tx:', event.data.tx)
          break
        case ToastMessageType.ORDER_CREATED:
          console.info('[configurator:ON_TOAST_MESSAGE:complex] 🍞 Posted order', event.data.orderUid)
          break
        // ... and so on
        default:
          console.info('[configurator:ON_TOAST_MESSAGE:complex] 🍞 Default', event.message, event.data)
      }
    },
  },

  {
    event: CowWidgetEvents.ON_POSTED_ORDER,
    handler: (event) => console.log('[configurator:ON_POSTED_ORDER] 💌 Posted order:', event.orderUid),
  },

  {
    event: CowWidgetEvents.ON_CANCELLED_ORDER,
    handler: (event) =>
      console.log(
        `[configurator:ON_CANCELLED_ORDER] ❌ Cancelled order ${event.order.uid}. Transaction hash: ${event.transactionHash}`,
      ),
  },

  {
    event: CowWidgetEvents.ON_FULFILLED_ORDER,
    handler: (event) => console.log(`[configurator:ON_FULFILLED_ORDER] ✅ Executed order ${event.order.uid}`),
  },

  {
    event: CowWidgetEvents.ON_CHANGE_TRADE_PARAMS,
    handler: (event) => console.log(`[configurator:ON_TRADE_PARAMS] ✅ Trade params:`, event),
  },

  {
    event: CowWidgetEvents.ON_BRIDGING_SUCCESS,
    handler: (event) => console.log(`[configurator:ON_BRIDGING_SUCCESS] ✅ Bridging params:`, event),
  },
]
