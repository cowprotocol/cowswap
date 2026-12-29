import { ApproveRequiredReason } from 'modules/erc20Approve'

import { TradeType } from 'common/modules/tradeNavigation'

import { getApproveRequiredReason } from './getApproveRequiredReason.utils'

const { BundleApproveRequired, Eip2612PermitRequired, Required } = ApproveRequiredReason

const waitAndSaveSwap = {
  reason: BundleApproveRequired,
  tradeType: TradeType.SWAP,
  isWaitAndSaveEnabled: true,
  isAnySafe: false,
  isNativeSell: false,
}

describe('getApproveRequiredReason', () => {
  it('replaces the bundle with a separate approval for a Wait & Save swap', () => {
    expect(getApproveRequiredReason(waitAndSaveSwap)).toBe(Required)
  })

  it.each([
    ['limit orders', { tradeType: TradeType.LIMIT_ORDER }],
    ['swaps without Wait & Save', { isWaitAndSaveEnabled: false }],
    ['Safe wallets', { isAnySafe: true }],
    ['native token sells', { isNativeSell: true }],
  ])('keeps the bundle for %s', (_name, override) => {
    expect(getApproveRequiredReason({ ...waitAndSaveSwap, ...override })).toBe(BundleApproveRequired)
  })

  it('does not change other reasons', () => {
    expect(getApproveRequiredReason({ ...waitAndSaveSwap, reason: Eip2612PermitRequired })).toBe(Eip2612PermitRequired)
  })
})
