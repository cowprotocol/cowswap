import { ReactNode, useCallback, useEffect } from 'react'

import { useConnection } from 'wagmi'

import { useLocalStorageState, useThrottledCallback } from '@cowprotocol/common-hooks'
import { isSolanaChain, SupportedChainId } from '@cowprotocol/cow-sdk'

import { PaletteMode } from '@mui/material'
import Box from '@mui/material/Box'
import Drawer from '@mui/material/Drawer'
import Stack from '@mui/material/Stack'

import { SidebarFooter } from './footer/sidebar-footer.component'
import { SidebarHeader } from './header/sidebar-header.component'
import { drawerContentColumnSx, drawerPaperRowSx, getDrawerPatternFillerSx, getDrawerSx } from './sidebar.styles'

import {
  CONFIGURATOR_CUSTOM_COLORS_BY_THEME_STORAGE_KEY,
  CONFIGURATOR_FORM_VALUES_STORAGE_KEY,
  DEFAULT_CONFIGURATOR_FORM_VALUES,
} from '../../configurator.constants'
import { ColorPalette, ConfiguratorFormValues, ConfiguratorState } from '../../configurator.types'
import {
  buildConfiguratorState,
  getDefaultCustomColorsByTheme,
  getDefaultTokenPair,
  isSolanaSelectable,
  resolveConfiguratorCustomColorsByTheme,
  resolveConfiguratorFormValues,
} from '../../configurator.utils'
import { useColorPaletteManager } from '../../hooks/useColorPaletteManager'
import { useExpandedSectionHash } from '../../hooks/useExpandedSectionHash'
import { useHostSolanaWallet } from '../../hooks/useHostSolanaWallet'
import { useSyncWidgetNetwork, type WidgetTradeSelection } from '../../hooks/useSyncWidgetNetwork'
import { UseToastsManagerReturn } from '../../hooks/useToastsManager'
import { useColorMode } from '../../theme/context/hooks/useColorMode'
import { CONFIGURATOR_DEFAULT_WIDGET_BASE_URL } from '../../utils/base-url/baseUrl'
import { AdvancedSectionForm } from '../forms/advanced/AdvancedSectionForm'
import { BasicsSectionForm } from '../forms/basics/BasicsSectionForm'
import { BehaviorSectionForm } from '../forms/behavior/BehaviorSectionForm'
import { CustomizationSectionForm } from '../forms/customization/CustomizationSectionForm'
import { DeadlinesSectionForm } from '../forms/deadlines/DeadlinesSectionForm'
import { type ConfiguratorFormChangeHandler, type ConfiguratorFormInputEvent } from '../forms/forms.types'
import { IntegrationsSectionForm } from '../forms/integrations/IntegrationsSectionForm'
import { LayoutSectionForm } from '../forms/layout/LayoutSectionForm'
import { ThemeColorsSectionForm } from '../forms/theme-colors/ThemeColorsSectionForm'
import { TokensSectionForm } from '../forms/tokens/TokensSectionForm'
import { TradeSetupSectionForm } from '../forms/trade-setup/TradeSetupSectionForm'
import { AccordionFormSection } from '../ui/Accordion/AccordionFormSection'

import type { WidgetTradeState } from '../../hooks/useConnectHostWalletForWidgetChain'
import type { Theme } from '@mui/material/styles'

const JSON_FIELD_NAMES = new Set<keyof ConfiguratorFormValues>([
  'rootStyleJson',
  'bodyWrapperStyleJson',
  'cardStyleJson',
  'rawParamsJson',
])

export interface SidebarProps {
  isOpen: boolean
  isResizing: boolean
  isSnippetOpen: boolean
  onSidebarToggle: () => void
  onSnippetToggle: () => void
  onStateChange: (state: ConfiguratorState) => void
  toastManager: UseToastsManagerReturn
  isWidgetReady: boolean
  isWidgetSyncPending: boolean
  onForceWidgetReload: () => void
  /** The chain the widget itself moved to, which the network control has to follow in dapp mode. */
  widgetTradeState?: WidgetTradeState
}

const CONFIGURATOR_FORM_PERSIST_DELAY_MS = 500
const CONFIGURATOR_STATE_PROPAGATION_THROTTLE_MS = 250

// eslint-disable-next-line max-lines-per-function
export function Sidebar({
  isOpen,
  isResizing,
  isSnippetOpen,
  onSidebarToggle,
  onSnippetToggle,
  onStateChange,
  toastManager,
  isWidgetReady,
  isWidgetSyncPending,
  onForceWidgetReload,
  widgetTradeState,
}: SidebarProps): ReactNode {
  const { mode } = useColorMode()
  const { expandedSection, handleToggleExpanded } = useExpandedSectionHash('Basics')

  const [configuratorFormValues, setConfiguratorFormValues] = useLocalStorageState<ConfiguratorFormValues>(
    CONFIGURATOR_FORM_VALUES_STORAGE_KEY,
    resolveConfiguratorFormValues,
    CONFIGURATOR_FORM_PERSIST_DELAY_MS,
  )

  const [customColorsByTheme, setCustomColorsByTheme] = useLocalStorageState<Record<PaletteMode, ColorPalette>>(
    CONFIGURATOR_CUSTOM_COLORS_BY_THEME_STORAGE_KEY,
    resolveConfiguratorCustomColorsByTheme,
    CONFIGURATOR_FORM_PERSIST_DELAY_MS,
  )

  const handleConfiguratorFormChange = useCallback(
    (nameOrEvent: keyof ConfiguratorFormValues | ConfiguratorFormInputEvent, valueOrUndefined?: unknown) => {
      let name: keyof ConfiguratorFormValues | undefined
      let value: unknown

      if (typeof nameOrEvent !== 'string') {
        name = nameOrEvent.target.name as keyof ConfiguratorFormValues
        value = nameOrEvent.target.value
      } else {
        name = nameOrEvent
        value = valueOrUndefined
      }

      if (!name) {
        console.warn('[COW][CONFIGURATOR] Missing field name in change event:', nameOrEvent, valueOrUndefined)
        return
      }

      setConfiguratorFormValues((prevState) => {
        const shouldKeepNull = name === 'baseUrl' || JSON_FIELD_NAMES.has(name)
        const nextValue = value === null && !shouldKeepNull ? '' : value

        if (name === 'chainId' && nextValue !== prevState.chainId) {
          const chainId = nextValue as SupportedChainId

          return { ...prevState, chainId, ...getDefaultTokenPair(chainId), targetChainId: undefined }
        }

        return {
          ...prevState,
          [name]: nextValue,
          // The buy field has no chain of its own, so whatever is typed there is a token on `chainId`.
          ...(name === 'buyToken' ? { targetChainId: undefined } : {}),
        }
      })
    },
    [setConfiguratorFormValues],
  ) as ConfiguratorFormChangeHandler

  const resetFormValues = useCallback(() => {
    setConfiguratorFormValues({ ...DEFAULT_CONFIGURATOR_FORM_VALUES })
    setCustomColorsByTheme(getDefaultCustomColorsByTheme())
  }, [setConfiguratorFormValues, setCustomColorsByTheme])

  const paletteManager = useColorPaletteManager(
    configuratorFormValues.theme,
    customColorsByTheme,
    setCustomColorsByTheme,
  )
  const { colorPalette, defaultPalette } = paletteManager

  const { chainId: walletChainId, isConnected } = useConnection()
  const { address: solanaAddress } = useHostSolanaWallet()

  // The EVM wallet's chain must not override a Solana selection: Solana reaches the widget through
  // its own namespace, and wagmi has no chain to report for it.
  const isWalletChainEffective =
    configuratorFormValues.widgetMode === 'dapp' &&
    isConnected &&
    !!walletChainId &&
    !isSolanaChain(configuratorFormValues.chainId)
  const effectiveChainId = isWalletChainEffective ? walletChainId : configuratorFormValues.chainId

  // Building the resolved state (including parsing JSON fields) is only done when we
  // actually propagate it, and throttled so rapid edits don't recompute on every keystroke.
  const propagateConfiguratorState = useThrottledCallback(() => {
    onStateChange(
      buildConfiguratorState({
        formValues: configuratorFormValues,
        effectiveChainId,
        colorPalette,
        defaultPalette,
        disableToastMessages: toastManager.disableToastMessages,
      }),
    )
  }, CONFIGURATOR_STATE_PROPAGATION_THROTTLE_MS)

  useEffect(() => {
    propagateConfiguratorState()
  }, [
    propagateConfiguratorState,
    configuratorFormValues,
    effectiveChainId,
    colorPalette,
    defaultPalette,
    toastManager.disableToastMessages,
  ])

  // Sync widget network with the selected network in the configurator:

  const setNetworkControlState = useCallback(
    (chainId: SupportedChainId, selection?: WidgetTradeSelection): void => {
      // The widget already navigated to this, so the host mirrors it instead of going through the
      // chain-change branch below, which re-seeds the pair from the chain's defaults.
      if (selection) {
        setConfiguratorFormValues((prevState) => ({
          ...prevState,
          chainId,
          // Exactly what the widget reported, blanks included. Filling a side it left empty is what
          // the chain-change branch below does, and the host has no business inventing one here:
          // the previous value belongs to the chain being left, and a default can collide with the
          // token the user just picked — put COW opposite COW and the widget resets the whole pair.
          sellToken: selection.sellToken ?? '',
          buyToken: selection.buyToken ?? '',
          // Without it the buy token is read on the sell chain, and a bridge destination is lost.
          targetChainId: selection.buyTokenChainId !== chainId ? selection.buyTokenChainId : undefined,
          // The tab the user is on inside the iframe. Without it the next params update sends the
          // form's own tab back over, and a limit order being edited lands back on Swap.
          currentTradeType: selection.tradeType ?? prevState.currentTradeType,
        }))

        return
      }

      handleConfiguratorFormChange('chainId', chainId)
    },
    [handleConfiguratorFormChange, setConfiguratorFormValues],
  )

  useSyncWidgetNetwork(
    configuratorFormValues.chainId,
    setNetworkControlState,
    configuratorFormValues.widgetMode,
    isSolanaSelectable(configuratorFormValues),
    solanaAddress,
    widgetTradeState,
  )

  return (
    <Drawer sx={(theme: Theme) => getDrawerSx(theme, isResizing)} variant="persistent" anchor="left" open={isOpen}>
      <Box sx={drawerPaperRowSx}>
        <Box sx={drawerContentColumnSx}>
          <SidebarHeader
            themeMode={mode}
            widgetMode={configuratorFormValues.widgetMode}
            baseUrl={configuratorFormValues.baseUrl || CONFIGURATOR_DEFAULT_WIDGET_BASE_URL}
            sdkVersion={configuratorFormValues.sdkVersion}
            isSolanaSelectable={isSolanaSelectable(configuratorFormValues)}
          />

          <Stack spacing={0} sx={{ display: 'flex', flexDirection: 'column' }}>
            <AccordionFormSection
              title="Basics"
              expandedSection={expandedSection}
              onToggleExpanded={handleToggleExpanded}
              values={configuratorFormValues}
              onChange={handleConfiguratorFormChange}
              formComponent={BasicsSectionForm}
            />

            <AccordionFormSection
              title="Trade Setup"
              expandedSection={expandedSection}
              onToggleExpanded={handleToggleExpanded}
              values={configuratorFormValues}
              onChange={handleConfiguratorFormChange}
              formComponent={TradeSetupSectionForm}
            />

            <AccordionFormSection
              title="Tokens"
              expandedSection={expandedSection}
              onToggleExpanded={handleToggleExpanded}
              values={configuratorFormValues}
              onChange={handleConfiguratorFormChange}
              formComponent={TokensSectionForm}
            />

            <AccordionFormSection
              title="Theme Colors"
              expandedSection={expandedSection}
              onToggleExpanded={handleToggleExpanded}
              values={configuratorFormValues}
              onChange={handleConfiguratorFormChange}
              formComponent={ThemeColorsSectionForm}
              formProps={{ paletteManager }}
            />

            <AccordionFormSection
              title="Layout"
              expandedSection={expandedSection}
              onToggleExpanded={handleToggleExpanded}
              values={configuratorFormValues}
              onChange={handleConfiguratorFormChange}
              formComponent={LayoutSectionForm}
              formProps={{
                paperBackgroundColor: colorPalette.paper || defaultPalette.paper,
              }}
            />

            <AccordionFormSection
              title="Behavior"
              expandedSection={expandedSection}
              onToggleExpanded={handleToggleExpanded}
              values={configuratorFormValues}
              onChange={handleConfiguratorFormChange}
              formComponent={BehaviorSectionForm}
              formProps={{ toastManager }}
            />

            <AccordionFormSection
              title="Deadlines"
              expandedSection={expandedSection}
              onToggleExpanded={handleToggleExpanded}
              values={configuratorFormValues}
              onChange={handleConfiguratorFormChange}
              formComponent={DeadlinesSectionForm}
            />

            <AccordionFormSection
              title="Integrations"
              expandedSection={expandedSection}
              onToggleExpanded={handleToggleExpanded}
              values={configuratorFormValues}
              onChange={handleConfiguratorFormChange}
              formComponent={IntegrationsSectionForm}
            />

            <AccordionFormSection
              title="Customization"
              expandedSection={expandedSection}
              onToggleExpanded={handleToggleExpanded}
              values={configuratorFormValues}
              onChange={handleConfiguratorFormChange}
              formComponent={CustomizationSectionForm}
            />

            <AccordionFormSection
              title="Advanced"
              expandedSection={expandedSection}
              onToggleExpanded={handleToggleExpanded}
              values={configuratorFormValues}
              onChange={handleConfiguratorFormChange}
              formComponent={AdvancedSectionForm}
            />
          </Stack>

          <SidebarFooter
            isSidebarOpen={isOpen}
            onSidebarToggle={onSidebarToggle}
            isSnippetOpen={isSnippetOpen}
            onSnippetToggle={onSnippetToggle}
            isWidgetReady={isWidgetReady}
            isWidgetSyncPending={isWidgetSyncPending}
            onForceWidgetReload={onForceWidgetReload}
            onResetOptions={resetFormValues}
          />
        </Box>

        <Box sx={(theme: Theme) => getDrawerPatternFillerSx(theme)} aria-hidden />
      </Box>
    </Drawer>
  )
}
