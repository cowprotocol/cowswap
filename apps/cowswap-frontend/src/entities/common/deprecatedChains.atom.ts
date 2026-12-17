import { atom } from 'jotai'

import { getDeprecatedChains } from '@cowprotocol/common-utils'
import { TargetChainId } from '@cowprotocol/cow-sdk'

// The SDK marks a chain deprecated ahead of its shutdown date. Until then, hold it back with a feature flag
// (Lens and Linea both did), so loading or blocked flags keep the chain tradeable instead of deactivated early:
//   const { isXDeprecated } = get(featureFlagsAtom)
//   getDeprecatedChains(isXDeprecated ? [] : [SupportedChainId.X])
export const deprecatedChainsAtom = atom<Set<TargetChainId>>(() => new Set(getDeprecatedChains()))
