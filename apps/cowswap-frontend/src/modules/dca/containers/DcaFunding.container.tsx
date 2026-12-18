import { type ReactNode } from 'react'

import { CurrencyAmount } from '@cowprotocol/currency'
import { BannerOrientation, ButtonSecondary, ButtonSize, InlineBanner, StatusColorVariant } from '@cowprotocol/ui'

import { Plural, Trans } from '@lingui/react/macro'

import { Field } from 'legacy/state/types'

import { useAdvancedOrdersActions, useAdvancedOrdersDerivedState } from 'modules/advancedOrders'

import { DcaTopUp } from '../pure/DcaSummary/DcaTopUp.pure'

import type { DcaSchedule } from '../utils/dcaSchedule.utils'

export function DcaFunding({ schedule, funded }: { schedule: DcaSchedule; funded: bigint }): ReactNode {
  const { inputCurrencyBalance: balance } = useAdvancedOrdersDerivedState()
  const { onUserInput } = useAdvancedOrdersActions()
  const { sellAmount, numOfParts } = schedule.orderFields
  const split =
    balance?.currency.equals(sellAmount.currency) && balance.equalTo(sellAmount.divide(numOfParts))
      ? CurrencyAmount.fromRawAmount(balance.currency, balance.quotient / BigInt(numOfParts))
      : undefined

  return (
    <InlineBanner
      bannerType={StatusColorVariant.Warning}
      orientation={BannerOrientation.Horizontal}
      customContent={
        split?.greaterThan(0n) && (
          <ButtonSecondary
            buttonSize={ButtonSize.SMALL}
            type="button"
            onClick={() => onUserInput(Field.INPUT, split.toExact())}
          >
            <Trans>Split my balance across {numOfParts} trades</Trans>
          </ButtonSecondary>
        )
      }
    >
      <Plural value={Number(funded)} one="Your balance covers # trade." other="Your balance covers # trades." />{' '}
      <DcaTopUp schedule={schedule} funded={funded} />
    </InlineBanner>
  )
}
