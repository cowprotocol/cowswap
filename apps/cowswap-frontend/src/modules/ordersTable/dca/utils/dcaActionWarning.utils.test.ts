import { USDC_MAINNET } from '@cowprotocol/common-const'
import { getAddressKey, SupportedChainId } from '@cowprotocol/cow-sdk'

import { OrderStatus } from 'entities/orders'

import { getDcaActionWarning, type DcaWarningParams } from './dcaActionWarning.utils'

const key = getAddressKey(USDC_MAINNET.address)
const props: DcaWarningParams = {
  order: {
    chainId: SupportedChainId.MAINNET,
    safeAddress: '0x1111111111111111111111111111111111111111',
    order: { partSellAmount: '100' },
  },
  parent: { inputToken: USDC_MAINNET, status: OrderStatus.PENDING },
  orderParams: { hasEnoughAllowance: false, hasEnoughBalance: false },
  balancesAndAllowances: { balances: { [key]: 20n }, allowances: { [key]: 0n }, isLoading: false },
  isFallbackHandlerRequired: false,
}
describe('getDcaActionWarning', () => {
  it('does not replace the cancellation notice with a setup or funding warning', () => {
    expect(
      getDcaActionWarning({
        ...props,
        order: { ...props.order, status: 'Cancelling' },
        isFallbackHandlerRequired: true,
      }),
    ).toBeUndefined()
  })
  it('prioritizes Safe repair before allowance or funding', () => {
    expect(getDcaActionWarning({ ...props, isFallbackHandlerRequired: true })).toBe('safe')
  })
  it('respects approval deferral, placement grace and minimum funding per part', () => {
    expect(getDcaActionWarning(props)).toBe('both')
    expect(getDcaActionWarning({ ...props, orderParams: { hasEnoughAllowance: true, hasEnoughBalance: false } })).toBe(
      'funding',
    )
    expect(
      getDcaActionWarning({ ...props, orderParams: { hasEnoughAllowance: true, hasEnoughBalance: true } }),
    ).toBeUndefined()
    expect(
      getDcaActionWarning({
        ...props,
        balancesAndAllowances: { ...props.balancesAndAllowances, balances: { [key]: 100n } },
      }),
    ).toBe('approval')
  })
  it('does not imply missing funds when balances are unavailable or the plan has ended', () => {
    expect(
      getDcaActionWarning({ ...props, balancesAndAllowances: { balances: {}, allowances: {}, isLoading: true } }),
    ).toBeUndefined()
    expect(getDcaActionWarning({ ...props, parent: { ...props.parent, status: OrderStatus.EXPIRED } })).toBeUndefined()
  })
})
