import { useAtomValue } from 'jotai'

import { isAddress } from 'viem'
import { useBlock } from 'wagmi'

import { FractionUtils, getIsNativeToken } from '@cowprotocol/common-utils'
import { CurrencyAmount, Fraction, Price, Token, type Currency } from '@cowprotocol/currency'
import { useWalletInfo } from '@cowprotocol/wallet'

import { advancedOrdersSettingsAtom, useAdvancedOrdersDerivedState } from 'modules/advancedOrders'
import { useGetReceiveAmountInfo } from 'modules/trade'
import { useTradeQuote } from 'modules/tradeQuote'

import { dcaDraftAtom, type DcaDraft } from '../state/dcaDraft.atoms'
import { getDcaMinimumPerTrade } from '../utils/dcaPriceLimit.utils'
import { buildDcaReview } from '../utils/dcaReview.utils'
import { buildDcaSchedule, DCA_CADENCES, type DcaScheduleInput } from '../utils/dcaSchedule.utils'

interface DcaPriceDetails {
  limit: DcaDraft['limit']
  price: Fraction | undefined
  minimum: CurrencyAmount<Token> | undefined
  marketPrice: Fraction | undefined
}

interface DcaSetup extends DcaTiming, DcaPriceDetails {
  pair: string
  review: ReturnType<typeof buildDcaReview>
  funded: bigint | undefined
  sellToken: Token | undefined
  buyToken: Token | undefined
  nativeSell: boolean
  costs: NonNullable<ReturnType<typeof useGetReceiveAmountInfo>>['costs'] | undefined
}

interface DcaTiming {
  interval: number
  tradePresets: number[]
  tradeCount: number | undefined
  schedule: ReturnType<typeof buildDcaSchedule> | undefined
  startInPast: boolean
}

export function useDcaSetup(): DcaSetup {
  const draft = useAtomValue(dcaDraftAtom)
  const { account, chainId } = useWalletInfo()
  const { data: block } = useBlock({ chainId, watch: true })
  const { showRecipient } = useAtomValue(advancedOrdersSettingsAtom)
  const { inputCurrency, outputCurrency, inputCurrencyAmount, inputCurrencyBalance, recipient, recipientAddress } =
    useAdvancedOrdersDerivedState()
  const quote = useTradeQuote()
  const amounts = useGetReceiveAmountInfo()
  const { sellToken, buyToken, pair, nativeSell } = getDcaPair(inputCurrency, outputCurrency)
  const sellPerTrade = getTokenAmount(sellToken, inputCurrencyAmount)
  const timing = getDcaTiming(draft, sellPerTrade, block?.timestamp)
  const receiver = showRecipient && recipient ? recipientAddress || recipient : account
  const currentAmounts = quote.hasParamsChanged || quote.isQuoteOutdated ? null : amounts
  const priceDetails = getDcaPriceDetails(draft.limit, pair, sellPerTrade, buyToken, currentAmounts?.beforeAllFees)

  return {
    ...timing,
    ...priceDetails,
    pair,
    sellToken,
    buyToken,
    nativeSell,
    funded: getFundedTrades(inputCurrencyBalance, sellPerTrade),
    review: getReview(timing, priceDetails.minimum, receiver, nativeSell),
    costs: currentAmounts?.costs,
  }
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
  draftLimit: DcaDraft['limit'],
  pair: string,
  sellPerTrade: CurrencyAmount<Token> | undefined,
  buyToken: Token | undefined,
  amounts: NonNullable<ReturnType<typeof useGetReceiveAmountInfo>>['beforeAllFees'] | undefined,
): DcaPriceDetails {
  const limit = draftLimit?.pair === pair ? draftLimit : null
  const side = limit?.side ?? 'cap'
  const marketPrice = getMarketPrice(amounts, side, sellPerTrade, buyToken)
  const price = getLimitPrice(limit, marketPrice)
  const minimum =
    sellPerTrade && buyToken && price ? getDcaMinimumPerTrade(sellPerTrade, buyToken, { side, price }) : undefined
  return { limit, price, minimum, marketPrice }
}

function getDcaTiming(
  draft: DcaDraft,
  sellPerTrade: CurrencyAmount<Token> | undefined,
  block: bigint | undefined,
): DcaTiming {
  const { interval, tradePresets } = DCA_CADENCES[draft.cadence]
  const tradeCount = getTradeCount(draft, tradePresets)
  const start = getPreviewStart(draft.startsAt, block)
  const startInPast = start?.kind === 'scheduled' && block !== undefined && start.timestampSeconds <= Number(block)
  const schedule =
    sellPerTrade && start && tradeCount !== undefined
      ? buildDcaSchedule({
          sellPerTrade,
          tradeCount,
          intervalMs: interval,
          start,
        })
      : undefined
  return { interval, tradePresets, tradeCount, schedule, startInPast: Boolean(startInPast) }
}

function getFundedTrades(
  balance: CurrencyAmount<Currency> | null | undefined,
  sellPerTrade: CurrencyAmount<Token> | undefined,
): bigint | undefined {
  if (!balance || !sellPerTrade?.greaterThan(0n) || !balance.currency.equals(sellPerTrade.currency)) return undefined
  return balance.divide(sellPerTrade).quotient
}

function getLimitPrice(limit: DcaDraft['limit'], marketPrice: Fraction | undefined): Fraction | undefined {
  if (limit && limit.preset === undefined) return parsePrice(limit.value)

  const percent = limit?.preset ?? 50
  const factor = limit?.side === 'floor' ? 100 - percent : 100 + percent
  return marketPrice?.multiply(factor).divide(100)
}

function getMarketPrice(
  amounts: { sellAmount: CurrencyAmount<Currency>; buyAmount: CurrencyAmount<Currency> } | undefined,
  side: 'cap' | 'floor',
  sellPerTrade: CurrencyAmount<Token> | undefined,
  buyToken: Token | undefined,
): Fraction | undefined {
  if (!amounts || !sellPerTrade || !buyToken) return undefined
  const { sellAmount, buyAmount } = amounts
  if (!sellAmount.currency.equals(sellPerTrade.currency) || !buyAmount.currency.equals(buyToken)) return undefined
  if (!sellAmount.greaterThan(0n) || !buyAmount.greaterThan(0n)) return undefined
  const price = new Price({ baseAmount: sellAmount, quoteAmount: buyAmount })
  return FractionUtils.fromPrice(side === 'cap' ? price.invert() : price)
}

function getPreviewStart(startsAt: string, block: bigint | undefined): DcaScheduleInput['start'] | undefined {
  if (startsAt) return { kind: 'scheduled', timestampSeconds: Date.parse(startsAt) / 1000 }
  return block === undefined ? undefined : { kind: 'now', timestampSeconds: Number(block) }
}

function getReview(
  timing: DcaTiming,
  minimum: CurrencyAmount<Token> | undefined,
  receiver: string | null | undefined,
  nativeSell: boolean,
): DcaSetup['review'] {
  const { schedule, startInPast } = timing
  if (!schedule || 'error' in schedule || !minimum || !receiver || !isAddress(receiver) || startInPast || nativeSell)
    return undefined
  return buildDcaReview(schedule, minimum, receiver)
}

function getTokenAmount(
  token: Token | undefined,
  amount: CurrencyAmount<Currency> | null | undefined,
): CurrencyAmount<Token> | undefined {
  if (!token || !amount?.currency.equals(token)) return undefined
  return CurrencyAmount.fromFractionalAmount(token, amount.numerator, amount.denominator)
}

function getTradeCount(draft: DcaDraft, tradePresets: number[]): number | undefined {
  if (draft.term === 'custom') return Number(draft.customUnits) / (draft.cadence === 'every2weeks' ? 2 : 1)
  return draft.term ?? tradePresets[draft.cadence === 'every1day' ? 2 : 0]
}

function parsePrice(value: string): Fraction | undefined {
  if (value.length > 100 || !/^\d*\.?\d+$/.test(value)) return undefined
  const [whole, fraction = ''] = value.split('.')
  return new Fraction(BigInt(whole + fraction), 10n ** BigInt(fraction.length))
}
