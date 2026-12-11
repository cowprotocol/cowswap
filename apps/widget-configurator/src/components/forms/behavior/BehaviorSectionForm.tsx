import type { ReactNode } from 'react'

import { TradeType } from '@cowprotocol/widget-lib'

import { NumberInput } from '../../ui/inputs/NumberInput/NumberInput.component'
import { SwitchInput } from '../../ui/inputs/SwitchInput/SwitchInput'

import type { UseToastsManagerReturn } from '../../../hooks/useToastsManager'
import type { SidebarSectionFormProps } from '../forms.types'

export interface BehaviorSectionFormProps extends SidebarSectionFormProps {
  toastManager: UseToastsManagerReturn
}

export function BehaviorSectionForm({ values, onChange, toastManager }: BehaviorSectionFormProps): ReactNode {
  const isLimitEnabled = values.enabledTradeTypes.includes(TradeType.LIMIT)

  return (
    <>
      <SwitchInput
        checked={toastManager.disableToastMessages}
        label="Use app toasts"
        helperText="When off, the widget keeps toast messages inside the iframe."
        onChange={toastManager.setToastMessagesInDappMode}
      />
      <SwitchInput
        checked={!values.disableProgressBar}
        label="Show progress bar"
        onChange={(enabled) => onChange('disableProgressBar', !enabled)}
      />
      <TipsSettings values={values} onChange={onChange} />
      <SwitchInput
        checked={isLimitEnabled && !values.disablePricePercentageShortcuts}
        disabled={!isLimitEnabled}
        label="Show take-profit shortcuts"
        helperText="Post-swap banner with percentage shortcuts that open a limit order. Requires Limit trade type."
        onChange={(enabled) => onChange('disablePricePercentageShortcuts', !enabled)}
      />
      <SwitchInput
        checked={!values.disableSwitchingTokens}
        label="Allow switching tokens places by clicking to the arrow between them"
        onChange={(enabled) => onChange('disableSwitchingTokens', !enabled)}
      />
      <SwitchInput
        checked={!values.disableTokenImport}
        label="Allow custom token imports"
        onChange={(enabled) => onChange('disableTokenImport', !enabled)}
      />
      <SwitchInput
        checked={!values.hideRecentTokens}
        label="Show recent tokens"
        onChange={(enabled) => onChange('hideRecentTokens', !enabled)}
      />
      <SwitchInput
        checked={!values.hideFavoriteTokens}
        label="Show favorite tokens"
        onChange={(enabled) => onChange('hideFavoriteTokens', !enabled)}
      />
      <SwitchInput
        checked={!values.hideBridgeInfo}
        label="Show bridge info"
        onChange={(enabled) => onChange('hideBridgeInfo', !enabled)}
      />
      <SwitchInput
        checked={!values.hideWaitAndSave}
        label="Show Wait & save"
        helperText="When off, the Wait & save toggle and confirmation outcome are hidden (e.g. hosts with their own withdrawal flow)."
        onChange={(enabled) => onChange('hideWaitAndSave', !enabled)}
      />
      <SwitchInput
        checked={!values.hideWrapBanner}
        label="Show wrap native token banner"
        onChange={(enabled) => onChange('hideWrapBanner', !enabled)}
      />
      <SwitchInput
        checked={!values.hideOrdersTable}
        label="Show orders table"
        onChange={(enabled) => onChange('hideOrdersTable', !enabled)}
      />
      <SwitchInput
        checked={values.widgetMode === 'dapp' && values.disableWindowOpen}
        disabled={values.widgetMode !== 'dapp'}
        label="Block widget popups"
        helperText={
          'Only available in dapp mode. ' +
          'When enabled, the host page will not open widget links and the iframe sandbox blocks direct popups.'
        }
        onChange={(enabled) => onChange('disableWindowOpen', enabled)}
      />
      <SwitchInput
        checked={values.disableTradeWhenPriceImpactIsUnknown}
        label="Block trade if price impact is unknown"
        onChange={(enabled) => onChange('disableTradeWhenPriceImpactIsUnknown', enabled)}
      />
      <NumberInput
        name="disableTradeWhenPriceImpactIsHigherThan"
        id="disableTradeWhenPriceImpactIsHigherThan"
        label="Block trade above price impact (%)"
        value={values.disableTradeWhenPriceImpactIsHigherThan}
        onChange={onChange}
        emptyValue={undefined}
        helperText="Leave empty to disable"
        inputProps={{
          min: 0,
          step: 'any',
        }}
      />
    </>
  )
}

function TipsSettings({ values, onChange }: SidebarSectionFormProps): ReactNode {
  return (
    <>
      <SwitchInput
        checked={!values.disablePostTradeTips}
        label="Show post-trade tips"
        onChange={(enabled) => onChange('disablePostTradeTips', !enabled)}
      />
      <SwitchInput
        checked={!values.disableFeatureTips}
        label="Show feature tips"
        helperText="Show tips and announcements about CoW Swap features."
        onChange={(enabled) => onChange('disableFeatureTips', !enabled)}
      />
    </>
  )
}
