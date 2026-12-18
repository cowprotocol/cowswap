import { ReactNode } from 'react'

import { t } from '@lingui/core/macro'
import { Plural, Trans, useLingui } from '@lingui/react/macro'

import { ConfirmDetailsItem } from 'modules/trade'
import { TwapConfirmDetailsStyles as styledEl } from 'modules/twap'

import { CADENCE_SUMMARY } from '../../utils/dcaSchedule.utils'

import type { DcaCadenceKey } from '../../utils/dcaSchedule.utils'

interface DcaScheduleDetailsProps {
  numOfParts: number
  startTime: number
  validTo: number
  cadenceKey: DcaCadenceKey
}

export function DcaScheduleDetails(props: DcaScheduleDetailsProps): ReactNode {
  const { startTime, validTo, cadenceKey } = props
  const { i18n } = useLingui()
  const cadence = i18n._(CADENCE_SUMMARY[cadenceKey])
  const ends = new Date(validTo * 1000).toLocaleDateString(i18n.locale, { dateStyle: 'medium' })

  return (
    <>
      <styledEl.TwapSplitTitle>
        <Trans>
          <Plural value={props.numOfParts} one="# trade" other="# trades" />, {cadence}
        </Trans>
      </styledEl.TwapSplitTitle>
      <ConfirmDetailsItem
        withTimelineDot
        label={t`Starts`}
        tooltip={t`The first trade can fill once its trading window opens.`}
      >
        {startTime ? new Date(startTime * 1000).toLocaleString(i18n.locale) : <Trans>Now, once confirmed</Trans>}
      </ConfirmDetailsItem>
      <ConfirmDetailsItem
        withTimelineDot
        isLast
        label={t`Ends`}
        tooltip={t`The plan ends when the final trading window closes.`}
      >
        <Trans>About {ends}</Trans>
      </ConfirmDetailsItem>
    </>
  )
}
