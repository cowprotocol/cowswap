import { useAtomValue } from 'jotai'
import { useMemo } from 'react'

import { isAddress, zeroAddress } from 'viem'

import { useMachineTimeMs } from '@cowprotocol/common-hooks'
import { FractionUtils, getIsNativeToken } from '@cowprotocol/common-utils'
import { areAddressesEqual } from '@cowprotocol/cow-sdk'
import { CurrencyAmount, Fraction, Price, safeFromRawAmount, Token, type Currency } from '@cowprotocol/currency'
import { useWalletInfo } from '@cowprotocol/wallet'
import { TradeType } from '@cowprotocol/widget-lib'

import {
  type AdvancedOrdersDerivedState,
  advancedOrdersSettingsAtom,
  useAdvancedOrdersDerivedState,
} from 'modules/advancedOrders'
import { useInjectedWidgetDeadline } from 'modules/injectedWidget'
import { useGetReceiveAmountInfo } from 'modules/trade'
import { TradeFormValidation, useGetTradeFormValidations } from 'modules/tradeFormValidation'
import { useTradeQuote } from 'modules/tradeQuote'
import { useUsdPrice } from 'modules/usdAmount'

import { getTwapTotalAmount } from 'common/utils/twapOrderAmounts'

import { dcaDraftAtom, type DcaDraft, type DcaReview } from '../state/dcaDraft.atoms'
import { getDcaDefaultLimit, getDcaMinimumPerTrade, getDcaPriceSide, parseDcaPrice } from '../utils/dcaPriceLimit.utils'
import { buildDcaSchedule, DCA_CADENCES, getDcaTradeCount, type DcaScheduleInput } from '../utils/dcaSchedule.utils'

interface DcaPriceDetails {
  side: 'cap' | 'floor'
  pricePreset: number | 'custom'
  limit: DcaDraft['limit']
  price: Fraction | undefined
  minimum: CurrencyAmount<Token> | undefined
  marketPrice: Fraction | undefined
}

interface DcaSetup extends DcaTiming, DcaPriceDetails {
  validation: TradeFormValidation | null
  pair: string
  review: DcaReview | undefined
  funded: bigint | undefined
  sellToken: Token | undefined
  buyToken: Token | undefined
  nativeSell: boolean
  quote: ReturnType<typeof useGetReceiveAmountInfo>
}

interface DcaTiming {
  interval: number
  tradePresets: number[]
  tradeCount: number
  widgetDeadline: number | undefined
  schedule: ReturnType<typeof buildDcaSchedule> | undefined
  startInPast: boolean
}

export function useDcaDerivedState(state: AdvancedOrdersDerivedState, isDca: boolean): AdvancedOrdersDerivedState {
  const draft = useAtomValue(dcaDraftAtom)
  const deadline = useInjectedWidgetDeadline(TradeType.ADVANCED)
  const tradeCount = getDcaTradeCount(draft, deadline)
  return useMemo(() => {
    if (!isDca) return state

    const { inputCurrencyAmount: sellAmountPerTrade, inputCurrencyFiatAmount: sellFiatAmountPerTrade } = state
    if (sellAmountPerTrade && getIsNativeToken(sellAmountPerTrade.currency)) {
      return { ...state, dca: { tradeCount, sellAmountPerTrade, sellFiatAmountPerTrade } }
    }

    const total = sellAmountPerTrade ? getTwapTotalAmount(sellAmountPerTrade, tradeCount) : undefined
    return {
      ...state,
      inputCurrencyAmount: total ?? null,
      inputCurrencyFiatAmount: total ? (sellFiatAmountPerTrade?.multiply(tradeCount) ?? null) : null,
      dca: { tradeCount, sellAmountPerTrade, sellFiatAmountPerTrade },
    }
  }, [isDca, state, tradeCount])
}

export function useDcaSetup(): DcaSetup {
  const draft = useAtomValue(dcaDraftAtom)
  const { account } = useWalletInfo()
  const nowSeconds = Math.floor(useMachineTimeMs(1000) / 1000)
  const { showRecipient } = useAtomValue(advancedOrdersSettingsAtom)
  const {
    inputCurrency,
    outputCurrency,
    outputCurrencyAmount,
    inputCurrencyBalance,
    recipient,
    recipientAddress,
    dca,
  } = useAdvancedOrdersDerivedState()
  const currentAmounts = useCurrentDcaQuote()
  const { sellToken, buyToken, pair, nativeSell } = getDcaPair(inputCurrency, outputCurrency)
  const sellPerTrade = getTokenAmount(sellToken, dca?.sellAmountPerTrade)
  const quotedRate = getQuotedMarketRate(currentAmounts?.beforeAllFees, sellPerTrade, buyToken)
  const marketRate = useDcaMarketRate(sellToken, buyToken) ?? quotedRate
  const deadline = useInjectedWidgetDeadline(TradeType.ADVANCED)
  const timing = getDcaTiming(draft, sellPerTrade, nowSeconds, deadline)
  const validation = useDcaValidation()
  const destination = getDcaDestination(showRecipient && recipient ? recipient : account, recipientAddress)
  const priceDetails = getDcaPriceDetails(
    draft,
    { pair, sellToken, buyToken, tradeCount: timing.tradeCount },
    sellPerTrade,
    marketRate,
  )

  const funded = getFundedTrades(inputCurrencyBalance, sellPerTrade)
  const review =
    outputCurrencyAmount && currentAmounts?.isSell && quotedRate
      ? getReview(timing, priceDetails, destination, {
          quote: currentAmounts,
          cadence: draft.cadence,
          balance: getTokenAmount(sellToken, inputCurrencyBalance),
          funded,
        })
      : undefined

  return {
    ...timing,
    ...priceDetails,
    pair,
    sellToken,
    buyToken,
    nativeSell,
    funded,
    review,
    validation,
    quote: currentAmounts,
  }
}

function getDcaDestination(
  recipient: string | null | undefined,
  resolved: string | null | undefined,
): { recipient: string; receiver: string } | undefined {
  if (!recipient) return undefined
  const receiver = isAddress(recipient) ? recipient : resolved
  if (!receiver || !isAddress(receiver) || areAddressesEqual(receiver, zeroAddress)) return undefined
  return { recipient, receiver }
}

function getDcaPair(
  input: Currency | null | undefined,
  output: Currency | null | undefined,
): Pick<DcaSetup, 'sellToken' | 'buyToken' | 'pair' | 'nativeSell'> {
  const sellToken = input instanceof Token ? input : undefined
  const buyToken = output instanceof Token ? output : undefined
  const pair = sellToken && buyToken ? [sellToken.chainId, sellToken.address, buyToken.address].join(':') : ''
  return { sellToken, buyToken, pair, nativeSell: input ? getIsNativeToken(input) : false }
}

function getDcaPriceDetails(
  draft: DcaDraft,
  { pair, sellToken, buyToken, tradeCount }: Pick<DcaSetup, 'pair' | 'sellToken' | 'buyToken' | 'tradeCount'>,
  sellPerTrade: CurrencyAmount<Token> | undefined,
  rate: Fraction | undefined,
): DcaPriceDetails {
  const limit = draft.limit?.pair === pair ? draft.limit : null
  const side = limit?.side ?? getDcaPriceSide(sellToken, buyToken, rate)
  const marketPrice = side === 'cap' ? rate?.invert() : rate
  const { pricePreset, price } = getLimitPrice(
    limit,
    marketPrice,
    side,
    getDcaDefaultLimit(side, draft.cadence, tradeCount),
  )
  const minimum =
    sellPerTrade && buyToken && price ? getDcaMinimumPerTrade(sellPerTrade, buyToken, { side, price }) : undefined
  return { side, limit, pricePreset, price, minimum, marketPrice }
}

function getDcaTiming(
  draft: DcaDraft,
  sellPerTrade: CurrencyAmount<Token> | undefined,
  nowSeconds: number,
  widgetDeadline: number | undefined,
): DcaTiming {
  const { interval, tradePresets } = DCA_CADENCES[draft.cadence]
  const tradeCount = getDcaTradeCount(draft, widgetDeadline)
  const start = getPreviewStart(widgetDeadline === undefined ? draft.startsAt : '', nowSeconds)
  const startInPast = start.kind === 'scheduled' && start.timestampSeconds <= nowSeconds
  const schedule = sellPerTrade
    ? buildDcaSchedule({
        sellPerTrade,
        tradeCount,
        intervalMs: interval,
        start,
      })
    : undefined
  return {
    interval,
    tradePresets,
    tradeCount,
    widgetDeadline,
    schedule,
    startInPast,
  }
}

function getFundedTrades(
  balance: CurrencyAmount<Currency> | null | undefined,
  sellPerTrade: CurrencyAmount<Token> | undefined,
): bigint | undefined {
  if (!balance || !sellPerTrade?.greaterThan(0n) || !balance.currency.equals(sellPerTrade.currency)) return undefined
  return balance.divide(sellPerTrade).quotient
}

function getLimitPrice(
  limit: DcaDraft['limit'],
  marketPrice: Fraction | undefined,
  side: DcaPriceDetails['side'],
  defaultLimit: number,
): Pick<DcaPriceDetails, 'pricePreset' | 'price'> {
  if (limit && limit.preset === undefined) return { pricePreset: 'custom', price: parseDcaPrice(limit.value) }
  const pricePreset = limit?.preset ?? defaultLimit
  const factor = side === 'floor' ? 100 - pricePreset : 100 + pricePreset
  return { pricePreset, price: marketPrice?.multiply(factor).divide(100) }
}

function getPreviewStart(startsAt: string, nowSeconds: number): DcaScheduleInput['start'] {
  if (startsAt) return { kind: 'scheduled', timestampSeconds: Date.parse(startsAt) / 1000 }
  return { kind: 'now', timestampSeconds: nowSeconds }
}

function getQuotedMarketRate(
  amounts: { sellAmount: CurrencyAmount<Currency>; buyAmount: CurrencyAmount<Currency> } | undefined,
  sellPerTrade: CurrencyAmount<Token> | undefined,
  buyToken: Token | undefined,
): Fraction | undefined {
  if (!amounts || !sellPerTrade || !buyToken) return undefined
  const { sellAmount, buyAmount } = amounts
  if (!sellAmount.currency.equals(sellPerTrade.currency) || !buyAmount.currency.equals(buyToken)) return undefined
  if (!sellAmount.equalTo(sellPerTrade) || !sellAmount.greaterThan(0n) || !buyAmount.greaterThan(0n)) return undefined
  const price = new Price({ baseAmount: sellAmount, quoteAmount: buyAmount })
  return FractionUtils.fromPrice(price)
}

function getReview(
  timing: DcaTiming,
  { price, marketPrice, minimum, side }: DcaPriceDetails,
  destination: ReturnType<typeof getDcaDestination>,
  details: {
    quote: DcaReview['quote']
    cadence: DcaDraft['cadence']
    balance: CurrencyAmount<Token> | undefined
    funded: bigint | undefined
  },
): DcaSetup['review'] {
  const { schedule, startInPast } = timing
  if (!schedule || 'error' in schedule || startInPast || !destination) return undefined
  if (!minimum || !price || !marketPrice) return undefined
  const { orderFields } = schedule
  const buyAmount = safeFromRawAmount(minimum.currency, minimum.quotient * BigInt(orderFields.numOfParts))
  if (!buyAmount) return undefined

  return {
    ...details,
    marketPrice,
    price,
    side,
    recipient: destination.recipient,
    schedule,
    minimumPerTrade: minimum,
    order: { ...orderFields, buyAmount, receiver: destination.receiver },
  }
}

function getTokenAmount(
  token: Token | undefined,
  amount: CurrencyAmount<Currency> | null | undefined,
): CurrencyAmount<Token> | undefined {
  if (!token || !amount?.currency.equals(token)) return undefined
  return CurrencyAmount.fromFractionalAmount(token, amount.numerator, amount.denominator)
}

function useCurrentDcaQuote(): ReturnType<typeof useGetReceiveAmountInfo> {
  const { hasParamsChanged, isQuoteOutdated, error } = useTradeQuote()
  const amounts = useGetReceiveAmountInfo()
  return hasParamsChanged || isQuoteOutdated || error ? null : amounts
}

function useDcaMarketRate(sellToken: Token | undefined, buyToken: Token | undefined): Fraction | undefined {
  const sellUsdPrice = useUsdPrice(sellToken)?.price
  const buyUsdPrice = useUsdPrice(buyToken)?.price
  if (!sellUsdPrice?.greaterThan(0) || !buyUsdPrice?.greaterThan(0)) return undefined

  return FractionUtils.fromPrice(sellUsdPrice).divide(FractionUtils.fromPrice(buyUsdPrice))
}

function useDcaValidation(): TradeFormValidation | null {
  const validations = useGetTradeFormValidations()
  return (
    validations?.find(
      (value) =>
        value !== TradeFormValidation.BalanceInsufficient &&
        value !== TradeFormValidation.ApproveRequired &&
        value !== TradeFormValidation.ApproveAndSwapInBundle,
    ) ?? null
  )
}
