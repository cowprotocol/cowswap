import { isAddress, zeroAddress } from 'viem'

import { areAddressesEqual } from '@cowprotocol/cow-sdk'

import type { TwapOrderTerms } from 'modules/twap'

import { getTwapTotalAmount } from 'common/utils/twapOrderAmounts'

import type { DcaPriceDetails } from './dcaPriceDetails.utils'
import type { DcaTiming } from './dcaTiming.utils'
import type { DcaReview } from '../state/dcaReview.atoms'

interface DcaDestination {
  recipient: string
  receiver: string
}

export function getDcaDestination(
  recipient: string | null | undefined,
  resolved: string | null | undefined,
): DcaDestination | undefined {
  if (!recipient) return undefined
  const receiver = isAddress(recipient) ? recipient : resolved
  if (!receiver || !isAddress(receiver) || areAddressesEqual(receiver, zeroAddress)) return undefined
  return { recipient, receiver }
}

export function getDcaReview(
  timing: DcaTiming,
  { worstAcceptedPrice, marketPrice, minPartLimit, priceProtectionKind }: DcaPriceDetails,
  destination: DcaDestination | undefined,
  details: Pick<DcaReview, 'quote' | 'cadence' | 'balance' | 'fundedParts'>,
): DcaReview | undefined {
  const { schedule, isStartTooEarly } = timing
  if (!schedule || 'error' in schedule || isStartTooEarly || !destination) return undefined
  if (!minPartLimit || !worstAcceptedPrice || !marketPrice) return undefined
  const { orderFields } = schedule
  const buyAmount = getTwapTotalAmount(minPartLimit, orderFields.numOfParts)
  if (!buyAmount) return undefined

  return {
    ...details,
    marketPrice,
    worstAcceptedPrice,
    priceProtectionKind,
    recipient: destination.recipient,
    schedule,
    minPartLimit,
    order: { ...orderFields, buyAmount, receiver: destination.receiver },
  }
}

export function hasSameOrderTerms(order: TwapOrderTerms, latest: TwapOrderTerms): boolean {
  return (
    areAddressesEqual(order.receiver, latest.receiver) &&
    order.startTime === latest.startTime &&
    order.timeInterval === latest.timeInterval &&
    order.numOfParts === latest.numOfParts &&
    order.span === latest.span &&
    order.sellAmount.currency.equals(latest.sellAmount.currency) &&
    order.sellAmount.equalTo(latest.sellAmount) &&
    order.buyAmount.currency.equals(latest.buyAmount.currency) &&
    order.buyAmount.equalTo(latest.buyAmount)
  )
}
