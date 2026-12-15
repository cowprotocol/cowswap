import { Currency, CurrencyAmount, Fraction } from '@cowprotocol/currency'

import { PROTOCOL_FEE_SCALE } from 'common/constants/common'

import { ReceiveAmountInfo } from '../types'

const ONE_HUNDRED_PERCENT_SCALED = 10_000 * PROTOCOL_FEE_SCALE

export function getProtocolFeeAmountForBps(
  receiveAmountInfo: ReceiveAmountInfo | null,
  bps: number,
): CurrencyAmount<Currency> | undefined {
  if (!receiveAmountInfo || bps <= 0) return undefined

  return protocolFeeOnPreFeeVolume(receiveAmountInfo, bps)
}

/**
 * The SDK floors the protocol fee to whole atoms, so a fee worth less than one atom comes back as 0
 * even though the order is charged a non-zero rate. This recomputes that fee without rounding,
 * so it can be displayed as "< 0.000001" instead of being mistaken for a free order.
 */
export function getProtocolFeeDisplayAmount(
  receiveAmountInfo: ReceiveAmountInfo | null,
): CurrencyAmount<Currency> | undefined {
  const protocolFee = receiveAmountInfo?.costs.protocolFee

  if (!receiveAmountInfo || !protocolFee) return undefined

  const { amount, bps } = protocolFee

  if (!amount.equalTo(0) || bps <= 0) return amount

  const baseAmount = feeVolume(receiveAmountInfo)

  if (!baseAmount.currency.equals(amount.currency)) return amount

  return getProtocolFeeIncludedInAmounts(receiveAmountInfo, bps)
}

/**
 * The fee contained in amounts that already carry it, recovered rather than charged again: the base
 * is the post-fee volume, so the rate applies to `bps / (10_000 -+ bps)` instead of `bps / 10_000`.
 * Same base and formula as the SDK's `getProtocolFeeAmount`, kept as a fraction so a fee worth less
 * than one atom survives instead of flooring to zero.
 */
export function getProtocolFeeIncludedInAmounts(
  receiveAmountInfo: ReceiveAmountInfo,
  bps: number,
): CurrencyAmount<Currency> | undefined {
  const baseAmount = feeVolume(receiveAmountInfo)
  const bpsScaled = Math.round(bps * PROTOCOL_FEE_SCALE)
  const denominator = receiveAmountInfo.isSell
    ? ONE_HUNDRED_PERCENT_SCALED - bpsScaled
    : ONE_HUNDRED_PERCENT_SCALED + bpsScaled

  if (denominator <= 0) return undefined

  return baseAmount.multiply(new Fraction(bpsScaled, denominator))
}

function feeVolume(receiveAmountInfo: ReceiveAmountInfo): CurrencyAmount<Currency> {
  const { isSell, afterNetworkCosts } = receiveAmountInfo

  return isSell ? afterNetworkCosts.buyAmount : afterNetworkCosts.sellAmount
}

// A waived quote's amount is the pre-fee volume. The orderbook charges volume * bps/10000 on it.
function protocolFeeOnPreFeeVolume(
  receiveAmountInfo: ReceiveAmountInfo,
  bps: number,
): CurrencyAmount<Currency> | undefined {
  const bpsScaled = Math.round(bps * PROTOCOL_FEE_SCALE)

  if (bpsScaled <= 0) return undefined

  return feeVolume(receiveAmountInfo).multiply(new Fraction(bpsScaled, ONE_HUNDRED_PERCENT_SCALED))
}
