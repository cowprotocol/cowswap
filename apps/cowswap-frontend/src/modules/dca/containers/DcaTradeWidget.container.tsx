import { type ReactNode, useEffect } from 'react'

import { Rounding } from '@cowprotocol/currency'

import { useLingui } from '@lingui/react/macro'

import { Field } from 'legacy/state/types'

import { AdvancedOrdersWidget, useAdvancedOrdersDerivedState } from 'modules/advancedOrders'
import { useHighFeeWarning } from 'modules/tradeWidgetAddons'
import { TwapUpdaters } from 'modules/twap'

import { DcaConfirmModal } from './DcaConfirmModal.container'
import { DcaFeeWarning } from './DcaFeeWarning.container'
import { DcaForm } from './DcaForm.container'
import { DcaFunding } from './DcaFunding.container'
import { DcaNativeActions } from './DcaNativeActions.container'

import { useDcaSetup } from '../hooks/useDcaSetup'
import { DcaFeeConsent } from '../pure/DcaSummary/DcaFeeConsent.pure'

export function DcaTradeWidget({ disablePriceImpact }: { disablePriceImpact: boolean }): ReactNode {
  const { t } = useLingui()
  const setup = useDcaSetup()
  const { dca, inputCurrencyBalance } = useAdvancedOrdersDerivedState()
  const { schedule, funded, startInPast } = setup
  const { isHighFee, feePercentage, feeWarningAccepted, setFeeWarningAccepted } = useHighFeeWarning()
  const sellAmount = dca?.sellAmountPerTrade?.quotient
  useEffect(() => {
    setFeeWarningAccepted(false)
  }, [sellAmount, setup.pair, setup.interval, setup.tradeCount, setFeeWarningAccepted])
  const highFee = setup.quote && isHighFee && feePercentage
  const percent = highFee ? highFee.toFixed(0, undefined, Rounding.ROUND_DOWN) : undefined
  const feeConsent =
    percent && !setup.nativeSell ? (
      <DcaFeeConsent percent={percent} accepted={feeWarningAccepted} onAccept={setFeeWarningAccepted} />
    ) : null
  const funding =
    inputCurrencyBalance &&
    schedule &&
    !('error' in schedule) &&
    !startInPast &&
    funded !== undefined &&
    funded < BigInt(schedule.orderFields.numOfParts) ? (
      <DcaFunding balance={inputCurrencyBalance} schedule={schedule} funded={funded} />
    ) : undefined

  const bottomContent = setup.nativeSell ? (
    <DcaNativeActions />
  ) : percent ? (
    <>
      <DcaFeeWarning
        percent={percent}
        schedule={schedule && !('error' in schedule) && setup.widgetDeadline === undefined ? schedule : undefined}
      />
      {funding}
    </>
  ) : (
    funding
  )

  return (
    <AdvancedOrdersWidget
      updaters={<TwapUpdaters />}
      confirmContent={<DcaConfirmModal />}
      params={{ disablePriceImpact, tokenSelectorLayout: 'inline' }}
      mapCurrencyInfo={(info) =>
        info.field === Field.INPUT
          ? {
              ...info,
              amount: dca?.sellAmountPerTrade ?? null,
              fiatAmount: dca?.sellFiatAmountPerTrade ?? null,
              label: t`Sell each time`,
              bottomContent,
            }
          : info
      }
    >
      {(_, captcha) => (
        <DcaForm feeConsent={feeConsent} feeWarningAccepted={feeWarningAccepted} setup={setup} captcha={captcha} />
      )}
    </AdvancedOrdersWidget>
  )
}
