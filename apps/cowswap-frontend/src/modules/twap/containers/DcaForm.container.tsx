import { atom, useAtom, useSetAtom, useAtomValue } from 'jotai'
import { type ReactNode, useState, useRef } from 'react'

import type { MessageDescriptor } from '@lingui/core'

import { WRAPPED_NATIVE_CURRENCIES } from '@cowprotocol/common-const'
import { getIsNativeToken } from '@cowprotocol/common-utils'
import { ButtonPrimary, ButtonSize, InlineBanner, SegmentedRadioGroup } from '@cowprotocol/ui'
import { useWalletInfo } from '@cowprotocol/wallet'

import { msg } from '@lingui/core/macro'
import { Plural, Trans, useLingui } from '@lingui/react/macro'

import { useToggleWalletModal } from 'legacy/state/application/hooks'
import { Field } from 'legacy/state/types'

import {
  useAdvancedOrdersActions,
  useAdvancedOrdersDerivedState,
  useComposableCowContractData,
} from 'modules/advancedOrders'
import { AffiliateTraderRewardsRow, useIsRewardsRowEnabled } from 'modules/affiliate'
import { TradeRows, useGetReceiveAmountInfo, useTradeConfirmActions, useWrapNativeFlow } from 'modules/trade'
import { TradeTotalCostsDetails } from 'modules/trade/containers/TradeTotalCostsDetails'
import { NetworkCostsRow } from 'modules/trade/pure/NetworkCostsRow'
import { getTotalCosts } from 'modules/trade/utils/getTotalCosts'

import { useRateInfoParams } from 'common/hooks/useRateInfoParams'

import * as Styled from './DcaFormWidget.styled'

import { useCreateTwapOrder } from '../hooks/useCreateTwapOrder'
import { useDcaSetup } from '../hooks/useDcaSetup'
import { useIsFallbackHandlerRequired } from '../hooks/useFallbackHandlerVerification'
import { useTwapFormState } from '../hooks/useTwapFormState'
import { StyledTradeSelect } from '../pure/DeadlineSelector/DeadlineSelector.styled'
import { PrimaryActionButton } from '../pure/PrimaryActionButton/PrimaryActionButton.pure'
import { dcaDraftAtom } from '../state/dcaDraft.atoms'

import type { DcaReview } from '../utils/dcaReview.utils'
import type { DcaCadenceKey } from '../utils/dcaSchedule.utils'

const CADENCE_LABELS: Record<DcaCadenceKey, MessageDescriptor> = {
  every1day: msg`Day`,
  every1week: msg`Week`,
  every2weeks: msg`2 weeks`,
  every30days: msg`30 days`,
}

const CADENCE_SUMMARY: Record<DcaCadenceKey, MessageDescriptor> = {
  every1day: msg`every day`,
  every1week: msg`every week`,
  every2weeks: msg`every 2 weeks`,
  every30days: msg`every 30 days`,
}

const TERM_LABELS: Record<DcaCadenceKey, Record<number, MessageDescriptor>> = {
  every1day: { 7: msg`1 week`, 14: msg`2 weeks`, 30: msg`1 month` },
  every1week: { 4: msg`4 weeks`, 12: msg`12 weeks`, 24: msg`24 weeks` },
  every2weeks: { 4: msg`8 weeks`, 6: msg`12 weeks`, 12: msg`24 weeks` },
  every30days: { 3: msg`3 months`, 6: msg`6 months`, 12: msg`1 year` },
}

type DcaSetup = ReturnType<typeof useDcaSetup>

const reviewAtom = atom<{ plan: DcaReview; owner: string } | null>(null)

export function DcaForm({ captcha }: { captcha: ReactNode }): ReactNode {
  const setReview = useSetAtom(reviewAtom)
  const isRewardsRowEnabled = useIsRewardsRowEnabled()
  const { account } = useWalletInfo()
  const confirm = useTradeConfirmActions()
  const setup = useDcaSetup()
  const validation = useTwapFormState({
    partTime: setup.interval / 1000,
    numberOfParts: setup.tradeCount,
    isPerTrade: true,
  })
  const connect = useToggleWalletModal()
  function openReview(): void {
    if (!account || !setup.review) return
    setReview({ plan: setup.review, owner: account })
    confirm.onOpen()
  }
  return (
    <Styled.Setup aria-label="DCA plan">
      <DcaScheduleFields setup={setup} />
      <DcaPlanSummary setup={setup} />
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
      ) : (
        <ButtonPrimary buttonSize={ButtonSize.BIG} disabled={!setup.review} onClick={() => openReview()}>
          <Trans>Review DCA plan</Trans>
        </ButtonPrimary>
      )}
    </Styled.Setup>
  )
}

export function DcaReviewPanel(): ReactNode {
  const snapshot = useAtomValue(reviewAtom)
  const { account, chainId } = useWalletInfo()
  const { onDismiss } = useTradeConfirmActions()
  const setup = useDcaSetup()
  const place = useCreateTwapOrder(snapshot?.plan.order)
  const fallback = useIsFallbackHandlerRequired()
  const pending = useRef(false)
  const [status, setStatus] = useState<'idle' | 'pending' | 'success' | 'error'>('idle')
  if (!snapshot) return null
  const review = snapshot.plan
  const latest = setup.review?.order
  const current =
    account === snapshot.owner &&
    chainId === review.order.sellAmount.currency.chainId &&
    latest &&
    latest.receiver === review.order.receiver &&
    latest.startTime === review.order.startTime &&
    latest.numOfParts === review.order.numOfParts &&
    latest.timeInterval === review.order.timeInterval &&
    latest.sellAmount.currency.equals(review.order.sellAmount.currency) &&
    latest.sellAmount.equalTo(review.order.sellAmount) &&
    latest.buyAmount.currency.equals(review.order.buyAmount.currency) &&
    latest.buyAmount.equalTo(review.order.buyAmount)

  async function submit(): Promise<void> {
    if (!current || pending.current || status === 'success') return
    pending.current = true
    setStatus('pending')
    try {
      setStatus((await place(fallback)) ? 'success' : 'error')
    } catch {
      setStatus('error')
    } finally {
      pending.current = false
    }
  }
  const { minimumPerTrade, order, schedule } = review
  return (
    <section aria-label="Review DCA">
      <h3>
        <Trans>Review DCA</Trans>
      </h3>
      <dl>
        <dt>
          <Trans>Trade count</Trans>
        </dt>
        <dd>{order.numOfParts}</dd>
        <dt>
          <Trans>Interval</Trans>
        </dt>
        <dd>
          <Trans>{order.timeInterval / 86_400} days</Trans>
        </dd>
        <dt>
          <Trans>Last window starts around</Trans>
        </dt>
        <dd>{new Date(schedule.lastWindowStart * 1000).toLocaleString()}</dd>
        <dt>
          <Trans>Minimum per trade</Trans>
        </dt>
        <dd>
          {minimumPerTrade.toExact()} {minimumPerTrade.currency.symbol}
        </dd>
        <dt>
          <Trans>Sell each time</Trans>
        </dt>
        <dd>
          {order.sellAmount.divide(order.numOfParts).toExact()} {order.sellAmount.currency.symbol}
        </dd>
        <dt>
          <Trans>Maximum spend</Trans>
        </dt>
        <dd>
          {order.sellAmount.toExact()} {order.sellAmount.currency.symbol}
        </dd>
        <dt>
          <Trans>Recipient</Trans>
        </dt>
        <dd>{order.receiver}</dd>
      </dl>
      {status === 'success' ? (
        <p role="status">
          <Trans>Plan submitted</Trans>
        </p>
      ) : (
        <button type="button" disabled={!current || status === 'pending'} onClick={() => void submit()}>
          <Trans>Place DCA order</Trans>
        </button>
      )}
      {status === 'error' && (
        <p role="alert">
          <Trans>Order submission did not complete.</Trans>
        </p>
      )}
      <button type="button" disabled={status === 'pending'} onClick={onDismiss}>
        <Trans>Back to form</Trans>
      </button>
    </section>
  )
}

function DcaNativeActions(): ReactNode {
  const wrap = useWrapNativeFlow()
  const { onCurrencySelection } = useAdvancedOrdersActions()
  const { inputCurrency } = useAdvancedOrdersDerivedState()
  const { chainId } = useComposableCowContractData()
  const wrapped = chainId ? WRAPPED_NATIVE_CURRENCIES[chainId] : undefined
  return (
    <>
      {
        <p>
          DCA needs a wrapped sell token.{' '}
          {wrapped && inputCurrency && getIsNativeToken(inputCurrency) && (
            <button type="button" onClick={() => onCurrencySelection(Field.INPUT, wrapped)}>
              <Trans>Switch to {wrapped.symbol}</Trans>
            </button>
          )}{' '}
          <button type="button" onClick={() => void wrap()}>
            <Trans>Wrap native token</Trans>
          </button>
        </p>
      }
    </>
  )
}

function DcaPlanSummary({ setup }: { setup: DcaSetup }): ReactNode {
  const schedule = setup.schedule && !('error' in setup.schedule) ? setup.schedule : undefined
  return (
    <Styled.Summary>
      {schedule && <DcaSummaryText setup={setup} schedule={schedule} />}
      {setup.schedule && 'error' in setup.schedule && (
        <p role="status">
          <Trans>Check the plan inputs ({setup.schedule.error}).</Trans>
        </p>
      )}
      {schedule && setup.funded !== undefined && setup.funded < BigInt(schedule.orderFields.numOfParts) && (
        <InlineBanner>
          <Plural
            value={Number(setup.funded)}
            one="Your balance covers # trade."
            other="Your balance covers # trades."
          />
        </InlineBanner>
      )}
      <DcaRateSummary setup={setup} />
      {setup.nativeSell && <DcaNativeActions />}
    </Styled.Summary>
  )
}

function DcaPriceFields({ setup }: { setup: DcaSetup }): ReactNode {
  const [draft, setDraft] = useAtom(dcaDraftAtom)
  const side = setup.limit?.side ?? 'cap'
  const isCap = side === 'cap'
  const { base, quote } = getPriceUnits(setup, isCap)
  const { t } = useLingui()
  const capLabel = t`Maximum buy price`
  const floorLabel = t`Minimum sell price`
  const priceLabel = isCap ? t`Max price vs market` : t`Min price vs market`
  const selected = setup.limit ? (setup.limit.preset ?? 'custom') : 50
  const presets = isCap ? [25, 50, 100] : [20, 30, 50]
  const updateLimit = (nextSide: 'cap' | 'floor', value: string, preset?: number): void =>
    setDraft({ ...draft, limit: { pair: setup.pair, side: nextSide, value, preset } })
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
          onChange={(next) =>
            updateLimit(side, next === 'custom' ? (price ?? '') : '', next === 'custom' ? undefined : next)
          }
        />
      </Styled.ScheduleRow>
      {selected === 'custom' && (
        <Styled.CustomFields>
          <StyledTradeSelect
            label={t`Limit type`}
            activeLabel={isCap ? capLabel : floorLabel}
            items={[
              { value: 'cap', label: capLabel },
              { value: 'floor', label: floorLabel },
            ]}
            onSelect={({ value }) => updateLimit(value === 'floor' ? 'floor' : 'cap', '')}
          />
          <label>
            <span>{isCap ? <Trans>Max price per {base}</Trans> : <Trans>Min price per {base}</Trans>}</span>
            <Styled.PriceInput>
              <input
                inputMode="decimal"
                value={setup.limit?.value ?? ''}
                placeholder="0.00"
                onChange={(e) => updateLimit(side, e.target.value)}
              />
              <span>{quote}</span>
            </Styled.PriceInput>
          </label>
        </Styled.CustomFields>
      )}
      {selected === 'custom' && setup.marketPrice && (
        <DcaPriceSlider setup={setup} isCap={isCap} onChange={(value) => updateLimit(side, value)} />
      )}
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
  const market = setup.marketPrice
  if (!market) return null

  const direction = isCap ? 1 : -1
  const max = isCap ? 100 : 99
  const percent = setup.price ? Math.round((Number(setup.price.divide(market).toFixed(4)) - 1) * 100 * direction) : 0
  return (
    <Styled.PriceSlider>
      <span>{isCap ? <Trans>Buys</Trans> : <Trans>Sells</Trans>}</span>
      <input
        type="range"
        min={0}
        max={max}
        value={Math.min(max, Math.max(0, percent))}
        aria-label={isCap ? 'Maximum price above market (%)' : 'Minimum price below market (%)'}
        onChange={(event) => {
          const value = market
            .multiply(100 + Number(event.target.value) * direction)
            .divide(100)
            .toSignificant(12)
          onChange(value)
        }}
      />
      <span>
        <Trans>Skipped</Trans>
      </span>
    </Styled.PriceSlider>
  )
}

function DcaRateSummary({ setup }: { setup: DcaSetup }): ReactNode {
  const quote = useGetReceiveAmountInfo()
  const amounts = quote?.beforeAllFees
  const rateInfoParams = useRateInfoParams(amounts?.sellAmount, amounts?.buyAmount)
  const [open, setOpen] = useState(false)
  const count = setup.tradeCount
  if (!quote || !setup.costs || !count || !Number.isSafeInteger(count) || count < 2) return null

  return (
    <TradeRows>
      <TradeTotalCostsDetails
        rateInfoParams={rateInfoParams}
        totalCosts={getTotalCosts(quote).multiply(count)}
        isFeeDetailsOpen={open}
        toggleAccordion={() => setOpen(!open)}
      >
        <NetworkCostsRow
          networkFeeAmount={setup.costs.networkFee.amountInSellCurrency.multiply(count)}
          networkFeeAmountUsd={null}
        />
      </TradeTotalCostsDetails>
    </TradeRows>
  )
}

function DcaScheduleFields({ setup }: { setup: DcaSetup }): ReactNode {
  const [draft, setDraft] = useAtom(dcaDraftAtom)
  const { t, i18n } = useLingui()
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
          value={draft.term ?? setup.tradeCount ?? null}
          onChange={(term) =>
            setDraft({
              ...draft,
              term,
              startsAt: term === 'custom' ? draft.startsAt : '',
              customUnits: String((setup.tradeCount ?? 2) * (draft.cadence === 'every2weeks' ? 2 : 1)),
            })
          }
        />
      </Styled.ScheduleRow>
      {draft.term === 'custom' && (
        <Styled.CustomFields>
          <label>
            <span>
              <Trans>Starts (your time)</Trans>
            </span>
            <input
              type="datetime-local"
              value={draft.startsAt}
              onChange={(e) => setDraft({ ...draft, startsAt: e.target.value })}
            />
            {draft.startsAt && (
              <button type="button" onClick={() => setDraft({ ...draft, startsAt: '' })}>
                <Trans>Now</Trans>
              </button>
            )}
          </label>
          <label>
            <span>
              {draft.cadence === 'every1day'
                ? t`Length in days`
                : draft.cadence === 'every30days'
                  ? t`Length in 30-day periods`
                  : t`Length in weeks`}
            </span>
            <input
              type="number"
              min={draft.cadence === 'every2weeks' ? 4 : 2}
              step={draft.cadence === 'every2weeks' ? 2 : 1}
              value={draft.customUnits}
              onChange={(e) => setDraft({ ...draft, customUnits: e.target.value })}
            />
          </label>
        </Styled.CustomFields>
      )}
      {setup.startInPast && (
        <Styled.PriceNote role="status">
          <Trans>Choose a future start.</Trans>
        </Styled.PriceNote>
      )}
      {draft.cadence === 'every30days' && (
        <Styled.PriceNote>
          <Trans>Trades occur every 30 days. The calendar date can change each month.</Trans>
        </Styled.PriceNote>
      )}
      <DcaPriceFields setup={setup} />
    </Styled.Schedule>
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
  const endDate =
    schedule &&
    new Date(schedule.lastWindowStart * 1000).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
  return (
    <Styled.SummaryText>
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
    </Styled.SummaryText>
  )
}

function getPriceUnits(setup: DcaSetup, isCap: boolean): { base?: string; quote?: string } {
  const base = (isCap ? setup.buyToken : setup.sellToken)?.symbol
  const quote = (isCap ? setup.sellToken : setup.buyToken)?.symbol
  return { base, quote }
}
