import { SupportedChainId } from '@cowprotocol/cow-sdk'

import { renderHook } from '@testing-library/react'

import { useCanShowTwapPromotion } from './useCanShowTwapPromotion'

const eligible = {
  account: '0x1',
  chainId: 1,
  eoa: true as boolean | null,
  safeApp: false,
  flag: true,
  unsupported: false,
  deprecated: false,
  tradeTypes: [] as string[],
}
let mockWallet = { ...eligible }

jest.mock('@cowprotocol/common-hooks', () => ({ useFeatureFlags: () => ({ isTwapEoaEnabled: mockWallet.flag }) }))
jest.mock('@cowprotocol/wallet', () => ({
  useWalletInfo: () => mockWallet,
  isEoaAtom: 'eoa',
  isSafeAppAtom: 'safeApp',
}))
jest.mock('jotai', () => ({ useAtomValue: (key: 'eoa' | 'safeApp') => mockWallet[key] }))
jest.mock('entities/injectedWidget', () => ({
  useInjectedWidgetParams: () => ({ enabledTradeTypes: mockWallet.tradeTypes }),
}))
jest.mock('common/hooks/useIsProviderNetworkUnsupported', () => ({
  useIsProviderNetworkUnsupported: () => mockWallet.unsupported,
}))
jest.mock('common/hooks/useIsProviderNetworkDeprecated', () => ({
  useIsProviderNetworkDeprecated: () => mockWallet.deprecated,
}))

it.each([
  { account: '' },
  { eoa: null },
  { eoa: false },
  { safeApp: true },
  { flag: false },
  { unsupported: true },
  { deprecated: true },
  { chainId: SupportedChainId.SOLANA },
  { tradeTypes: ['swap', 'limit'] },
])('hides the promotion when %j, then reacts to eligibility changes', (difference) => {
  mockWallet = { ...eligible, ...difference }
  const { result, rerender } = renderHook(useCanShowTwapPromotion)
  expect(result.current).toBe(false)
  mockWallet = { ...eligible, tradeTypes: ['swap', 'advanced'] }
  rerender()
  expect(result.current).toBe(true)
})
