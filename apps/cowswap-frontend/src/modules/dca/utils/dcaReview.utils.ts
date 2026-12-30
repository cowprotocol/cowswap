import { isAddress, zeroAddress } from 'viem'

import { areAddressesEqual } from '@cowprotocol/cow-sdk'
import { safeFromRawAmount, type CurrencyAmount, type Token } from '@cowprotocol/currency'

import type { DcaPriceDetails } from './dcaPriceDetails.utils'
import type { DcaTiming } from './dcaTiming.utils'
import type { DcaDraft, DcaReview } from '../state/dcaDraft.atoms'

export function getDcaDestination(
  recipient: string | null | undefined,
  resolved: string | null | undefined,
): { recipient: string; receiver: string } | undefined {
  if (!recipient) return undefined
  const receiver = isAddress(recipient) ? recipient : resolved
  if (!receiver || !isAddress(receiver) || areAddressesEqual(receiver, zeroAddress)) return undefined
  return { recipient, receiver }
}

export function getDcaReview(
  timing: DcaTiming,
  { price, marketPrice, minPartLimit, side }: DcaPriceDetails,
  destination: ReturnType<typeof getDcaDestination>,
  details: {
    quote: DcaReview['quote']
    cadence: DcaDraft['cadence']
    balance: CurrencyAmount<Token> | undefined
    fundedParts: bigint | undefined
  },
): DcaReview | undefined {
  const { schedule, startInPast } = timing
  if (!schedule || 'error' in schedule || startInPast || !destination) return undefined
  if (!minPartLimit || !price || !marketPrice) return undefined
  const { orderFields } = schedule
  const buyAmount = safeFromRawAmount(minPartLimit.currency, minPartLimit.quotient * BigInt(orderFields.numOfParts))
  if (!buyAmount) return undefined

  return {
    ...details,
    marketPrice,
    price,
    side,
    recipient: destination.recipient,
    schedule,
    minPartLimit,
    order: { ...orderFields, buyAmount, receiver: destination.receiver },
  }
}

export function isSameOrder(order: DcaReview['order'], latest: DcaReview['order']): boolean {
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
