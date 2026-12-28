import {
  COW_TOKEN_TO_CHAIN,
  DEFAULT_PARTNER_FEE_RECIPIENT_PER_NETWORK,
  USDC,
  WRAPPED_NATIVE_CURRENCIES,
} from '@cowprotocol/common-const'
import { isRecord } from '@cowprotocol/common-utils'
import { isSolanaChain, SupportedChainId } from '@cowprotocol/cow-sdk'
import { isSolanaEnabledForWidget, TradeType } from '@cowprotocol/widget-lib'
import type { CowSwapWidgetParams } from '@cowprotocol/widget-lib'

import { PaletteMode } from '@mui/material'

import {
  DEFAULT_CONFIGURATOR_FORM_VALUES,
  DEFAULT_DARK_PALETTE,
  DEFAULT_LIGHT_PALETTE,
  DEFAULT_TOKEN_LISTS,
} from './configurator.constants'
import { ColorPalette, ConfiguratorFormValues, ConfiguratorState, TokenListItem } from './configurator.types'
import { parseJsonOrFallback } from './utils/json-field-parsing/jsonFieldParsing'
import {
  normalizeWidgetSdkVersion,
  widgetSdkVersionSupportsSolanaProvider,
} from './utils/widget-sdk-versions/widget-sdk-versions.utils'

import type * as CSS from 'csstype'

export interface BuildConfiguratorStateParams {
  formValues: ConfiguratorFormValues
  effectiveChainId: SupportedChainId
  colorPalette: ColorPalette
  defaultPalette: ColorPalette
  disableToastMessages: boolean
}

/** TWAP renders disabled there (`isTwapSupportedChain`), and yield has no Solana LP tokens. */
const TRADE_TYPES_UNAVAILABLE_ON_SOLANA: readonly TradeType[] = [TradeType.ADVANCED, TradeType.YIELD]

/**
 * Derives the resolved {@link ConfiguratorState} from the persisted form values.
 * JSON style fields are parsed here on demand instead of being kept as derived state.
 */
export function buildConfiguratorState({
  formValues,
  effectiveChainId,
  colorPalette,
  defaultPalette,
  disableToastMessages,
}: BuildConfiguratorStateParams): ConfiguratorState {
  if (effectiveChainId === undefined) {
    throw new Error('buildConfiguratorState requires effectiveChainId')
  }

  const { locale, chainId: _, rootStyleJson, bodyWrapperStyleJson, cardStyleJson, rawParamsJson, ...rest } = formValues

  return {
    ...rest,
    // The sidebar greys these out on Solana, but a persisted selection and a dapp-mode chain change
    // both reach the widget without passing through it, and it renders an unavailable tab disabled.
    currentTradeType: isTradeTypeAvailableOnChain(rest.currentTradeType, effectiveChainId)
      ? rest.currentTradeType
      : TradeType.SWAP,
    enabledTradeTypes: rest.enabledTradeTypes.filter((tradeType) =>
      isTradeTypeAvailableOnChain(tradeType, effectiveChainId),
    ),
    locale: locale || undefined,
    chainId: effectiveChainId,
    customColors: colorPalette,
    defaultColors: defaultPalette,
    rootStyle: parseJsonOrFallback<CSS.Properties>(rootStyleJson, {}),
    bodyWrapperStyle: parseJsonOrFallback<CSS.Properties>(bodyWrapperStyleJson, {}),
    cardStyle: parseJsonOrFallback<CSS.Properties>(cardStyleJson, {}),
    disableToastMessages,
    partnerFeeRecipient: getDefaultPartnerFeeRecipient(rest.enableSolana, effectiveChainId),
    rawParams: parseJsonOrFallback<Partial<CowSwapWidgetParams>>(rawParamsJson, {}),
  }
}

export function getCrossChainBlockedReason({ chainId }: ConfiguratorFormValues): string | undefined {
  // Solana is a bridge destination only (`useSupportedTargetChains` treats it as bridge-only), so a
  // trade that sells on Solana has no cross-chain route to offer.
  if (!isSolanaChain(chainId)) return undefined

  return 'Solana can only be a bridge destination, so a trade selling on Solana has no cross-chain route.'
}

export function getDefaultCustomColorsByTheme(): Record<PaletteMode, ColorPalette> {
  return {
    light: { ...DEFAULT_LIGHT_PALETTE },
    dark: { ...DEFAULT_DARK_PALETTE },
  }
}

/**
 * The default buy token is COW, which Solana and Robinhood have no address for — the widget would
 * get a token it cannot resolve. Those fall back to wrapped native / USDC, by address, since a
 * symbol is ambiguous on Solana.
 */
export function getDefaultTokenPair(chainId: SupportedChainId): Pick<ConfiguratorFormValues, 'sellToken' | 'buyToken'> {
  if (COW_TOKEN_TO_CHAIN[chainId]) {
    return {
      sellToken: DEFAULT_CONFIGURATOR_FORM_VALUES.sellToken,
      buyToken: DEFAULT_CONFIGURATOR_FORM_VALUES.buyToken,
    }
  }

  return {
    sellToken: WRAPPED_NATIVE_CURRENCIES[chainId]?.address ?? '',
    buyToken: USDC[chainId]?.address ?? '',
  }
}

export function getSolanaDappModeNotice(
  { enableSolana, widgetMode, sdkVersion }: ConfiguratorFormValues,
  hasSolanaProvider: boolean,
): string | undefined {
  if (!enableSolana || widgetMode === 'standalone') return undefined

  // Answered before the connected wallet below, not after: an older build has no
  // `updateSolanaProvider` to hand the wallet to, so the preview drops it — and a host that has
  // one connected is exactly the case where saying nothing looks like the handoff worked.
  if (!widgetSdkVersionSupportsSolanaProvider(sdkVersion)) {
    return 'This SDK version cannot take the host wallet, so the preview runs without one. Switch the SDK version to "Latest" under Advanced to try the handoff.'
  }

  if (hasSolanaProvider) return undefined

  return 'In dapp mode the host app owns the wallet. Connect a Solana wallet with the button at the top to lend it to the widget.'
}

export function isSolanaSelectable({ enableSolana, widgetMode }: ConfiguratorFormValues): boolean {
  return isSolanaEnabledForWidget({ enableSolana, standaloneMode: widgetMode === 'standalone' })
}

export function isTradeTypeAvailableOnChain(tradeType: TradeType, chainId: SupportedChainId): boolean {
  return !isSolanaChain(chainId) || !TRADE_TYPES_UNAVAILABLE_ON_SOLANA.includes(tradeType)
}

export function resolveConfiguratorCustomColorsByTheme(persistedValue: unknown): Record<PaletteMode, ColorPalette> {
  const defaults = getDefaultCustomColorsByTheme()
  const parsed = parseCustomColorsByTheme(persistedValue)

  if (!parsed) {
    return defaults
  }

  return {
    light: { ...defaults.light, ...parsed.light },
    dark: { ...defaults.dark, ...parsed.dark },
  }
}

export function resolveConfiguratorFormValues(persistedValue: unknown): ConfiguratorFormValues {
  if (!isRecord(persistedValue)) {
    return DEFAULT_CONFIGURATOR_FORM_VALUES
  }

  const merged = { ...DEFAULT_CONFIGURATOR_FORM_VALUES, ...persistedValue }

  return {
    ...merged,
    sdkVersion: normalizeWidgetSdkVersion(merged.sdkVersion),
    tokenListUrls: withMissingDefaultTokenLists(merged.tokenListUrls),
  }
}

// The widget can switch between EVM and Solana inside the iframe, so each chain needs its own recipient.
function getDefaultPartnerFeeRecipient(
  enableSolana: boolean,
  chainId: SupportedChainId,
): ConfiguratorState['partnerFeeRecipient'] {
  return enableSolana ? DEFAULT_PARTNER_FEE_RECIPIENT_PER_NETWORK : DEFAULT_PARTNER_FEE_RECIPIENT_PER_NETWORK[chainId]
}

function parseColorPalette(value: unknown): ColorPalette | null {
  if (!isRecord(value)) return null

  const keys = Object.keys(DEFAULT_LIGHT_PALETTE) as (keyof ColorPalette)[]
  const palette = {} as ColorPalette

  for (const key of keys) {
    const color = value[key]
    if (typeof color !== 'string') return null
    palette[key] = color
  }

  return palette
}

function parseCustomColorsByTheme(value: unknown): Record<PaletteMode, ColorPalette> | null {
  if (!isRecord(value)) return null

  const light = parseColorPalette(value.light)
  const dark = parseColorPalette(value.dark)

  if (!light || !dark) return null

  return { light, dark }
}

/**
 * A persisted `tokenListUrls` replaces the defaults wholesale, so a later addition would never reach
 * an existing user. Appended, not merged by position: the persisted entries carry enabled flags.
 */
function withMissingDefaultTokenLists(tokenListUrls: TokenListItem[]): TokenListItem[] {
  if (!Array.isArray(tokenListUrls)) return DEFAULT_TOKEN_LISTS

  const knownUrls = new Set(
    tokenListUrls.map((list) => (isRecord(list) && typeof list.url === 'string' ? list.url.toLowerCase() : '')),
  )
  const missing = DEFAULT_TOKEN_LISTS.filter((list) => !knownUrls.has(list.url.toLowerCase()))

  if (!missing.length) return tokenListUrls

  // The widget reads an empty selection as "fall back to your own default lists", so appending an
  // enabled list to a configuration with every list switched off would narrow it to that one list
  // and strip the EVM defaults.
  const selectsNothing = !tokenListUrls.some(
    (list) => isRecord(list) && Boolean(list.enabled || list.enabledForSell || list.enabledForBuy),
  )

  return [...tokenListUrls, ...missing.map((list) => ({ ...list, enabled: selectsNothing ? false : list.enabled }))]
}
