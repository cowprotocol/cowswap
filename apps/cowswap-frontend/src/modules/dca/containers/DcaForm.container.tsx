import { useAtomValue } from 'jotai'
import { type ReactNode } from 'react'

import { useLingui } from '@lingui/react/macro'

import { DcaFormActions } from './DcaFormActions.container'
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

export function DcaForm({ captcha, timing, quote, feeConsent, feeWarningAccepted }: DcaFormProps): ReactNode {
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
          startInPast={timing.startInPast}
          tradeCount={timing.tradeCount}
          tradePresets={timing.tradePresets}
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
        <DcaRateSummary minimum={pricing.minimum} quote={quote} tradeCount={timing.tradeCount} />
      </Summary>
      <DcaFormActions tradeCount={timing.tradeCount} warningsAccepted={feeWarningAccepted && !blocked}>
        {captcha}
        {feeConsent}
      </DcaFormActions>
    </styledEl.Setup>
  )
}
