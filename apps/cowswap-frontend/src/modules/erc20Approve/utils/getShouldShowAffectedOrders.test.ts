import { SupportedChainId } from '@cowprotocol/cow-sdk'
import { CurrencyAmount, Token } from '@cowprotocol/currency'

import { SOLANA_MAX_APPROVE_AMOUNT } from 'modules/trade'

import { getShouldShowAffectedOrders } from './getShouldShowAffectedOrders'

import { MAX_APPROVE_AMOUNT } from '../constants'
import { ApproveRequiredReason } from '../hooks'

const COW = new Token(SupportedChainId.MAINNET, '0x0000000000000000000000000000000000000001', 18, 'COW')
const USDC = new Token(SupportedChainId.SOLANA, 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v', 6, 'USDC')

const { BundleApproveRequired, Eip2612PermitRequired, NotRequired, Required } = ApproveRequiredReason

function shouldShow(
  reason: ApproveRequiredReason,
  token: Token,
  amount = 1_000_000n,
  approvalTarget?: 'poller',
): boolean {
  return getShouldShowAffectedOrders({
    reason,
    amountToApprove: CurrencyAmount.fromRawAmount(token, amount.toString()),
    approvalTarget,
  })
}

describe('getShouldShowAffectedOrders', () => {
  describe('Solana', () => {
    it('shows for a partial delegation', () => {
      expect(shouldShow(BundleApproveRequired, USDC)).toBe(true)
    })

    it('shows for the largest amount below the SPL maximum', () => {
      expect(shouldShow(BundleApproveRequired, USDC, SOLANA_MAX_APPROVE_AMOUNT - 1n)).toBe(true)
    })

    it.each([SOLANA_MAX_APPROVE_AMOUNT, SOLANA_MAX_APPROVE_AMOUNT + 1n, MAX_APPROVE_AMOUNT])(
      'hides for %s, which delegates the SPL maximum',
      (amount) => {
        expect(shouldShow(BundleApproveRequired, USDC, amount)).toBe(false)
      },
    )

    it('hides when the delegation already covers the trade', () => {
      expect(shouldShow(NotRequired, USDC)).toBe(false)
    })
  })

  describe('EVM', () => {
    it('shows for a partial permit, but not for a bundled or on-chain approve', () => {
      expect(shouldShow(Eip2612PermitRequired, COW)).toBe(true)
      expect(shouldShow(BundleApproveRequired, COW)).toBe(false)
      expect(shouldShow(Required, COW)).toBe(false)
    })

    it('shows for any partial poller approval', () => {
      expect(shouldShow(Required, COW, 1n, 'poller')).toBe(true)
      expect(shouldShow(BundleApproveRequired, COW, 1n, 'poller')).toBe(true)
    })

    it('does not treat the SPL maximum as unlimited', () => {
      expect(shouldShow(Eip2612PermitRequired, COW, SOLANA_MAX_APPROVE_AMOUNT)).toBe(true)
    })
  })
})
