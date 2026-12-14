import { useFeatureFlags } from '@cowprotocol/common-hooks'

import { useSearchParams } from 'react-router'

import { getTwapVariant } from 'modules/trade'

export function useAdvancedOrderMode(): 'twap' | 'dca' {
  const [params] = useSearchParams()
  const { isDcaEnabled } = useFeatureFlags()
  return isDcaEnabled ? (getTwapVariant(params) ?? 'twap') : 'twap'
}
