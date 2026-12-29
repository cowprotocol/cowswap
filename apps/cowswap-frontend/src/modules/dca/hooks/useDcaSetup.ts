import { useAtomValue } from 'jotai'

import { useMachineTimeMs } from '@cowprotocol/common-hooks'
import { getIsNativeToken } from '@cowprotocol/common-utils'
import { CurrencyAmount, Token, type Currency } from '@cowprotocol/currency'
import { useWalletInfo } from '@cowprotocol/wallet'
import { TradeType } from '@cowprotocol/widget-lib'

import { advancedOrdersSettingsAtom, useAdvancedOrdersDerivedState } from 'modules/advancedOrders'
import { useInjectedWidgetDeadline } from 'modules/injectedWidget'
import type { ReceiveAmountInfo } from 'modules/trade'
import { TradeFormValidation, useGetTradeFormValidations } from 'modules/tradeFormValidation'

import { useDcaQuote } from './useDcaQuote'

import { dcaDraftAtom, type DcaReview } from '../state/dcaDraft.atoms'
import { getDcaPriceDetails, type DcaPriceDetails } from '../utils/dcaPriceDetails.utils'
import { getDcaDestination, getDcaReview } from '../utils/dcaReview.utils'
import { getDcaTiming, type DcaTiming } from '../utils/dcaTiming.utils'

export interface DcaSetup extends DcaTiming, DcaPriceDetails {
  validation: TradeFormValidation | null
  pair: string
  review: DcaReview | undefined
  funded: bigint | undefined
  sellToken: Token | undefined
  buyToken: Token | undefined
  nativeSell: boolean
  quote: ReceiveAmountInfo | null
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
  const { sellToken, buyToken, pair, nativeSell } = getDcaPair(inputCurrency, outputCurrency)
  const sellPerTrade = getTokenAmount(sellToken, dca?.sellAmountPerTrade)
  const { quote, marketRate, hasMatchingQuote } = useDcaQuote(sellPerTrade, sellToken, buyToken)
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
    outputCurrencyAmount && quote && hasMatchingQuote
      ? getDcaReview(timing, priceDetails, destination, {
          quote,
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
    quote,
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

function getFundedTrades(
  balance: CurrencyAmount<Currency> | null | undefined,
  sellPerTrade: CurrencyAmount<Token> | undefined,
): bigint | undefined {
  if (!balance || !sellPerTrade?.greaterThan(0n) || !balance.currency.equals(sellPerTrade.currency)) return undefined
  return balance.divide(sellPerTrade).quotient
}

function getTokenAmount(
  token: Token | undefined,
  amount: CurrencyAmount<Currency> | null | undefined,
): CurrencyAmount<Token> | undefined {
  if (!token || !amount?.currency.equals(token)) return undefined
  return CurrencyAmount.fromFractionalAmount(token, amount.numerator, amount.denominator)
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
