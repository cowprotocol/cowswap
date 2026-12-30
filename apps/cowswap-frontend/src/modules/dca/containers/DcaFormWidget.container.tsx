import { useAtomValue } from 'jotai'
import { type ReactNode, useEffect } from 'react'

import { Rounding } from '@cowprotocol/currency'

import { useLingui } from '@lingui/react/macro'

import { Field } from 'legacy/state/types'

import { AdvancedOrdersWidget } from 'modules/advancedOrders'
import { useHighFeeWarning } from 'modules/tradeWidgetAddons'
import { TwapUpdaters } from 'modules/twap'

import { TradeType } from 'common/modules/tradeNavigation'

import { DcaConfirmModal } from './DcaConfirmModal.container'
import { DcaFeeWarning } from './DcaFeeWarning.container'
import { DcaForm } from './DcaForm.container'
import { DcaFunding } from './DcaFunding.container'
import { DcaNativeActions } from './DcaNativeActions.container'
import { DcaReviewProvider } from './DcaReviewProvider.container'

import { useDcaQuote } from '../hooks/useDcaQuote'
import { DcaFeeConsent } from '../pure/DcaSummary/DcaFeeConsent.pure'
import {
  dcaBalanceAtom,
  dcaPartSellAmountAtom,
  dcaSellAmountPartFiatAtom,
  dcaFundedPartsAtom,
  dcaPairAtom,
  dcaPartSellTokenAmountAtom,
} from '../state/dcaOrder.atoms'
import { dcaTimingAtom } from '../state/dcaTiming.atoms'

interface DcaFormWidgetProps {
  disablePriceImpact: boolean
  isUnlocked: boolean
}

export function DcaFormWidget(props: DcaFormWidgetProps): ReactNode {
  const { disablePriceImpact, isUnlocked } = props
  const { t } = useLingui()
  const timing = useAtomValue(dcaTimingAtom)
  const { schedule, isStartTooEarly } = timing
  const { sellToken, buyToken, pairKey, nativeSell } = useAtomValue(dcaPairAtom)
  const prices = useDcaQuote(useAtomValue(dcaPartSellTokenAmountAtom), sellToken, buyToken)
  const amount = useAtomValue(dcaPartSellAmountAtom)
  const fiatAmount = useAtomValue(dcaSellAmountPartFiatAtom)
  const inputCurrencyBalance = useAtomValue(dcaBalanceAtom)
  const fundedParts = useAtomValue(dcaFundedPartsAtom)
  const { isHighFee, feePercentage, feeWarningAccepted, setFeeWarningAccepted } = useHighFeeWarning()
  const sellAmount = amount?.quotient
  useEffect(() => {
    setFeeWarningAccepted(false)
  }, [sellAmount, pairKey, timing.intervalMs, timing.numOfParts, setFeeWarningAccepted])
  const highFee = prices.quote && isHighFee && feePercentage
  const percent = highFee ? highFee.toFixed(0, undefined, Rounding.ROUND_DOWN) : undefined
  const feeConsent =
    percent && !nativeSell ? (
      <DcaFeeConsent percent={percent} accepted={feeWarningAccepted} onAccept={setFeeWarningAccepted} />
    ) : null
  const funding =
    inputCurrencyBalance &&
    schedule &&
    !('error' in schedule) &&
    !isStartTooEarly &&
    fundedParts !== undefined &&
    fundedParts < BigInt(schedule.orderFields.numOfParts) ? (
      <DcaFunding balance={inputCurrencyBalance} schedule={schedule} fundedParts={fundedParts} />
    ) : undefined

  const bottomContent = nativeSell ? (
    <DcaNativeActions />
  ) : percent ? (
    <>
      <DcaFeeWarning
        percent={percent}
        schedule={
          schedule && !('error' in schedule) && timing.widgetDeadlineMinutes === undefined ? schedule : undefined
        }
      />
      {funding}
    </>
  ) : (
    funding
  )

  return (
    <DcaReviewProvider timing={timing} prices={prices}>
      <AdvancedOrdersWidget
        tradeType={TradeType.DCA}
        isUnlocked={isUnlocked}
        updaters={<TwapUpdaters />}
        confirmContent={<DcaConfirmModal />}
        params={{ disablePriceImpact, tokenSelectorLayout: 'inline' }}
        mapCurrencyInfo={(info) =>
          info.field === Field.INPUT
            ? {
                ...info,
                amount,
                fiatAmount,
                label: t`Sell each time`,
                bottomContent,
              }
            : info
        }
      >
        {(_, captcha) => (
          <DcaForm
            feeConsent={feeConsent}
            feeWarningAccepted={feeWarningAccepted}
            timing={timing}
            quote={prices.quote}
            captcha={captcha}
          />
        )}
      </AdvancedOrdersWidget>
    </DcaReviewProvider>
  )
}
