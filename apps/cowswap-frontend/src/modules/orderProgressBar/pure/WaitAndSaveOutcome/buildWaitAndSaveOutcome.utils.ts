import { formatFiatAmount, formatTokenAmount } from '@cowprotocol/common-utils'
import { Currency, CurrencyAmount } from '@cowprotocol/currency'
import { getTokenAmountTitle } from '@cowprotocol/ui'

import type { PositiveAloneGain } from './deriveWaitAndSaveCompetition.utils'
import type { WaitAndSaveOutcomeProps } from './WaitAndSaveOutcome.pure'

type WaivedFeeAndCowOutcome = Extract<WaitAndSaveOutcomeProps, { variant: 'withWaivedFeeAndCow' }>
type WaivedFeeAndCowTitles = Partial<
  Pick<WaivedFeeAndCowOutcome, 'priceImprovementTitle' | 'totalSavedTitle' | 'volumeFeeSavedTitle'>
>

export function buildWaitAndSaveOutcome(params: {
  buyToken: Currency
  fiatAmount: CurrencyAmount<Currency> | null
  gain: PositiveAloneGain | undefined
  volumeFeeAmount?: CurrencyAmount<Currency>
  volumeFeeFiatAmount?: CurrencyAmount<Currency> | null
}): WaitAndSaveOutcomeProps | undefined {
  const { buyToken, fiatAmount, gain, volumeFeeAmount, volumeFeeFiatAmount } = params
  const volumeFeeSavedFiat = formatVolumeFeeLabel(volumeFeeAmount, volumeFeeFiatAmount)

  if (gain && volumeFeeSavedFiat && volumeFeeAmount) {
    return buildWaivedFeeAndCowOutcome(
      buyToken,
      fiatAmount,
      gain,
      volumeFeeAmount,
      volumeFeeFiatAmount,
      volumeFeeSavedFiat,
    )
  }

  if (gain) {
    return {
      variant: 'withCow',
      gainAmount: formatOutcomeAmount(buyToken, gain.gainAmount),
      tokenSymbol: buyToken.symbol ?? '',
    }
  }

  if (volumeFeeSavedFiat) {
    return {
      variant: 'withWaivedFee',
      volumeFeeSavedFiat,
    }
  }

  return undefined
}

export function formatGainFiat(amount: CurrencyAmount<Currency> | null): string {
  if (!amount || !amount.greaterThan(0)) return ''

  const centScale = Math.max(amount.currency.decimals - 2, 0)
  const oneCent = CurrencyAmount.fromRawAmount(amount.currency, (10n ** BigInt(centScale)).toString())
  if (amount.lessThan(oneCent)) return '<$0.01'

  const formatted = formatFiatAmount(amount)
  return formatted ? `$${formatted}` : ''
}

function buildWaivedFeeAndCowOutcome(
  buyToken: Currency,
  fiatAmount: CurrencyAmount<Currency> | null,
  gain: PositiveAloneGain,
  volumeFeeAmount: CurrencyAmount<Currency>,
  volumeFeeFiatAmount: CurrencyAmount<Currency> | null | undefined,
  volumeFeeSaved: string,
): WaivedFeeAndCowOutcome {
  const gainAmount = CurrencyAmount.fromRawAmount(buyToken, gain.gainAmount.toString())
  const gainTokenAmount = formatTokenAmount(gainAmount)
  const tokenSymbol = buyToken.symbol ?? ''
  const priceImprovementFiat = formatGainFiat(fiatAmount)
  const priceImprovement = formatSavedAmount(priceImprovementFiat, gainTokenAmount, tokenSymbol)
  const combinedFiat = formatCombinedFiat(fiatAmount, volumeFeeFiatAmount)
  const titles = savingsTitles({
    buyToken,
    combinedFiat,
    gainAmount,
    priceImprovementFiat,
    volumeFeeAmount,
    volumeFeeFiatAmount,
  })
  const totalSavedTokenAmount = volumeFeeAmount.currency.equals(buyToken)
    ? formatTokenAmount(gainAmount.add(volumeFeeAmount))
    : gainTokenAmount

  return {
    variant: 'withWaivedFeeAndCow',
    priceImprovement,
    totalSaved: combinedFiat || formatSavedAmount('', totalSavedTokenAmount, tokenSymbol),
    volumeFeeSaved,
    ...titles,
  }
}

function formatCombinedFiat(
  priceImprovement: CurrencyAmount<Currency> | null,
  volumeFeeFiat: CurrencyAmount<Currency> | null | undefined,
): string {
  if (
    !priceImprovement ||
    !volumeFeeFiat ||
    !priceImprovement.greaterThan(0) ||
    !volumeFeeFiat.greaterThan(0) ||
    !priceImprovement.currency.equals(volumeFeeFiat.currency)
  ) {
    return ''
  }

  return formatGainFiat(priceImprovement.add(volumeFeeFiat))
}

function formatOutcomeAmount(token: Currency, rawAmount: bigint): string {
  return formatTokenAmount(CurrencyAmount.fromRawAmount(token, rawAmount.toString()))
}

function formatSavedAmount(fiatLabel: string, tokenAmount: string, tokenSymbol: string): string {
  if (fiatLabel) return fiatLabel

  return tokenSymbol ? `${tokenAmount} ${tokenSymbol}` : tokenAmount
}

function formatVolumeFeeLabel(
  amount: CurrencyAmount<Currency> | undefined,
  fiatAmount: CurrencyAmount<Currency> | null | undefined,
): string {
  if (!amount || !amount.greaterThan(0)) return ''

  return formatSavedAmount(formatGainFiat(fiatAmount ?? null), formatTokenAmount(amount), amount.currency.symbol ?? '')
}

function savingsTitles(params: {
  buyToken: Currency
  combinedFiat: string
  gainAmount: CurrencyAmount<Currency>
  priceImprovementFiat: string
  volumeFeeAmount: CurrencyAmount<Currency>
  volumeFeeFiatAmount: CurrencyAmount<Currency> | null | undefined
}): WaivedFeeAndCowTitles {
  const { buyToken, combinedFiat, gainAmount, priceImprovementFiat, volumeFeeAmount, volumeFeeFiatAmount } = params
  if (!priceImprovementFiat) return {}

  const feeInBuyToken = volumeFeeAmount.currency.equals(buyToken) ? volumeFeeAmount : undefined
  const savedTitle = totalSavedTitle(combinedFiat, gainAmount, feeInBuyToken, buyToken)
  const volumeFeeSavedTitle =
    volumeFeeFiatAmount && volumeFeeFiatAmount.greaterThan(0)
      ? getTokenAmountTitle({ amount: volumeFeeAmount, tokenSymbol: volumeFeeAmount.currency })
      : undefined

  return {
    priceImprovementTitle: getTokenAmountTitle({ amount: gainAmount, tokenSymbol: buyToken }),
    ...(savedTitle ? { totalSavedTitle: savedTitle } : {}),
    ...(volumeFeeSavedTitle ? { volumeFeeSavedTitle } : {}),
  }
}

function totalSavedTitle(
  combinedFiat: string,
  gainAmount: CurrencyAmount<Currency>,
  feeInBuyToken: CurrencyAmount<Currency> | undefined,
  buyToken: Currency,
): string | undefined {
  if (combinedFiat && !feeInBuyToken) return undefined

  const amount = combinedFiat && feeInBuyToken ? gainAmount.add(feeInBuyToken) : gainAmount

  return getTokenAmountTitle({ amount, tokenSymbol: buyToken })
}
