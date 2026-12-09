import { USDC_MAINNET, WETH_MAINNET } from '@cowprotocol/common-const'
import { formatFiatAmount, formatTokenAmount } from '@cowprotocol/common-utils'
import { CurrencyAmount } from '@cowprotocol/currency'
import { getTokenAmountTitle } from '@cowprotocol/ui'

import { buildWaitAndSaveOutcome, formatGainFiat } from './buildWaitAndSaveOutcome.utils'

import type { PositiveAloneGain } from './deriveWaitAndSaveCompetition.utils'

const GAIN: PositiveAloneGain = {
  bestAloneBuyAmount: 1_000000n,
  gainAmount: 50_000n,
  gainPercent: 5,
  winningBuyAmount: 1_050000n,
}

const FEE_AMOUNT = CurrencyAmount.fromRawAmount(USDC_MAINNET, 250000n)
const FEE_FIAT = CurrencyAmount.fromRawAmount(USDC_MAINNET, 300000n)
const GAIN_FIAT = CurrencyAmount.fromRawAmount(USDC_MAINNET, 4_500000n)

describe('formatGainFiat', () => {
  it('prefixes a formatted fiat amount', () => {
    const amount = CurrencyAmount.fromRawAmount(USDC_MAINNET, 4_500000n)

    expect(formatGainFiat(amount)).toBe(`$${formatFiatAmount(amount)}`)
  })

  it('uses the less-than prefix when a positive amount rounds below one cent', () => {
    expect(formatGainFiat(CurrencyAmount.fromRawAmount(USDC_MAINNET, 1n))).toBe('<$0.01')
  })

  it('returns an empty string when there is no fiat amount', () => {
    expect(formatGainFiat(null)).toBe('')
    expect(formatGainFiat(CurrencyAmount.fromRawAmount(USDC_MAINNET, 0n))).toBe('')
  })
})

describe('buildWaitAndSaveOutcome', () => {
  it('builds the comparison card from the saved fee and the auction gain', () => {
    const gainAmount = CurrencyAmount.fromRawAmount(USDC_MAINNET, GAIN.gainAmount.toString())
    const outcome = buildWaitAndSaveOutcome({
      buyToken: USDC_MAINNET,
      fiatAmount: GAIN_FIAT,
      gain: GAIN,
      volumeFeeAmount: FEE_AMOUNT,
      volumeFeeFiatAmount: FEE_FIAT,
    })

    expect(outcome).toEqual({
      variant: 'withWaivedFeeAndCow',
      priceImprovement: formatGainFiat(GAIN_FIAT),
      priceImprovementTitle: getTokenAmountTitle({ amount: gainAmount, tokenSymbol: USDC_MAINNET }),
      totalSaved: formatGainFiat(GAIN_FIAT.add(FEE_FIAT)),
      totalSavedTitle: getTokenAmountTitle({ amount: gainAmount.add(FEE_AMOUNT), tokenSymbol: USDC_MAINNET }),
      volumeFeeSaved: formatGainFiat(FEE_FIAT),
      volumeFeeSavedTitle: getTokenAmountTitle({ amount: FEE_AMOUNT, tokenSymbol: USDC_MAINNET }),
    })
  })

  it('keeps the fee tooltip in the fee token when that token is not the buy token', () => {
    const feeAmount = CurrencyAmount.fromRawAmount(WETH_MAINNET, 10n ** 15n)
    const outcome = buildWaitAndSaveOutcome({
      buyToken: USDC_MAINNET,
      fiatAmount: GAIN_FIAT,
      gain: GAIN,
      volumeFeeAmount: feeAmount,
      volumeFeeFiatAmount: FEE_FIAT,
    })

    expect(outcome).toMatchObject({
      variant: 'withWaivedFeeAndCow',
      totalSaved: formatGainFiat(GAIN_FIAT.add(FEE_FIAT)),
      volumeFeeSaved: formatGainFiat(FEE_FIAT),
      volumeFeeSavedTitle: getTokenAmountTitle({ amount: feeAmount, tokenSymbol: WETH_MAINNET }),
    })
    expect(outcome && 'totalSavedTitle' in outcome).toBe(false)
  })

  it('uses token amounts when fiat conversion is unavailable', () => {
    const feeAmount = CurrencyAmount.fromRawAmount(WETH_MAINNET, 10n ** 15n)
    const gainAmount = CurrencyAmount.fromRawAmount(WETH_MAINNET, GAIN.gainAmount.toString())
    const outcome = buildWaitAndSaveOutcome({
      buyToken: WETH_MAINNET,
      fiatAmount: null,
      gain: GAIN,
      volumeFeeAmount: feeAmount,
      volumeFeeFiatAmount: null,
    })

    expect(outcome).toEqual({
      variant: 'withWaivedFeeAndCow',
      priceImprovement: `${formatTokenAmount(gainAmount)} WETH`,
      totalSaved: `${formatTokenAmount(gainAmount.add(feeAmount))} WETH`,
      volumeFeeSaved: `${formatTokenAmount(feeAmount)} WETH`,
    })
  })

  it('builds the large comparison card when only a gain is available', () => {
    const outcome = buildWaitAndSaveOutcome({
      buyToken: WETH_MAINNET,
      fiatAmount: CurrencyAmount.fromRawAmount(USDC_MAINNET, 1n),
      gain: {
        bestAloneBuyAmount: 0n,
        gainAmount: 1n,
        gainPercent: undefined,
        winningBuyAmount: 1n,
      },
    })

    expect(outcome).toEqual({
      variant: 'withCow',
      gainAmount: formatTokenAmount(CurrencyAmount.fromRawAmount(WETH_MAINNET, 1n)),
      tokenSymbol: 'WETH',
    })
  })

  it('does not invent a volume fee when none was saved', () => {
    const outcome = buildWaitAndSaveOutcome({
      buyToken: USDC_MAINNET,
      fiatAmount: GAIN_FIAT,
      gain: GAIN,
      volumeFeeAmount: CurrencyAmount.fromRawAmount(USDC_MAINNET, 0n),
    })

    expect(outcome).toEqual({
      variant: 'withCow',
      gainAmount: formatTokenAmount(CurrencyAmount.fromRawAmount(USDC_MAINNET, GAIN.gainAmount)),
      tokenSymbol: USDC_MAINNET.symbol,
    })
  })

  it('builds the compact fee-waiver banner from the saved fee', () => {
    const outcome = buildWaitAndSaveOutcome({
      buyToken: USDC_MAINNET,
      fiatAmount: null,
      gain: undefined,
      volumeFeeAmount: FEE_AMOUNT,
      volumeFeeFiatAmount: FEE_FIAT,
    })

    expect(outcome).toEqual({
      variant: 'withWaivedFee',
      volumeFeeSavedFiat: formatGainFiat(FEE_FIAT),
    })
  })

  it('shows the fee token amount when its fiat price is unavailable', () => {
    const outcome = buildWaitAndSaveOutcome({
      buyToken: WETH_MAINNET,
      fiatAmount: null,
      gain: undefined,
      volumeFeeAmount: CurrencyAmount.fromRawAmount(WETH_MAINNET, 10n ** 15n),
    })

    expect(outcome).toEqual({
      variant: 'withWaivedFee',
      volumeFeeSavedFiat: `${formatTokenAmount(CurrencyAmount.fromRawAmount(WETH_MAINNET, 10n ** 15n))} WETH`,
    })
  })

  it('returns undefined when neither a gain nor a waived fee is available', () => {
    expect(
      buildWaitAndSaveOutcome({
        buyToken: USDC_MAINNET,
        fiatAmount: null,
        gain: undefined,
      }),
    ).toBeUndefined()
  })
})
