import { useAtomValue } from 'jotai'
import { type ReactNode } from 'react'

import { useLingui } from '@lingui/react/macro'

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

import type { DcaQuote } from '../hooks/useDcaQuote'
import type { DcaTiming } from '../utils/dcaTiming.utils'

interface DcaFormProps {
  feeConsent: ReactNode
  feeWarningAccepted: boolean
  captcha: ReactNode
  timing: DcaTiming
  quote: DcaQuote['quote']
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
          widgetDeadline={timing.widgetDeadline}
        />
        <DcaPriceFields
          unitWarning={unitWarning}
          side={pricing.side}
          pricePreset={pricing.pricePreset}
          price={pricing.price}
          marketPrice={pricing.marketPrice}
        />
      </Schedule>
      <Summary>
        <DcaPlanSummary
          schedule={timing.schedule}
          hideSummary={blocked}
          startInPast={timing.startInPast}
          side={pricing.side}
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
