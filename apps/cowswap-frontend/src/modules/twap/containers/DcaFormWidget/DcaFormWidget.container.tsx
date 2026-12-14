import { atom, useAtom } from 'jotai'
import { useState, type ReactNode } from 'react'

import type { MessageDescriptor } from '@lingui/core'

import { tryParseCurrencyAmount } from '@cowprotocol/common-utils'
import { Currency, CurrencyAmount, Fraction } from '@cowprotocol/currency'
import { InlineBanner, SegmentedRadioGroup, StatusColorVariant, TokenAmount } from '@cowprotocol/ui'

import { msg } from '@lingui/core/macro'
import { Trans, useLingui } from '@lingui/react/macro'

import { useTokenSelectorConsentFlow } from 'modules/rwa'
import { SelectTokenWidget, useSelectTokenWidgetState } from 'modules/tokensList'
import {
  TradeNumberInput,
  TradeWidgetContainer,
  TradeWidgetContainerBox,
  TradeWidgetHeader,
  TradeWidgetLinks,
} from 'modules/trade'

import { DcaAssetFields } from './DcaAssetFields.container'
import * as Styled from './DcaFormWidget.styled'
import { useDcaAssets } from './useDcaAssets'

const CADENCES = [
  {
    label: msg`Day`,
    intervalLabel: msg`every day`,
    defaultTerm: 30,
    customLengthLabel: msg`Length in days`,
    days: 1,
    terms: [
      [7, msg`1 week`],
      [14, msg`2 weeks`],
      [30, msg`1 month`],
    ],
  },
  {
    label: msg`Week`,
    intervalLabel: msg`every week`,
    defaultTerm: 4,
    customLengthLabel: msg`Length in weeks`,
    days: 7,
    terms: [
      [4, msg`4 weeks`],
      [12, msg`12 weeks`],
      [24, msg`24 weeks`],
    ],
  },
  {
    label: msg`2 weeks`,
    intervalLabel: msg`every 2 weeks`,
    defaultTerm: 4,
    customLengthLabel: msg`Length in weeks`,
    days: 14,
    terms: [
      [4, msg`8 weeks`],
      [6, msg`12 weeks`],
      [12, msg`24 weeks`],
    ],
  },
  {
    label: msg`30 days`,
    intervalLabel: msg`every 30 days`,
    defaultTerm: 3,
    customLengthLabel: msg`Length in 30-day periods`,
    days: 30,
    terms: [
      [3, msg`3 months`],
      [6, msg`6 months`],
      [12, msg`1 year`],
    ],
  },
] as const

type Cadence = (typeof CADENCES)[number]
interface DcaScheduleDraft {
  cadence: Cadence
  term: Term
  customLength: number | null
}

type Term = number | 'custom'

const scheduleAtom = atom<DcaScheduleDraft>({ cadence: CADENCES[0], term: CADENCES[0].defaultTerm, customLength: null })

interface DcaPlanSummaryProps {
  amount: CurrencyAmount<Currency> | null
  balance: CurrencyAmount<Currency> | null
  buy: Currency | null
  cadence: Cadence
  tradeCount: number | undefined
}

interface DcaScheduleFieldsProps {
  schedule: DcaScheduleDraft
  updateSchedule: (update: (current: DcaScheduleDraft) => DcaScheduleDraft) => void
  lengthStep: number
  isValid: boolean
}

interface DcaScheduleRowProps<T extends string | number> {
  label: string
  items: readonly { label: MessageDescriptor; value: T }[]
  value: T
  onSelect(value: T): void
}

export function DcaFormWidget(): ReactNode {
  const { t } = useLingui()
  const assets = useDcaAssets()
  const [schedule, setSchedule] = useAtom(scheduleAtom)
  const { open: isTokenPickerOpen } = useSelectTokenWidgetState()
  const consentFlow = useTokenSelectorConsentFlow()
  const lengthStep = schedule.cadence.days === 14 ? 2 : 1
  const count = schedule.term === 'custom' ? (schedule.customLength ?? 0) / lengthStep : schedule.term
  const tradeCount = Number.isSafeInteger(count) && count >= 2 ? count : undefined

  return (
    <>
      <TradeWidgetContainer>
        <TradeWidgetContainerBox>
          <TradeWidgetHeader>
            <TradeWidgetLinks />
          </TradeWidgetHeader>
          <Styled.Setup aria-label={t`DCA setup`}>
            <DcaAssetFields assets={assets} />
            <DcaScheduleFields
              schedule={schedule}
              updateSchedule={setSchedule}
              lengthStep={lengthStep}
              isValid={tradeCount !== undefined}
            />
            <DcaPlanSummary
              amount={assets.sellAmount}
              balance={assets.balance}
              buy={assets.buy}
              cadence={schedule.cadence}
              tradeCount={tradeCount}
            />
          </Styled.Setup>
        </TradeWidgetContainerBox>
      </TradeWidgetContainer>
      {isTokenPickerOpen && <SelectTokenWidget customFlows={consentFlow} />}
    </>
  )
}

function DcaPlanSummary({ amount, balance, buy, cadence, tradeCount }: DcaPlanSummaryProps): ReactNode {
  const { i18n, t } = useLingui()
  const [startTime] = useState(Date.now)
  if (!amount?.greaterThan(0) || tradeCount === undefined || !buy?.symbol) return null

  const total = tryParseCurrencyAmount(
    new Fraction(amount.quotient, amount.decimalScale).multiply(tradeCount),
    amount.currency,
  )
  const lastTrade = new Date(startTime + cadence.days * (tradeCount - 1) * 86_400_000)
  if (!total || !Number.isFinite(lastTrade.getTime())) return null

  const buySymbol = buy.symbol
  const interval = i18n._(cadence.intervalLabel)
  const date = new Intl.DateTimeFormat(i18n.locale, { month: 'short', day: 'numeric' }).format(lastTrade)
  const fundedTrades = balance
    ? Number(new Fraction(balance.quotient, amount.quotient).quotient.toString())
    : tradeCount

  return (
    <Styled.Summary aria-label={t`Plan summary`} aria-live="polite">
      <Styled.SummaryText>
        <Trans>
          You buy {buySymbol} with{' '}
          <strong>
            <TokenAmount amount={amount} tokenSymbol={amount.currency} /> {interval}, {tradeCount} times,
          </strong>{' '}
          until <strong>about {date}</strong>. You spend at most{' '}
          <strong>
            <TokenAmount amount={total} tokenSymbol={total.currency} />
          </strong>
          .
        </Trans>
      </Styled.SummaryText>
      {fundedTrades < tradeCount && (
        <InlineBanner bannerType={StatusColorVariant.Warning}>
          <Trans>
            Current balance covers {fundedTrades} of {tradeCount} trades.
          </Trans>
        </InlineBanner>
      )}
    </Styled.Summary>
  )
}

function DcaScheduleFields({ schedule, updateSchedule, lengthStep, isValid }: DcaScheduleFieldsProps): ReactNode {
  const { i18n, t } = useLingui()
  const { cadence, term, customLength } = schedule
  const lengthLabel = i18n._(cadence.customLengthLabel)

  return (
    <Styled.Schedule>
      <DcaScheduleRow
        label={t`Every`}
        items={CADENCES.map((option) => ({ label: option.label, value: option.days }))}
        value={cadence.days}
        onSelect={(days) => {
          const nextCadence = CADENCES.find((option) => option.days === days)
          if (nextCadence)
            updateSchedule(() => ({ cadence: nextCadence, term: nextCadence.defaultTerm, customLength: null }))
        }}
      />
      <DcaScheduleRow<Term>
        label={t`For`}
        items={[...cadence.terms.map(([value, label]) => ({ value, label })), { value: 'custom', label: msg`Custom` }]}
        value={term}
        onSelect={(term) => updateSchedule((current) => ({ ...current, term }))}
      />
      {term === 'custom' && (
        <TradeNumberInput
          label={lengthLabel}
          inputLabel={lengthLabel}
          value={customLength}
          onUserInput={(customLength) => updateSchedule((current) => ({ ...current, customLength }))}
          step={lengthStep}
          max={null}
          showUpDownArrows
          error={
            isValid
              ? null
              : {
                  type: 'error',
                  text:
                    lengthStep === 2
                      ? t`Enter an even number of weeks, at least 4.`
                      : t`Enter a whole number for at least 2 trades.`,
                }
          }
        />
      )}
    </Styled.Schedule>
  )
}

function DcaScheduleRow<T extends string | number>({
  label,
  items,
  value,
  onSelect,
}: DcaScheduleRowProps<T>): ReactNode {
  const { i18n } = useLingui()

  return (
    <Styled.ScheduleRow>
      <span>{label}</span>
      <SegmentedRadioGroup
        label={label}
        options={items.map((item) => ({ label: i18n._(item.label), value: item.value }))}
        value={value}
        onChange={onSelect}
        variant="fullWidth"
      />
    </Styled.ScheduleRow>
  )
}
