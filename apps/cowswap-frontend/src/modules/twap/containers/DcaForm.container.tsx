import { useAtom, useSetAtom, useAtomValue } from 'jotai'
import { type CSSProperties, type ReactNode, useCallback, useEffect, useId, useRef, useState } from 'react'

import type { MessageDescriptor } from '@lingui/core'

import { WRAPPED_NATIVE_CURRENCIES } from '@cowprotocol/common-const'
import { useFeatureFlags, useMachineTimeMs } from '@cowprotocol/common-hooks'
import { formatInputAmount, FractionUtils, getIsNativeToken } from '@cowprotocol/common-utils'
import { CurrencyAmount, type Fraction, Rounding, type Token } from '@cowprotocol/currency'
import { TokenLogo } from '@cowprotocol/tokens'
import {
  BannerOrientation,
  ButtonPrimary,
  ButtonSecondary,
  ButtonSize,
  FiatAmount,
  InlineBanner,
  SegmentedRadioGroup,
  StatusColorVariant,
} from '@cowprotocol/ui'
import { isSafeWalletAtom, isSafeViaWcAtom, useWalletInfo } from '@cowprotocol/wallet'

import { msg } from '@lingui/core/macro'
import { Plural, Trans, useLingui } from '@lingui/react/macro'
import { ChevronLeft, ChevronRight } from 'react-feather'

import { useToggleWalletModal } from 'legacy/state/application/hooks'
import { Field } from 'legacy/state/types'

import {
  useAdvancedOrdersActions,
  useAdvancedOrdersDerivedState,
  useComposableCowContractData,
} from 'modules/advancedOrders'
import { AffiliateTraderRewardsRow, useIsRewardsRowEnabled } from 'modules/affiliate'
import { TradeApproveWithAffectedOrderList } from 'modules/erc20Approve'
import {
  TradeRows,
  useConfirmTradeWithRwaCheck,
  useWrapNativeFlow,
  TradeTotalCostsDetails,
  NetworkCostsRow,
  ReviewOrderModalAmountRow,
  getTotalCosts,
} from 'modules/trade'
import { TradeFormButtons, useTradeFormButtonContext } from 'modules/tradeFormValidation'
import { useUsdPrice } from 'modules/usdAmount'

import { useRateInfoParams } from 'common/hooks/useRateInfoParams'

import * as Styled from './DcaFormWidget.styled'
import { DcaTopUp } from './DcaTopUp'

import { useDcaSetup } from '../hooks/useDcaSetup'
import { useTwapFormState } from '../hooks/useTwapFormState'
import { PrimaryActionButton } from '../pure/PrimaryActionButton/PrimaryActionButton.pure'
import { dcaDraftAtom, dcaReviewAtom } from '../state/dcaDraft.atoms'
import { parseDcaPrice } from '../utils/dcaPriceLimit.utils'
import {
  CADENCE_SUMMARY,
  isValidDcaTradeCount,
  type DcaCadenceKey,
  type DcaScheduleError,
} from '../utils/dcaSchedule.utils'

import type { DcaReview } from '../state/dcaDraft.atoms'

const CADENCE_LABELS: Record<DcaCadenceKey, MessageDescriptor> = {
  every1day: msg`Day`,
  every1week: msg`Week`,
  every2weeks: msg`2 weeks`,
  every30days: msg`30 days`,
}

const TERM_LABELS: Record<DcaCadenceKey, Record<number, MessageDescriptor>> = {
  every1day: { 7: msg`1 week`, 14: msg`2 weeks`, 30: msg`1 month` },
  every1week: { 4: msg`4 weeks`, 12: msg`12 weeks`, 24: msg`24 weeks` },
  every2weeks: { 4: msg`8 weeks`, 6: msg`12 weeks`, 12: msg`24 weeks` },
  every30days: { 3: msg`3 months`, 6: msg`6 months`, 12: msg`1 year` },
}

type DcaSetup = ReturnType<typeof useDcaSetup>

export function DcaForm({ captcha }: { captcha: ReactNode }): ReactNode {
  const setReview = useSetAtom(dcaReviewAtom)
  const isRewardsRowEnabled = useIsRewardsRowEnabled()
  const { account } = useWalletInfo()
  const isSafe = useAtomValue(isSafeWalletAtom)
  const isSafeViaWc = useAtomValue(isSafeViaWcAtom)
  const { isTwapEoaEnabled } = useFeatureFlags()
  const isEoaTwap = !!isTwapEoaEnabled && !isSafe && !isSafeViaWc
  const { confirmTrade } = useConfirmTradeWithRwaCheck()
  const setup = useDcaSetup()
  const { dca } = useAdvancedOrdersDerivedState()
  const validation = useTwapFormState({
    partTime: setup.interval / 1000,
    numberOfParts: setup.tradeCount,
    sellAmountPartFiat: dca?.sellFiatAmountPerTrade ?? null,
  })
  const connect = useToggleWalletModal()
  const { t } = useLingui()
  const context = useTradeFormButtonContext(t`DCA plan`, openReview, true)
  function openReview(): void {
    if (!account || !setup.review || setup.validation !== null) return
    setReview({ plan: setup.review, owner: account })
    confirmTrade()
  }
  return (
    <Styled.Setup aria-label={t`DCA plan`}>
      <style>{Styled.dcaFieldRowStackCss}</style>
      <DcaScheduleFields setup={setup} />
      <DcaPlanSummary setup={setup} />
      {setup.review && (
        <TradeRows>
          <TradeApproveWithAffectedOrderList approvalTarget={isEoaTwap ? 'poller' : undefined} />
        </TradeRows>
      )}
      {isRewardsRowEnabled && (
        <TradeRows>
          <AffiliateTraderRewardsRow />
        </TradeRows>
      )}
      {captcha}
      {!account ? (
        <ButtonPrimary buttonSize={ButtonSize.BIG} onClick={connect}>
          <Trans>Connect wallet</Trans>
        </ButtonPrimary>
      ) : validation ? (
        <PrimaryActionButton state={validation} context={{ confirmTrade: openReview }} />
      ) : setup.validation !== null && context ? (
        <TradeFormButtons confirmText={t`Review DCA plan`} validation={setup.validation} context={context} />
      ) : (
        <ButtonPrimary
          buttonSize={ButtonSize.BIG}
          disabled={!setup.review || setup.validation !== null}
          onClick={() => openReview()}
        >
          <Trans>Review DCA plan</Trans>
        </ButtonPrimary>
      )}
    </Styled.Setup>
  )
}

function DcaNativeActions(): ReactNode {
  const wrap = useWrapNativeFlow()
  const { onCurrencySelection } = useAdvancedOrdersActions()
  const { inputCurrency } = useAdvancedOrdersDerivedState()
  const { chainId } = useComposableCowContractData()
  const wrapped = chainId ? WRAPPED_NATIVE_CURRENCIES[chainId] : undefined
  const symbol = wrapped?.symbol
  return (
    <InlineBanner>
      <Trans>DCA needs a wrapped sell token.</Trans>{' '}
      {wrapped && inputCurrency && getIsNativeToken(inputCurrency) && (
        <ButtonSecondary
          buttonSize={ButtonSize.SMALL}
          type="button"
          onClick={() => onCurrencySelection(Field.INPUT, wrapped)}
        >
          <Trans>Switch to {symbol}</Trans>
        </ButtonSecondary>
      )}{' '}
      <ButtonSecondary buttonSize={ButtonSize.SMALL} type="button" onClick={() => void wrap()}>
        <Trans>Wrap native token</Trans>
      </ButtonSecondary>
    </InlineBanner>
  )
}

const SCHEDULE_ERRORS: Record<Exclude<DcaScheduleError, 'tradeCount'>, MessageDescriptor> = {
  intervalMs: msg`Choose a different trading interval.`,
  startTime: msg`Choose a valid start date and time.`,
  validTo: msg`The plan ends too far in the future. Shorten it or start earlier.`,
  sellPerTrade: msg`Enter a positive amount to sell each time.`,
  totalSellAmount: msg`The total is too large. Reduce the amount or shorten the plan.`,
}

function DcaCustomDuration({ valid }: { valid: boolean }): ReactNode {
  const [draft, setDraft] = useAtom(dcaDraftAtom)
  const { t } = useLingui()
  const everyTwoWeeks = draft.cadence === 'every2weeks'
  const unit = draft.cadence === 'every1day' ? t`days` : draft.cadence === 'every30days' ? t`months` : t`weeks`
  const lengthLabel =
    draft.cadence === 'every1day'
      ? t`Length in days`
      : draft.cadence === 'every30days'
        ? t`Length in months`
        : t`Length in weeks`

  return (
    <Styled.CustomFields>
      <DcaStartField value={draft.startsAt} onChange={(startsAt) => setDraft((draft) => ({ ...draft, startsAt }))} />
      <Styled.CustomLengthField
        label={t`Length`}
        inputLabel={lengthLabel}
        value={draft.customUnits ? Number(draft.customUnits) : null}
        suffix={unit}
        step={everyTwoWeeks ? 2 : 1}
        min={everyTwoWeeks ? 4 : 2}
        max={null}
        showStepButtons
        error={everyTwoWeeks && !valid ? { type: 'error', text: t`Enter an even number of weeks, at least 4.` } : null}
        onUserInput={(units) => setDraft((draft) => ({ ...draft, customUnits: units?.toString() ?? '' }))}
      />
    </Styled.CustomFields>
  )
}

function DcaCustomPrice({
  setup,
  isCap,
  onChange,
}: {
  setup: DcaSetup
  isCap: boolean
  onChange(value: string): void
}): ReactNode {
  const { t } = useLingui()
  const inputId = useId()
  const { base, quote } = getPriceTokens(setup, isCap)
  const [unit, setUnit] = useState<'token' | 'usd'>('token')
  const [usdInput, setUsdInput] = useState<{ value: string; tokenValue: string }>()
  const tokenUsdPrice = useUsdPrice(quote)?.price
  const usdRate = tokenUsdPrice && FractionUtils.fromPrice(tokenUsdPrice)
  const canEditUsd = usdRate?.greaterThan(0) === true
  const tokenValue = setup.limit?.value ?? ''
  const usdValue = canEditUsd ? setup.price?.multiply(usdRate) : undefined
  const hasUsdInput = usdInput?.tokenValue === tokenValue
  const isUsd = unit === 'usd'
  const displayValue = isUsd ? (hasUsdInput ? usdInput.value : formatInputAmount(usdValue)) : tokenValue

  function updatePrice(value: string): void {
    if (!isUsd) {
      setUsdInput(undefined)
      onChange(value)
      return
    }

    if (!usdRate?.greaterThan(0)) return
    const amount = parseDcaPrice(value.replace(/\.$/, ''))
    const rounding = isCap ? Rounding.ROUND_DOWN : Rounding.ROUND_UP
    const converted = amount?.divide(usdRate).toSignificant(18, undefined, rounding) ?? ''
    setUsdInput({ value, tokenValue: converted })
    onChange(converted)
  }

  return (
    <Styled.CustomPriceField>
      <label htmlFor={inputId}>
        {isCap ? (
          <Trans>
            Max price per <DcaPriceToken token={base} />
          </Trans>
        ) : (
          <Trans>
            Min price per <DcaPriceToken token={base} />
          </Trans>
        )}
      </label>
      <Styled.PriceInput>
        <input
          id={inputId}
          inputMode="decimal"
          aria-label={isUsd ? t`Price in USD` : undefined}
          value={displayValue}
          placeholder="0.00"
          readOnly={isUsd && !canEditUsd}
          onChange={(e) => updatePrice(e.target.value)}
        />
        <DcaPriceUnit token={quote} unit={unit} canSwitch={canEditUsd || isUsd} onChange={setUnit} />
      </Styled.PriceInput>
      <Styled.PriceEquivalent>
        {isUsd ? (
          setup.price && (
            <>
              ~{setup.price.toSignificant(6)} {quote?.symbol}
            </>
          )
        ) : (
          <FiatAmount amount={usdValue} />
        )}
      </Styled.PriceEquivalent>
    </Styled.CustomPriceField>
  )
}

function DcaDurationFields({ setup }: { setup: DcaSetup }): ReactNode {
  const [draft, setDraft] = useAtom(dcaDraftAtom)
  const { t, i18n } = useLingui()
  const valid = isValidDcaTradeCount(setup.tradeCount)
  if (setup.widgetDeadline !== undefined) {
    return valid ? (
      <Styled.ScheduleRow>
        <span>
          <Trans>For</Trans>
        </span>
        <span>
          <Plural value={setup.tradeCount} one="# trade (set by widget)" other="# trades (set by widget)" />
        </span>
      </Styled.ScheduleRow>
    ) : (
      <InlineBanner>
        <Trans>The widget duration must fit at least two whole intervals. Choose another frequency or use TWAP.</Trans>
      </InlineBanner>
    )
  }
  const everyTwoWeeks = draft.cadence === 'every2weeks'

  return (
    <>
      <Styled.ScheduleRow>
        <span>
          <Trans>For</Trans>
        </span>
        <SegmentedRadioGroup<number | 'custom'>
          label={t`For`}
          variant="fullWidth"
          options={[
            ...setup.tradePresets.map((value) => ({ value, label: i18n._(TERM_LABELS[draft.cadence][value]) })),
            { value: 'custom', label: t`Custom` },
          ]}
          value={draft.term ?? setup.tradeCount}
          onChange={(term) =>
            setDraft({
              ...draft,
              term,
              startsAt: term === 'custom' ? draft.startsAt : '',
              customUnits: String(setup.tradeCount * (everyTwoWeeks ? 2 : 1)),
            })
          }
        />
      </Styled.ScheduleRow>
      {draft.term === 'custom' && <DcaCustomDuration valid={valid} />}
    </>
  )
}

function DcaFunding({ schedule, funded }: { schedule: DcaReview['schedule']; funded: bigint }): ReactNode {
  const { inputCurrencyBalance: balance } = useAdvancedOrdersDerivedState()
  const { onUserInput } = useAdvancedOrdersActions()
  const { sellAmount, numOfParts } = schedule.orderFields
  const split =
    balance?.currency.equals(sellAmount.currency) && balance.equalTo(sellAmount.divide(numOfParts))
      ? CurrencyAmount.fromRawAmount(balance.currency, balance.quotient / BigInt(numOfParts))
      : undefined

  return (
    <InlineBanner
      bannerType={StatusColorVariant.Warning}
      orientation={BannerOrientation.Horizontal}
      customContent={
        split?.greaterThan(0n) && (
          <ButtonSecondary
            buttonSize={ButtonSize.SMALL}
            type="button"
            onClick={() => onUserInput(Field.INPUT, split.toExact())}
          >
            <Trans>Split my balance across {numOfParts} trades</Trans>
          </ButtonSecondary>
        )
      }
    >
      <Plural value={Number(funded)} one="Your balance covers # trade." other="Your balance covers # trades." />{' '}
      <DcaTopUp schedule={schedule} funded={funded} />
    </InlineBanner>
  )
}

function DcaPlanSummary({ setup }: { setup: DcaSetup }): ReactNode {
  const { i18n } = useLingui()
  const schedule = setup.schedule && !('error' in setup.schedule) ? setup.schedule : undefined
  const scheduleError = setup.schedule && 'error' in setup.schedule ? setup.schedule.error : undefined
  return (
    <Styled.Summary>
      {schedule && !setup.startInPast && <DcaSummaryText setup={setup} schedule={schedule} />}
      {scheduleError && scheduleError !== 'tradeCount' && (
        <InlineBanner>{i18n._(SCHEDULE_ERRORS[scheduleError])}</InlineBanner>
      )}
      {schedule &&
        !setup.startInPast &&
        setup.funded !== undefined &&
        setup.funded < BigInt(schedule.orderFields.numOfParts) && (
          <DcaFunding schedule={schedule} funded={setup.funded} />
        )}
      <DcaRateSummary setup={setup} />
      {setup.nativeSell && <DcaNativeActions />}
    </Styled.Summary>
  )
}

function DcaPriceFields({ setup }: { setup: DcaSetup }): ReactNode {
  const [draft, setDraft] = useAtom(dcaDraftAtom)
  const side = setup.side
  const isCap = side === 'cap'
  const quote = getPriceTokens(setup, isCap).quote?.symbol
  const { t } = useLingui()
  const priceLabel = isCap ? t`Max price vs market` : t`Min price vs market`
  const selected = setup.pricePreset
  const presets = isCap ? [25, 50, 100] : [20, 30, 50]
  const updateLimit = (value: string, preset?: number): void =>
    setDraft({ ...draft, limit: { pair: setup.pair, side, value, preset } })
  const price = setup.price?.toSignificant(6)

  return (
    <Styled.Price>
      <Styled.ScheduleRow>
        <span>{priceLabel}</span>
        <SegmentedRadioGroup<number | 'custom'>
          label={priceLabel}
          variant="fullWidth"
          value={selected}
          options={[
            ...presets.map((value) => ({ value, label: `${isCap ? '+' : '−'}${value}%` })),
            { value: 'custom', label: t`Custom` },
          ]}
          onChange={(next) => updateLimit(next === 'custom' ? (price ?? '') : '', next === 'custom' ? undefined : next)}
        />
      </Styled.ScheduleRow>
      {selected === 'custom' && (
        <DcaCustomPrice key={setup.pair + ':' + side} setup={setup} isCap={isCap} onChange={updateLimit} />
      )}
      {selected === 'custom' && <DcaPriceSlider setup={setup} isCap={isCap} onChange={updateLimit} />}
      {price && (
        <Styled.PriceNote>
          {isCap ? (
            <Trans>
              A buy is skipped above{' '}
              <strong>
                {price} {quote}
              </strong>
              .
            </Trans>
          ) : (
            <Trans>
              A sell is skipped below{' '}
              <strong>
                {price} {quote}
              </strong>
              .
            </Trans>
          )}
        </Styled.PriceNote>
      )}
    </Styled.Price>
  )
}

function DcaPriceSlider({
  setup,
  isCap,
  onChange,
}: {
  setup: DcaSetup
  isCap: boolean
  onChange(value: string): void
}): ReactNode {
  const { t } = useLingui()
  const market = setup.marketPrice
  const direction = isCap ? 1 : -1
  const max = isCap ? 100 : 99
  const delta = market
    ? setup.price
        ?.divide(market)
        .subtract(1)
        .multiply(100 * direction)
    : undefined
  const percent = Number(delta?.toFixed(4) ?? 0)
  const sliderPercent = Math.min(max, Math.max(0, Math.round(percent)))
  const pricePercent = percent * direction
  const valueLabel = `${pricePercent < 0 ? '−' : '+'}${Math.round(Math.abs(pricePercent))}%`
  const position = market ? sliderPercent / max : 0.5

  return (
    <>
      <Styled.PriceSlider
        data-disabled={!market || undefined}
        style={{ '--price-slider-position': position } as CSSProperties}
      >
        <Styled.PriceSliderTrack aria-hidden="true">
          <span>{position >= 0.25 && (isCap ? <Trans>Buys</Trans> : <Trans>Sells</Trans>)}</span>
          <span>{position <= 0.75 && <Trans>Skipped</Trans>}</span>
        </Styled.PriceSliderTrack>
        <Styled.PriceSliderThumb aria-hidden="true">
          {market && <ChevronLeft size={14} />}
          {market ? valueLabel : '—'}
          {market && <ChevronRight size={14} />}
        </Styled.PriceSliderThumb>
        <input
          type="range"
          min={0}
          max={max}
          value={sliderPercent}
          disabled={!market}
          aria-label={isCap ? t`Maximum price above market (%)` : t`Minimum price below market (%)`}
          aria-valuetext={market ? valueLabel : undefined}
          onChange={(event) => {
            if (!market) return
            const value = market
              .multiply(100 + Number(event.target.value) * direction)
              .divide(100)
              .toSignificant(12)
            onChange(value)
          }}
        />
      </Styled.PriceSlider>
      {market && (
        <DcaPriceSliderWarning delta={delta} isCap={isCap} hasValidPrice={setup.price?.greaterThan(0) === true} />
      )}
    </>
  )
}

function DcaPriceSliderWarning({
  delta,
  isCap,
  hasValidPrice,
}: {
  delta: Fraction | undefined
  isCap: boolean
  hasValidPrice: boolean
}): ReactNode {
  if (!hasValidPrice) {
    return (
      <InlineBanner>
        <Trans>Enter a price above zero.</Trans>
      </InlineBanner>
    )
  }

  if (delta?.lessThan(0)) {
    return (
      <InlineBanner bannerType={StatusColorVariant.Warning} orientation={BannerOrientation.Horizontal}>
        {isCap ? (
          <Trans>Your maximum is below market. Buys will wait for the price to fall.</Trans>
        ) : (
          <Trans>Your minimum is above market. Sales will wait for the price to rise.</Trans>
        )}
      </InlineBanner>
    )
  }

  return null
}

function DcaPriceToken({ token }: { token?: Token }): ReactNode {
  if (!token?.symbol) return null

  return (
    <Styled.PriceToken>
      <span aria-hidden="true">
        <TokenLogo token={token} size={16} hideNetworkBadge />
      </span>
      {token.symbol}
    </Styled.PriceToken>
  )
}

function DcaPriceUnit({
  token,
  unit,
  canSwitch,
  onChange,
}: {
  token?: Token
  unit: 'token' | 'usd'
  canSwitch: boolean
  onChange(unit: 'token' | 'usd'): void
}): ReactNode {
  const { t } = useLingui()
  if (!token?.symbol) return null
  if (!canSwitch) return <DcaPriceToken token={token} />

  return (
    <SegmentedRadioGroup<'token' | 'usd'>
      label={t`Price unit`}
      variant="fullWidth"
      value={unit}
      options={[
        { value: 'token', label: token.symbol, leadingIcon: <TokenLogo token={token} size={16} hideNetworkBadge /> },
        { value: 'usd', label: '$' },
      ]}
      onChange={onChange}
    />
  )
}

function DcaRateSummary({ setup }: { setup: DcaSetup }): ReactNode {
  const { t } = useLingui()
  const { minimum, quote, tradeCount: count } = setup
  const amounts = quote?.beforeAllFees
  const rateInfoParams = useRateInfoParams(amounts?.sellAmount, amounts?.buyAmount)
  const [open, setOpen] = useState(false)
  if (!quote || !Number.isSafeInteger(count) || count < 2) return null

  return (
    <TradeRows>
      <TradeTotalCostsDetails
        rateInfoParams={rateInfoParams}
        totalCosts={getTotalCosts(quote).multiply(count)}
        isFeeDetailsOpen={open}
        toggleAccordion={() => setOpen(!open)}
      >
        <NetworkCostsRow
          networkFeeAmount={quote.costs.networkFee.amountInSellCurrency.multiply(count)}
          networkFeeAmountUsd={null}
        />
        {minimum && (
          <ReviewOrderModalAmountRow
            amount={minimum}
            label={t`Minimum per buy`}
            tooltip={t`The least you will receive after costs for each completed trade.`}
          />
        )}
      </TradeTotalCostsDetails>
    </TradeRows>
  )
}

function DcaScheduleFields({ setup }: { setup: DcaSetup }): ReactNode {
  const [draft, setDraft] = useAtom(dcaDraftAtom)
  const { t, i18n } = useLingui()
  const { startsAt } = draft

  useEffect(() => {
    if (!setup.startInPast) return

    setDraft((current) => (current.startsAt === startsAt ? { ...current, startsAt: '' } : current))
  }, [setDraft, setup.startInPast, startsAt])

  return (
    <Styled.Schedule aria-label={t`Schedule`}>
      <Styled.ScheduleRow>
        <span>
          <Trans>Every</Trans>
        </span>
        <SegmentedRadioGroup
          label={t`Every`}
          variant="fullWidth"
          options={Object.entries(CADENCE_LABELS).map(([value, label]) => ({ value, label: i18n._(label) }))}
          value={draft.cadence}
          onChange={(value) =>
            setDraft({ ...draft, cadence: value as DcaCadenceKey, term: null, customUnits: '', startsAt: '' })
          }
        />
      </Styled.ScheduleRow>
      <DcaDurationFields setup={setup} />
      {draft.cadence === 'every30days' && (
        <Styled.PriceNote>
          <Trans>Trades occur every 30 days. The calendar date can change each month.</Trans>
        </Styled.PriceNote>
      )}
      <DcaPriceFields setup={setup} />
    </Styled.Schedule>
  )
}

function DcaStartField({ value, onChange }: { value: string; onChange(value: string): void }): ReactNode {
  const { i18n } = useLingui()
  const inputId = useId()
  const dateInput = useRef<HTMLInputElement>(null)
  const localTimeMs = useMachineTimeMs(1000)
  const start = new Date(value ? Date.parse(value) : localTimeMs)
  const formatted = Number.isNaN(start.getTime())
    ? '—'
    : new Intl.DateTimeFormat(i18n.locale, {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hourCycle: 'h23',
      }).format(start)

  const openPicker = useCallback(() => {
    const input = dateInput.current
    if (!input) return
    input.min = getMinimumLocalStart(Date.now() / 1000)

    try {
      if (input.showPicker) {
        input.showPicker()
        return
      }
    } catch {
      // Restricted iframes can block showPicker().
    }

    input.focus()
  }, [])

  return (
    <Styled.CustomStartField>
      <label id={inputId + '-label'} htmlFor={inputId}>
        <Trans>Starts (your time)</Trans>
      </label>
      <Styled.StartControls>
        <Styled.StartDate>
          <input
            ref={dateInput}
            id={inputId}
            type="datetime-local"
            tabIndex={-1}
            value={value}
            min={getMinimumLocalStart(localTimeMs / 1000)}
            onChange={({ currentTarget }) => {
              const next = currentTarget.value
              if (!next || (currentTarget.validity.valid && Date.parse(next) > Date.now())) onChange(next)
            }}
          />
          <button
            id={inputId + '-value'}
            type="button"
            aria-labelledby={inputId + '-label ' + inputId + '-value'}
            onClick={openPicker}
          >
            {formatted}
          </button>
        </Styled.StartDate>
        <Styled.ResetStart type="button" aria-pressed={!value} onClick={() => onChange('')}>
          <Trans>Now</Trans>
        </Styled.ResetStart>
      </Styled.StartControls>
    </Styled.CustomStartField>
  )
}

function DcaSummaryText({ setup, schedule }: { setup: DcaSetup; schedule: DcaReview['schedule'] }): ReactNode {
  const { i18n } = useLingui()
  const draft = useAtomValue(dcaDraftAtom)
  const cadence = i18n._(CADENCE_SUMMARY[draft.cadence])
  const parts = schedule.orderFields.numOfParts
  const maxSpend = schedule.orderFields.sellAmount.toSignificant(8)
  const sellEach = schedule.orderFields.sellAmount.divide(parts).toSignificant(8)
  const sellSymbol = setup.sellToken?.symbol
  const buySymbol = setup.buyToken?.symbol
  const endDate = new Date(schedule.validTo * 1000).toLocaleDateString(i18n.locale, { month: 'short', day: 'numeric' })
  return (
    <Styled.SummaryText>
      {setup.side === 'floor' ? (
        <Trans>
          You sell{' '}
          <strong>
            {sellEach} {sellSymbol} {cadence}, {parts} times
          </strong>{' '}
          for {buySymbol}, until about <strong>{endDate}</strong>. You spend at most{' '}
          <strong>
            {maxSpend} {sellSymbol}
          </strong>
          .
        </Trans>
      ) : (
        <Trans>
          You buy {buySymbol} with{' '}
          <strong>
            {sellEach} {sellSymbol} {cadence}, {parts} times
          </strong>
          , until about <strong>{endDate}</strong>. You spend at most{' '}
          <strong>
            {maxSpend} {sellSymbol}
          </strong>
          .
        </Trans>
      )}
    </Styled.SummaryText>
  )
}

function getMinimumLocalStart(timestampSeconds: number): string {
  const nextMinute = new Date((Math.floor(timestampSeconds / 60) + 1) * 60_000)
  return new Date(nextMinute.getTime() - nextMinute.getTimezoneOffset() * 60_000).toISOString().slice(0, 16)
}

function getPriceTokens(setup: DcaSetup, isCap: boolean): { base?: Token; quote?: Token } {
  const base = isCap ? setup.buyToken : setup.sellToken
  const quote = isCap ? setup.sellToken : setup.buyToken
  return { base, quote }
}
