import type { ReactNode } from 'react'

import { useLingui } from '@lingui/react/macro'

import { Field } from 'legacy/state/types'

import { AdvancedOrdersWidget, useAdvancedOrdersDerivedState } from 'modules/advancedOrders'
import { TwapUpdaters } from 'modules/twap'

import { DcaConfirmModal } from './DcaConfirmModal.container'
import { DcaForm } from './DcaForm.container'
import { DcaFunding } from './DcaFunding.container'

import { useDcaSetup } from '../hooks/useDcaSetup'

export function DcaTradeWidget({ disablePriceImpact }: { disablePriceImpact: boolean }): ReactNode {
  const { t } = useLingui()
  const setup = useDcaSetup()
  const { dca, inputCurrencyBalance } = useAdvancedOrdersDerivedState()
  const { schedule, funded, startInPast } = setup
  const funding =
    inputCurrencyBalance &&
    schedule &&
    !('error' in schedule) &&
    !startInPast &&
    funded !== undefined &&
    funded < BigInt(schedule.orderFields.numOfParts) ? (
      <DcaFunding balance={inputCurrencyBalance} schedule={schedule} funded={funded} />
    ) : undefined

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
              bottomContent: funding,
            }
          : info
      }
    >
      {(_, captcha) => <DcaForm setup={setup} captcha={captcha} />}
    </AdvancedOrdersWidget>
  )
}
