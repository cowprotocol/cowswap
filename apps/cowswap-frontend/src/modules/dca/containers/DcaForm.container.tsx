import { useAtomValue } from 'jotai'
import { type ReactNode } from 'react'

import { useLingui } from '@lingui/react/macro'

import type { ReceiveAmountInfo } from 'modules/trade'

import { DcaActionButtons } from './DcaActionButtons.container'
import { DcaPlanSummary } from './DcaPlanSummary.container'
import { DcaPriceFields } from './DcaPriceFields.container'
import { DcaRateSummary } from './DcaRateSummary.container'
import { DcaScheduleFields } from './DcaScheduleFields.container'

import { useLivePricing } from '../hooks/useDcaLiveReview'
import { useDcaPriceUnitWarning } from '../hooks/useDcaPriceUnitWarning'
import * as styledEl from '../pure/DcaFormLayout/DcaFormLayout.styled'
import { Schedule } from '../pure/DcaSchedule/DcaSchedule.styled'
import { Summary } from '../pure/DcaSummary/DcaSummary.styled'
import { dcaPairAtom } from '../state/dcaOrder.atoms'

import type { DcaTiming } from '../utils/dcaTiming.utils'

interface DcaFormProps {
  feeConsent: ReactNode
  feeWarningAccepted: boolean
  captcha: ReactNode
  timing: DcaTiming
  quote: ReceiveAmountInfo | null
}

export function DcaForm(props: DcaFormProps): ReactNode {
  const { captcha, timing, quote, feeConsent, feeWarningAccepted } = props
  const { t } = useLingui()
  const pricing = useLivePricing()
  const { sellToken, buyToken } = useAtomValue(dcaPairAtom)
  const unitWarning = useDcaPriceUnitWarning()
  const blocked = unitWarning?.accepted === false
  return (
    <styledEl.Setup aria-label={t`DCA plan`}>
      <style>{styledEl.dcaFieldRowStackCss}</style>
      <Schedule aria-label={t`Schedule`}>
        <DcaScheduleFields
          batchStart={timing.batchStart}
          numOfParts={timing.numOfParts}
          partPresets={timing.partPresets}
          widgetDeadlineMinutes={timing.widgetDeadlineMinutes}
        />
        <DcaPriceFields
          unitWarning={unitWarning}
          priceProtectionKind={pricing.priceProtectionKind}
          priceProtectionPreset={pricing.priceProtectionPreset}
          worstAcceptedPrice={pricing.worstAcceptedPrice}
          marketPrice={pricing.marketPrice}
        />
      </Schedule>
      <Summary>
        <DcaPlanSummary
          schedule={timing.schedule}
          hideSummary={blocked}
          isStartTooEarly={timing.isStartTooEarly}
          priceProtectionKind={pricing.priceProtectionKind}
          sellSymbol={sellToken?.symbol}
          buySymbol={buyToken?.symbol}
        />
        <DcaRateSummary minPartLimit={pricing.minPartLimit} quote={quote} numOfParts={timing.numOfParts} />
      </Summary>
      <DcaActionButtons numOfParts={timing.numOfParts} warningsAccepted={feeWarningAccepted && !blocked}>
        {captcha}
        {feeConsent}
      </DcaActionButtons>
    </styledEl.Setup>
  )
}
