import { useAtomValue } from 'jotai'

import { useMachineTimeMs } from '@cowprotocol/common-hooks'
import type { Token } from '@cowprotocol/currency'
import { useWalletInfo } from '@cowprotocol/wallet'
import { TradeType } from '@cowprotocol/widget-lib'

import { advancedOrdersSettingsAtom, useAdvancedOrdersDerivedState } from 'modules/advancedOrders'
import { useInjectedWidgetDeadline } from 'modules/injectedWidget'
import type { ReceiveAmountInfo } from 'modules/trade'
import { TradeFormValidation, useGetTradeFormValidations } from 'modules/tradeFormValidation'

import { useDcaQuote } from './useDcaQuote'

import { dcaDraftAtom, type DcaReview } from '../state/dcaDraft.atoms'
import { dcaPairAtom, dcaSellPerTradeAtom, dcaFundedTradesAtom, getTokenAmount } from '../state/dcaOrder.atoms'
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
  const { outputCurrencyAmount, inputCurrencyBalance, recipient, recipientAddress } = useAdvancedOrdersDerivedState()
  const { sellToken, buyToken, pair, nativeSell } = useAtomValue(dcaPairAtom)
  const sellPerTrade = useAtomValue(dcaSellPerTradeAtom)
  const funded = useAtomValue(dcaFundedTradesAtom)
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
