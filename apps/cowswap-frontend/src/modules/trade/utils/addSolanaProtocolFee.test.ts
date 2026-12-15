import { OrderKind, SupportedChainId, type OrderParameters, type SolanaQuoteResponse } from '@cowprotocol/cow-sdk'
import { Percent, Token } from '@cowprotocol/currency'

import { getReceiveAmountInfo } from './getReceiveAmountInfo'

import type { ReceiveAmountInfo } from '../types'

const WSOL = new Token(SupportedChainId.SOLANA, 'So11111111111111111111111111111111111111112', 9, 'WSOL')
const APE = new Token(SupportedChainId.SOLANA, 'C1MHyoTJpRTeS9AQCyspNVu2EWAYCZwmJ1jNkEArFP1f', 9, 'APE')

const SELL_AMOUNT = '10000000'
const BUY_AMOUNT = '6175026740'
const PROTOCOL_FEE_BPS = 50

const ORDER_PARAMS = {
  kind: OrderKind.SELL,
  sellAmount: SELL_AMOUNT,
  buyAmount: BUY_AMOUNT,
  feeAmount: '0',
} as OrderParameters

describe('addSolanaProtocolFee', () => {
  // The quoted amount is already net of the fee, so 50 bps of the volume it came out of is
  // `6175026740 * 50 / (10000 - 50)`, not `* 50 / 10000`.
  it('recovers the fee a sell order already paid, in the buy token', () => {
    const { costs } = buildReceiveAmountInfo(ORDER_PARAMS, PROTOCOL_FEE_BPS)

    expect(costs.protocolFee?.bps).toBe(PROTOCOL_FEE_BPS)
    expect(costs.protocolFee?.amount.quotient).toBe(31030285n)
    expect(costs.protocolFee?.amount.currency).toBe(APE)
  })

  // A buy order has the fee added on top of what it pays, so the volume is the quoted amount minus it.
  it('recovers the fee a buy order already paid, in the sell token', () => {
    const { costs } = buildReceiveAmountInfo({ ...ORDER_PARAMS, kind: OrderKind.BUY }, PROTOCOL_FEE_BPS)

    expect(costs.protocolFee?.bps).toBe(PROTOCOL_FEE_BPS)
    expect(costs.protocolFee?.amount.quotient).toBe(49751n)
    expect(costs.protocolFee?.amount.currency).toBe(WSOL)
  })

  it('leaves every amount the quote reported untouched', () => {
    const withFee = buildReceiveAmountInfo(ORDER_PARAMS, PROTOCOL_FEE_BPS)
    const withoutFee = buildReceiveAmountInfo(ORDER_PARAMS, 0)

    expect(withFee.beforeAllFees.buyAmount.quotient).toBe(withoutFee.beforeAllFees.buyAmount.quotient)
    expect(withFee.afterNetworkCosts.buyAmount.quotient).toBe(withoutFee.afterNetworkCosts.buyAmount.quotient)
    expect(withFee.afterSlippage.buyAmount.quotient).toBe(withoutFee.afterSlippage.buyAmount.quotient)
    expect(withFee.amountsToSign.buyAmount.quotient).toBe(withoutFee.amountsToSign.buyAmount.quotient)
    expect(withFee.amountsToSign.sellAmount.quotient).toBe(withoutFee.amountsToSign.sellAmount.quotient)
  })

  // Flooring it would render as a free order rather than as "< 0.000001".
  it('keeps a fee worth less than one atom', () => {
    const { costs } = buildReceiveAmountInfo({ ...ORDER_PARAMS, buyAmount: '100' } as OrderParameters, 1)

    expect(costs.protocolFee?.amount.quotient).toBe(0n)
    expect(costs.protocolFee?.amount.equalTo(0)).toBe(false)
  })

  // The SDK reports its own zero, which is what keeps the row hidden.
  it.each([
    ['the quote reports no rate', undefined],
    ['nothing is charged', 0],
  ])('leaves the fee at zero when %s', (_, protocolFeeBps: number | undefined) => {
    const { costs } = buildReceiveAmountInfo(ORDER_PARAMS, protocolFeeBps)

    expect(costs.protocolFee?.bps).toBe(0)
    expect(costs.protocolFee?.amount.equalTo(0)).toBe(true)
  })
})

function buildReceiveAmountInfo(orderParams: OrderParameters, protocolFeeBps: number | undefined): ReceiveAmountInfo {
  const solanaQuoteResponse = { quote: { ...orderParams } } as SolanaQuoteResponse

  return getReceiveAmountInfo({
    orderParams,
    inputCurrency: WSOL,
    outputCurrency: APE,
    slippagePercent: new Percent(50, 10_000),
    partnerFeeBps: 0,
    protocolFeeBps,
    solanaQuoteResponse,
  })
}
