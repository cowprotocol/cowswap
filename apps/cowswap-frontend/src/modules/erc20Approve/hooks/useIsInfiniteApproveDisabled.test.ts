import { useIsInfiniteApproveDisabledInWidget } from 'modules/injectedWidget'

import { useIsInfiniteApproveDisabled } from './useIsInfiniteApproveDisabled'

jest.mock('modules/injectedWidget', () => ({
  useIsInfiniteApproveDisabledInWidget: jest.fn(),
}))

const mockUseIsInfiniteApproveDisabledInWidget = useIsInfiniteApproveDisabledInWidget as jest.MockedFunction<
  typeof useIsInfiniteApproveDisabledInWidget
>

describe('useIsInfiniteApproveDisabled', () => {
  it.each([true, false])('follows the widget flag when it is %s', (isDisabledInWidget) => {
    mockUseIsInfiniteApproveDisabledInWidget.mockReturnValue(isDisabledInWidget)

    expect(useIsInfiniteApproveDisabled()).toBe(isDisabledInWidget)
  })
})
