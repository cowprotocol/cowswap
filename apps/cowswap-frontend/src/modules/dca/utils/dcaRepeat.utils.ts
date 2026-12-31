import type { TwapOrderItem } from 'modules/twap'

import { isValidTwapPartCount } from 'common/utils/twapOrderAmounts'

import { DCA_CADENCES, type DcaCadenceKey } from './dcaSchedule.utils'

import type { DcaDraft } from '../state/dcaDraft.atoms'
export function getRepeatDraft({ n, t, span }: Pick<TwapOrderItem['order'], 't' | 'span' | 'n'>): DcaDraft | undefined {
  const cadence = (Object.keys(DCA_CADENCES) as DcaCadenceKey[]).find(
    (key) => DCA_CADENCES[key].intervalMs === t * 1000,
  )
  if (!cadence || !isValidTwapPartCount(n) || (span !== 0 && span !== t)) return
  const { partPresets, unitsPerPart } = DCA_CADENCES[cadence]
  return {
    cadence,
    durationPreset: partPresets.includes(n) ? n : 'custom',
    customDurationInput: String(n * unitsPerPart),
    startDateInput: '',
    limit: null,
  }
}
