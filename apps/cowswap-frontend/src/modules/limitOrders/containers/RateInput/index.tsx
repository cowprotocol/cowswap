import { useAtom, useAtomValue, useSetAtom } from 'jotai'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'

import iconLockedSrc from '@cowprotocol/assets/images/icon-locked.svg'
import iconUnlockedSrc from '@cowprotocol/assets/images/icon-unlocked.svg'
import iconUsdSrc from '@cowprotocol/assets/images/icon-USD.svg'
import { useMediaQuery } from '@cowprotocol/common-hooks'
import {
  formatInputAmount,
  getCurrencyAddress,
  isFractionFalsy,
  tryParseCurrencyAmount,
} from '@cowprotocol/common-utils'
import { areAddressesEqual } from '@cowprotocol/cow-sdk'
import { Fraction } from '@cowprotocol/currency'
import { TokenLogo } from '@cowprotocol/tokens'
import { FiatAmount, HelpTooltip, HoverTooltip, Media, TokenSymbol } from '@cowprotocol/ui'
import { useWalletInfo } from '@cowprotocol/wallet'

import { t } from '@lingui/core/macro'
import { Trans } from '@lingui/react/macro'
import { MousePointer } from 'react-feather'
import SVG from 'react-inlinesvg'

import { useLimitOrdersDerivedState } from 'modules/limitOrders/hooks/useLimitOrdersDerivedState'
import { useRateImpact } from 'modules/limitOrders/hooks/useRateImpact'
import { useUpdateActiveRate } from 'modules/limitOrders/hooks/useUpdateActiveRate'
import { HeadingText } from 'modules/limitOrders/pure/RateInput/HeadingText'
import { executionPriceAtom } from 'modules/limitOrders/state/executionPriceAtom'
import {
  limitOrdersSettingsAtom,
  updateLimitOrdersSettingsAtom,
} from 'modules/limitOrders/state/limitOrdersSettingsAtom'
import { limitPickerModeAtom } from 'modules/limitOrders/state/limitPickerModeAtom'
import { limitRateAtom, updateLimitRateAtom } from 'modules/limitOrders/state/limitRateAtom'
import { toFraction } from 'modules/limitOrders/utils/toFraction'
import {
  priceChartModalOpenAtom,
  priceChartVisibleAtom,
  useIsPriceChartAvailable,
  usePriceChartQuote,
} from 'modules/priceChart'
import { getPercentageRate, PRICE_PERCENTAGE_PRESETS, PricePercentageShortcuts } from 'modules/trade'
import { useUsdAmount } from 'modules/usdAmount'

import { useConvertUsdToTokenValue } from 'common/hooks/useConvertUsdToTokenValue'
import { useIsProviderNetworkDeprecated } from 'common/hooks/useIsProviderNetworkDeprecated'
import { useIsProviderNetworkUnsupported } from 'common/hooks/useIsProviderNetworkUnsupported'
import { ExecutionPrice } from 'common/pure/ExecutionPrice'
import { getQuoteCurrency, getQuoteCurrencyByStableCoin } from 'common/services/getQuoteCurrency'

import { isLocalUsdRateModeAtom } from './atoms'
import { useExecutionPriceUsdValue } from './hooks/useExecutionPriceUsdValue'
import { useRateDisplayedValue } from './hooks/useRateDisplayedValue'
import * as styledEl from './styled'
import {
  CustomPercentageInput,
  getCustomRate,
  getCustomValue,
  getMatchingCustomInput,
  getPercentageLockedInversion,
  getSelectedPercentage,
  getSelectedPreset,
  matchesPresetPercentage,
  matchesRate,
} from './utils/pricePercentage.utils'

const TAKE_PROFIT_MARKET_RATE_WAIT_MS = 3_000

// TODO: Break down this large function into smaller functions
// TODO: Add proper return type annotation
// TODO: Reduce function complexity by extracting logic
// eslint-disable-next-line @typescript-eslint/explicit-function-return-type, complexity, max-lines-per-function
export function RateInput() {
  const { chainId } = useWalletInfo()
  // Rate state
  const {
    isInverted,
    activeRate,
    isLoading,
    marketRate,
    isLoadingMarketRate,
    initialRate,
    focusCustomPercentage,
    percentageSelection,
    isRateFromUrl,
  } = useAtomValue(limitRateAtom)
  const updateRate = useUpdateActiveRate()
  const updateLimitRateState = useSetAtom(updateLimitRateAtom)
  const executionPrice = useAtomValue(executionPriceAtom)
  const { limitPriceLocked, partialFillsEnabled } = useAtomValue(limitOrdersSettingsAtom)
  const updateLimitOrdersSettings = useSetAtom(updateLimitOrdersSettingsAtom)

  const executionPriceUsdValue = useExecutionPriceUsdValue(executionPrice)

  const [isQuoteCurrencySet, setIsQuoteCurrencySet] = useState(false)
  const [typedTrailingZeros, setTypedTrailingZeros] = useState('')
  const [preferUsdRateMode, setIsUsdRateMode] = useAtom(isLocalUsdRateModeAtom)
  const [isLimitPickerMode, setLimitPickerMode] = useAtom(limitPickerModeAtom)
  const isUpToMedium = useMediaQuery(Media.upToMedium(false))
  const isPriceChartAvailable = useIsPriceChartAvailable()
  const setChartModalOpen = useSetAtom(priceChartModalOpenAtom)
  const setChartVisible = useSetAtom(priceChartVisibleAtom)

  // Limit order state
  const { inputCurrency, outputCurrency, inputCurrencyAmount, outputCurrencyAmount } = useLimitOrdersDerivedState()
  const { quoteCurrency: chartQuoteCurrency } = usePriceChartQuote(inputCurrency, outputCurrency)
  const isUsdRateMode = preferUsdRateMode && !(isLimitPickerMode && chartQuoteCurrency)
  const rateImpact = useRateImpact()
  const priceChangePercent = useRateImpact(isInverted)
  const areBothCurrencies = !!inputCurrency && !!outputCurrency

  const isProviderNetworkUnsupported = useIsProviderNetworkUnsupported()
  const isProviderNetworkDeprecated = useIsProviderNetworkDeprecated()
  const isRateInputDisabled = isProviderNetworkUnsupported || isProviderNetworkDeprecated
  const inputCurrencyId = inputCurrency?.symbol
  const outputCurrencyId = outputCurrency?.symbol

  const primaryCurrency = isInverted ? outputCurrency : inputCurrency
  const secondaryCurrency = isInverted ? inputCurrency : outputCurrency

  const marketRateRaw =
    marketRate && !marketRate.equalTo(0) ? formatInputAmount(isInverted ? marketRate.invert() : marketRate) : null

  const { value: marketRateUsd } = useUsdAmount(
    marketRateRaw && secondaryCurrency ? tryParseCurrencyAmount(marketRateRaw, secondaryCurrency) : null,
  )

  const marketRateDisplay = isUsdRateMode ? '$' + formatInputAmount(marketRateUsd) : marketRateRaw

  const displayedRate = useRateDisplayedValue(secondaryCurrency, isUsdRateMode)
  const convertUsdToTokenValue = useConvertUsdToTokenValue(secondaryCurrency)

  // Handle rate input
  const handleUserInput = useCallback(
    (typedValue: string) => {
      if (focusCustomPercentage) {
        updateLimitRateState({ focusCustomPercentage: false })
      }

      // Always pass through empty string to allow clearing
      if (typedValue === '') {
        setTypedTrailingZeros('')
        updateLimitRateState({ typedValue: '' })
        updateRate({
          activeRate: null,
          isTypedValue: true,
          isRateFromUrl: false,
          isAlternativeOrderRate: false,
        })
        return
      }

      // Keep the trailing decimal point or zeros
      const trailing = typedValue.slice(displayedRate.length)
      const hasTrailingDecimal = typedValue.endsWith('.')
      const onlyTrailingZeroAdded = typedValue.includes('.') && /^0+$/.test(trailing)

      /**
       * Since we convert USD to token value, we need to handle trailing zeros and decimal points separately.
       * If we don't, they will be lost during the conversion between USD and token values.
       */
      if (hasTrailingDecimal || onlyTrailingZeroAdded) {
        setTypedTrailingZeros(trailing)

        // For trailing decimal, we also need to update the base value
        if (hasTrailingDecimal && !onlyTrailingZeroAdded) {
          const baseValue = typedValue.slice(0, -1) // Remove the trailing decimal for conversion
          const value = convertUsdToTokenValue(baseValue, isUsdRateMode)
          updateLimitRateState({ typedValue: value })
          updateRate({
            activeRate: toFraction(value, isInverted),
            isTypedValue: true,
            isRateFromUrl: false,
            isAlternativeOrderRate: false,
          })
        }
        return
      }

      setTypedTrailingZeros('')

      // Convert to token value if in USD mode
      const value = convertUsdToTokenValue(typedValue, isUsdRateMode)

      // Update the rate state with the new value
      updateLimitRateState({ typedValue: value })
      updateRate({
        activeRate: toFraction(value, isInverted),
        isTypedValue: true,
        isRateFromUrl: false,
        isAlternativeOrderRate: false,
      })
    },
    [
      focusCustomPercentage,
      isUsdRateMode,
      isInverted,
      updateRate,
      updateLimitRateState,
      displayedRate,
      convertUsdToTokenValue,
    ],
  )

  // Handle set market price
  const handleSetMarketPrice = useCallback(() => {
    updateRate({
      activeRate: isFractionFalsy(marketRate) ? initialRate : marketRate,
      isTypedValue: false,
      isRateFromUrl: false,
      isAlternativeOrderRate: false,
    })
  }, [marketRate, initialRate, updateRate])

  // Handle toggle primary field
  const toggleInvertPrice = useCallback(() => {
    updateLimitRateState({ isInverted: !isInverted, isTypedValue: false })
  }, [isInverted, updateLimitRateState])

  const toggleSwitchUsdDisplay = useCallback(() => {
    if (isUsdRateMode) {
      // When in USD mode, just switch to token mode without toggling tokens
      setIsUsdRateMode(false)
    } else {
      // When already in token mode, toggle between tokens
      updateLimitRateState({ isInverted: !isInverted, isTypedValue: false })
    }
  }, [isInverted, updateLimitRateState, isUsdRateMode, setIsUsdRateMode])

  // Handle toggle price lock
  const handleTogglePriceLock = useCallback(
    (event: React.MouseEvent) => {
      event.stopPropagation()
      updateLimitOrdersSettings({ limitPriceLocked: !limitPriceLocked })
    },
    [limitPriceLocked, updateLimitOrdersSettings],
  )

  const isDisabledMPrice = useMemo(() => {
    if (isLoadingMarketRate) return true

    if (!outputCurrencyId || !inputCurrencyId) return true

    if (marketRate && !marketRate.equalTo(0)) {
      return activeRate?.equalTo(marketRate)
    } else {
      return !!initialRate && activeRate?.equalTo(initialRate)
    }
  }, [activeRate, marketRate, isLoadingMarketRate, initialRate, inputCurrencyId, outputCurrencyId])

  const hasAlignedPercentageInversion = useRef(false)

  useEffect(() => {
    const lockedInversion = getPercentageLockedInversion(percentageSelection, focusCustomPercentage)

    if (lockedInversion === null) {
      hasAlignedPercentageInversion.current = false
      return
    }

    if (hasAlignedPercentageInversion.current) return

    hasAlignedPercentageInversion.current = true
    if (isInverted !== lockedInversion) {
      updateLimitRateState({ isInverted: lockedInversion })
    }
  }, [percentageSelection, focusCustomPercentage, isInverted, updateLimitRateState])

  useEffect(() => {
    if (
      isQuoteCurrencySet ||
      isFractionFalsy(inputCurrencyAmount) ||
      isFractionFalsy(outputCurrencyAmount) ||
      !inputCurrency ||
      !outputCurrency
    ) {
      return
    }

    const lockedInversion = getPercentageLockedInversion(percentageSelection, focusCustomPercentage)
    if (lockedInversion !== null) {
      updateLimitRateState({ isInverted: lockedInversion })
      setIsQuoteCurrencySet(true)
      return
    }

    const quoteCurrency =
      getQuoteCurrencyByStableCoin(chainId, inputCurrency, outputCurrency) ||
      getQuoteCurrency(chainId, inputCurrencyAmount, outputCurrencyAmount)

    if (!quoteCurrency) return

    updateLimitRateState({
      isInverted: !areAddressesEqual(getCurrencyAddress(quoteCurrency), getCurrencyAddress(inputCurrency)),
    })
    setIsQuoteCurrencySet(true)
  }, [
    isQuoteCurrencySet,
    chainId,
    inputCurrency,
    outputCurrency,
    inputCurrencyAmount,
    outputCurrencyAmount,
    percentageSelection,
    focusCustomPercentage,
    updateLimitRateState,
  ])

  // Reset isQuoteCurrencySet flag on currencies changes
  useEffect(() => {
    setIsQuoteCurrencySet(false)
  }, [inputCurrency, outputCurrency])

  const [customInput, setCustomPercentageDraft] = useState<CustomPercentageInput | null>(null)
  const selectedPercentage = getSelectedPercentage(percentageSelection, isInverted)
  const matchedPreset = getSelectedPreset(marketRate, activeRate, isInverted)
  const pendingPreset =
    selectedPercentage && (PRICE_PERCENTAGE_PRESETS as readonly string[]).includes(selectedPercentage)
      ? selectedPercentage
      : undefined
  const selectedPreset = matchedPreset ?? pendingPreset
  const customValue = getCustomValue(customInput, selectedPreset, selectedPercentage)
  const customRate = getCustomRate(marketRate, customInput, percentageSelection, isInverted)

  useEffect(() => {
    setCustomPercentageDraft(null)
  }, [chainId, inputCurrency, outputCurrency, isInverted, focusCustomPercentage])

  useEffect(() => {
    setCustomPercentageDraft((current) => getMatchingCustomInput(current, selectedPercentage, activeRate))
  }, [activeRate, selectedPercentage])

  const shortcutsDisabled =
    isRateInputDisabled || !areBothCurrencies || isLoadingMarketRate || !marketRate?.greaterThan(0)

  // Clear + focus in one rAF: clearing selection re-runs this effect and would cancel a separate focus frame.
  useEffect(() => {
    if (!percentageSelection && !focusCustomPercentage) return

    const expectedRate = percentageSelection
      ? getPercentageRate(marketRate, percentageSelection.value, percentageSelection.isInverted)
      : null
    const isApplied =
      !focusCustomPercentage && matchesRate(expectedRate, activeRate, percentageSelection?.isInverted ?? isInverted)
    const isPendingTakeProfit = isRateFromUrl || focusCustomPercentage

    // Keep an already-applied selection during background market-rate refreshes.
    if (isApplied) return
    // Price failure must not drop a selection the user or QuoteObserver already applied.
    if (!isPendingTakeProfit) return
    // Pending with a settled market rate can be applied by QuoteObserver; do not clear yet.
    if (marketRate?.greaterThan(0) && !isLoadingMarketRate) return

    const focusPriceField = (): void => {
      updateLimitRateState({ percentageSelection: null, focusCustomPercentage: false })
      document.getElementById('rate-limit-amount-input')?.focus()
    }

    if (isLoadingMarketRate) {
      const timerId = window.setTimeout(focusPriceField, TAKE_PROFIT_MARKET_RATE_WAIT_MS)
      return () => window.clearTimeout(timerId)
    }

    const frameId = requestAnimationFrame(focusPriceField)
    return () => cancelAnimationFrame(frameId)
  }, [
    percentageSelection,
    focusCustomPercentage,
    isLoadingMarketRate,
    marketRate,
    updateLimitRateState,
    activeRate,
    isInverted,
    isRateFromUrl,
  ])

  const handlePercentageRateChange = (rate: Fraction | null, percentage?: string): void => {
    setTypedTrailingZeros('')
    updateLimitRateState({ typedValue: null })
    updateRate({
      activeRate: rate ?? toFraction('0'),
      percentageSelection: rate && percentage ? { value: percentage, isInverted } : null,
      isTypedValue: rate === null,
      isRateFromUrl: false,
      isAlternativeOrderRate: false,
    })
  }

  return (
    <styledEl.OuterWrapper $disabled={isRateInputDisabled} htmlFor="rate-limit-amount-input">
      <styledEl.Wrapper>
        <styledEl.Header>
          <HeadingText
            inputCurrency={inputCurrency}
            currency={primaryCurrency}
            rateImpact={rateImpact}
            priceChangePercent={priceChangePercent}
            toggleIcon={
              <HoverTooltip
                content={t`When locked, the limit price stays fixed when changing the amounts. When unlocked, the limit price will update based on the amount changes.`}
                wrapInContainer
                placement="top-start"
              >
                <styledEl.LockIcon onClick={handleTogglePriceLock}>
                  <SVG src={limitPriceLocked ? iconLockedSrc : iconUnlockedSrc} width={12} height={10} />
                </styledEl.LockIcon>
              </HoverTooltip>
            }
            onToggle={toggleInvertPrice}
          />
          {areBothCurrencies && (isLoadingMarketRate || marketRateDisplay) && (
            <styledEl.MarketRateWrapper>
              <i>
                <Trans>Market:</Trans>
              </i>{' '}
              <styledEl.MarketPriceButton
                title={marketRateDisplay ?? ''}
                disabled={isDisabledMPrice}
                onClick={handleSetMarketPrice}
              >
                {isLoadingMarketRate ? <styledEl.RateLoader size="14px" /> : marketRateDisplay}
              </styledEl.MarketPriceButton>
            </styledEl.MarketRateWrapper>
          )}
        </styledEl.Header>
        <styledEl.Body>
          <styledEl.NumericalInput
            $loading={isLoading && areBothCurrencies}
            id="rate-limit-amount-input"
            prependSymbol={isUsdRateMode ? '$' : ''}
            value={displayedRate + typedTrailingZeros}
            onUserInput={handleUserInput}
            disabled={isRateInputDisabled}
          />

          {secondaryCurrency && (
            <styledEl.CurrencyToggleGroup>
              <styledEl.CurrencyToggle>
                <styledEl.ActiveCurrency onClick={toggleSwitchUsdDisplay} $active={!isUsdRateMode}>
                  <styledEl.ActiveSymbol $active={!isUsdRateMode}>
                    <TokenLogo token={secondaryCurrency} size={16} />
                    <TokenSymbol token={secondaryCurrency} />
                  </styledEl.ActiveSymbol>
                </styledEl.ActiveCurrency>

                <styledEl.UsdButton onClick={() => setIsUsdRateMode((state) => !state)} $active={isUsdRateMode}>
                  <SVG src={iconUsdSrc} />
                </styledEl.UsdButton>
              </styledEl.CurrencyToggle>

              {isPriceChartAvailable && !isRateInputDisabled && (
                <HoverTooltip content={t`Pick the limit price from the chart`} wrapInContainer placement="top">
                  <styledEl.IconButton
                    aria-label={t`Pick the limit price from the chart`}
                    aria-pressed={isLimitPickerMode}
                    onClick={() => {
                      if (!isLimitPickerMode) {
                        setIsUsdRateMode(!chartQuoteCurrency)
                        if (isUpToMedium) {
                          setChartModalOpen(true)
                        } else {
                          setChartVisible(true)
                        }
                      }
                      setLimitPickerMode((state) => !state)
                    }}
                    $active={isLimitPickerMode}
                  >
                    <MousePointer size={14} />
                  </styledEl.IconButton>
                </HoverTooltip>
              )}
            </styledEl.CurrencyToggleGroup>
          )}
        </styledEl.Body>
        <PricePercentageShortcuts
          selectedPreset={selectedPreset}
          onSelect={(percentage) => {
            setCustomPercentageDraft(null)
            handlePercentageRateChange(
              getPercentageRate(marketRate, percentage ?? '', isInverted),
              percentage ?? undefined,
            )
          }}
          customInput={{
            value: customValue,
            selected: focusCustomPercentage || (!selectedPreset && matchesRate(customRate, activeRate, isInverted)),
            invalid: !!customValue && !customRate,
            focus: focusCustomPercentage,
            onChange: (value) => {
              const rate = getPercentageRate(marketRate, value, isInverted)
              if (Number(value) > 0 && !rate) return
              setCustomPercentageDraft({ value, rate })
              handlePercentageRateChange(rate, value)
            },
            onBlur: () => {
              if (!matchesPresetPercentage(customValue)) return
              setCustomPercentageDraft(null)
              if (focusCustomPercentage) {
                updateLimitRateState({ focusCustomPercentage: false })
              }
            },
          }}
          isInverted={isInverted}
          disabled={shortcutsDisabled}
        />
      </styledEl.Wrapper>

      <styledEl.EstimatedRate>
        <b>
          {isLoadingMarketRate ? (
            <styledEl.RateLoader size="14px" />
          ) : executionPrice ? (
            isUsdRateMode ? (
              <FiatAmount amount={executionPriceUsdValue} />
            ) : (
              <ExecutionPrice executionPrice={executionPrice} isInverted={isInverted} hideFiat />
            )
          ) : (
            '-'
          )}
        </b>
        <span>
          {partialFillsEnabled ? <Trans>Est. partial fill price</Trans> : <Trans>Estimated fill price</Trans>}
          <HelpTooltip
            text={t`Network costs (incl. gas) are covered by filling your order when the market price is better than your limit price.`}
          />
        </span>
      </styledEl.EstimatedRate>
    </styledEl.OuterWrapper>
  )
}
