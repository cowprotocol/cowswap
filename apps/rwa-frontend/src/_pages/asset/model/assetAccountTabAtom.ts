import { atomFamily } from 'jotai-family'

import { sessionTabAtom } from '@/widgets/account'

const ASSET_ACCOUNT_TABS = ['overview', 'positions', 'orders', 'activity'] as const

export type AssetAccountTab = (typeof ASSET_ACCOUNT_TABS)[number]

export const assetAccountTabAtomFamily = atomFamily((ticker: string) =>
  sessionTabAtom<AssetAccountTab>(`rwaAssetTab:v1:${ticker}`, ASSET_ACCOUNT_TABS, 'overview'),
)
