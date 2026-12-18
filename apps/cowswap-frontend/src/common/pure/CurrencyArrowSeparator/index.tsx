import { ReactNode } from 'react'

import { isInjectedWidget } from '@cowprotocol/common-utils'
import { CowLoadingIcon } from '@cowprotocol/ui'

import { useLingui } from '@lingui/react/macro'

import * as styledEl from './styled'

export interface CurrencyArrowSeparatorProps {
  isLoading: boolean
  disabled?: boolean
  hasSeparatorLine?: boolean
  isCollapsed?: boolean
  isDarkMode?: boolean
  onSwitchTokens(): void
}

export function CurrencyArrowSeparator({
  isLoading,
  onSwitchTokens,
  isCollapsed = true,
  hasSeparatorLine,
  disabled = false,
  isDarkMode = false,
}: CurrencyArrowSeparatorProps): ReactNode {
  const { t } = useLingui()
  const isInjectedWidgetMode = isInjectedWidget()

  return (
    <styledEl.Box
      id="currency-arrow-separator"
      data-isLoading={isLoading ? true : undefined}
      isCollapsed={isCollapsed}
      hasSeparatorLine={hasSeparatorLine}
    >
      <styledEl.LoadingWrapper
        type="button"
        aria-label={t`Switch tokens`}
        $isLoading={isLoading}
        disabled={disabled}
        onClick={onSwitchTokens}
      >
        {!isInjectedWidgetMode && isLoading ? (
          <CowLoadingIcon size={26} isDarkMode={isDarkMode} />
        ) : (
          <styledEl.ArrowDownIcon data-currency-switch-arrow disabled={disabled} />
        )}
      </styledEl.LoadingWrapper>
    </styledEl.Box>
  )
}
