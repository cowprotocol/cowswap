import { formatAmountWithPrecision } from '@cowprotocol/common-utils'
import { OrderKind, SupportedChainId, type OrderParameters } from '@cowprotocol/cow-sdk'
import { CurrencyAmount, Fraction, Percent, Token } from '@cowprotocol/currency'

import { PROTOCOL_FEE_SCALE } from 'common/constants/common'

import { getProtocolFeeAmountForBps, getProtocolFeeDisplayAmount } from './getProtocolFeeDisplayAmount'
import { getReceiveAmountInfo } from './getReceiveAmountInfo'

import type { ReceiveAmountInfo } from '../types'

const SELL_TOKEN = new Token(SupportedChainId.MAINNET, '0x0000000000000000000000000000000000000001', 18, 'SELL')
const BUY_TOKEN = new Token(SupportedChainId.MAINNET, '0x0000000000000000000000000000000000000002', 6, 'BUY')

const PROTOCOL_FEE_BPS = 2

function buildReceiveAmountInfo(orderParams: Partial<OrderParameters>, protocolFeeBps: number): ReceiveAmountInfo {
  return getReceiveAmountInfo({
    orderParams: { feeAmount: '0', ...orderParams } as OrderParameters,
    inputCurrency: SELL_TOKEN,
    outputCurrency: BUY_TOKEN,
    slippagePercent: new Percent(50, 10_000),
    partnerFeeBps: 0,
    protocolFeeBps,
  })
}

describe('getProtocolFeeDisplayAmount', () => {
  it('keeps a sub-atom sell order fee above zero', () => {
    const info = buildReceiveAmountInfo(
      { kind: OrderKind.SELL, sellAmount: '100000000000000000000', buyAmount: '1600' },
      PROTOCOL_FEE_BPS,
    )
    const amount = getProtocolFeeDisplayAmount(info)

    expect(info.costs.protocolFee?.amount.equalTo(0)).toBe(true)
    expect(amount?.currency).toBe(BUY_TOKEN)
    expect(amount?.greaterThan(0)).toBe(true)
    expect(formatAmountWithPrecision(amount, 6)).toBe('< 0.000001')
  })

  it('keeps a sub-atom buy order fee above zero', () => {
    const info = buildReceiveAmountInfo(
      { kind: OrderKind.BUY, sellAmount: '1600', buyAmount: '1600' },
      PROTOCOL_FEE_BPS,
    )
    const amount = getProtocolFeeDisplayAmount(info)

    expect(info.costs.protocolFee?.amount.equalTo(0)).toBe(true)
    expect(amount?.currency).toBe(SELL_TOKEN)
    expect(amount?.greaterThan(0)).toBe(true)
    expect(formatAmountWithPrecision(amount, 18)).toBe('< 0.000000000000000001')
  })

  it('returns the SDK amount when it is at least one atom', () => {
    const info = buildReceiveAmountInfo(
      { kind: OrderKind.SELL, sellAmount: '100000000000000000000', buyAmount: '16000000' },
      PROTOCOL_FEE_BPS,
    )

    expect(getProtocolFeeDisplayAmount(info)).toBe(info.costs.protocolFee?.amount)
  })

  it('returns zero when there is no protocol fee', () => {
    const info = buildReceiveAmountInfo(
      { kind: OrderKind.SELL, sellAmount: '100000000000000000000', buyAmount: '1600' },
      0,
    )

    expect(getProtocolFeeDisplayAmount(info)?.equalTo(0)).toBe(true)
  })

  it('prices a missing rate from a rate seen while Wait & Save was off', () => {
    const info = buildReceiveAmountInfo(
      { kind: OrderKind.SELL, sellAmount: '100000000000000000000', buyAmount: '16000000' },
      0,
    )

    const amount = getProtocolFeeAmountForBps(info, PROTOCOL_FEE_BPS)

    expect(amount?.currency).toBe(BUY_TOKEN)
    expect(amount?.greaterThan(0)).toBe(true)
  })

  it('prices a fractional sell rate from the buy amount', () => {
    const info = buildReceiveAmountInfo(
      { kind: OrderKind.SELL, sellAmount: '100000000000000000000', buyAmount: '100000000' },
      0,
    )
    const bpsScaled = Math.round(0.3 * PROTOCOL_FEE_SCALE)
    const expected = info.afterNetworkCosts.buyAmount.multiply(new Fraction(bpsScaled, 10_000 * PROTOCOL_FEE_SCALE))

    expect(getProtocolFeeAmountForBps(info, 0.3)?.equalTo(expected)).toBe(true)
  })

  it('prices a buy rate from the sell amount after network costs', () => {
    const info = buildReceiveAmountInfo(
      { kind: OrderKind.BUY, sellAmount: '1000000000000000000', buyAmount: '16000000', feeAmount: '1000000000000000' },
      0,
    )
    const bpsScaled = PROTOCOL_FEE_BPS * PROTOCOL_FEE_SCALE
    const base = info.beforeNetworkCosts.sellAmount.add(info.costs.networkFee.amountInSellCurrency)
    const expected = base.multiply(new Fraction(bpsScaled, 10_000 * PROTOCOL_FEE_SCALE))

    expect(info.afterNetworkCosts.sellAmount.equalTo(base)).toBe(true)
    expect(getProtocolFeeAmountForBps(info, PROTOCOL_FEE_BPS)?.equalTo(expected)).toBe(true)
  })

  it('prices a sub-atom fee from a cached rate', () => {
    const info = buildReceiveAmountInfo(
      { kind: OrderKind.SELL, sellAmount: '100000000000000000000', buyAmount: '1600' },
      0,
    )

    const amount = getProtocolFeeAmountForBps(info, PROTOCOL_FEE_BPS)

    expect(amount?.greaterThan(0)).toBe(true)
    expect(formatAmountWithPrecision(amount, 6)).toBe('< 0.000001')
  })
})

// Orders from the SDK's getProtocolFeeAmount tests. Amounts already include the fee.
const SDK_SELL_ORDER = {
  kind: OrderKind.SELL,
  sellAmount: '156144455961718918',
  feeAmount: '3855544038281082',
  buyAmount: '18632013982',
}

const SDK_BUY_ORDER = {
  kind: OrderKind.BUY,
  sellAmount: '168970833896526983',
  feeAmount: '2947344072902629',
  buyAmount: '2000000000',
}

describe('waived fee against the charged quote', () => {
  it.each<[string, typeof SDK_SELL_ORDER, number, bigint]>([
    ['sell order at 20 bps', SDK_SELL_ORDER, 20, 37_338_705n],
    ['sell order at 0.003 bps', SDK_SELL_ORDER, 0.003, 5_589n],
    ['buy order at 20 bps', SDK_BUY_ORDER, 20, 343_150_055_827_204n],
    ['buy order at 0.00071 bps', SDK_BUY_ORDER, 0.00071, 12_206_189_769n],
  ])('%s stays within one atom of the SDK fee', (_label, order, bps, sdkFeeAtoms) => {
    const chargedQuote = buildReceiveAmountInfo(order, bps)
    const chargedFee = getProtocolFeeDisplayAmount(chargedQuote)

    if (!chargedFee) throw new Error('missing charged protocol fee')

    expect(chargedFee.quotient).toBe(sdkFeeAtoms)

    const waivedOrder =
      order.kind === OrderKind.SELL
        ? { ...order, buyAmount: (BigInt(order.buyAmount) + sdkFeeAtoms).toString() }
        : { ...order, sellAmount: (BigInt(order.sellAmount) - sdkFeeAtoms).toString() }
    const waivedFee = getProtocolFeeAmountForBps(buildReceiveAmountInfo(waivedOrder, 0), bps)

    if (!waivedFee) throw new Error('missing waived protocol fee')

    const gap = chargedFee.greaterThan(waivedFee) ? chargedFee.subtract(waivedFee) : waivedFee.subtract(chargedFee)

    expect(waivedFee.currency).toBe(chargedFee.currency)
    expect(gap.lessThan(CurrencyAmount.fromRawAmount(chargedFee.currency, 1n))).toBe(true)
  })
})
