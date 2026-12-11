import { isInjectedWidget } from '@cowprotocol/common-utils'

import { render, screen } from '@testing-library/react'

import { JotaiDevTools } from './JotaiDevTools.container'

jest.mock('@cowprotocol/common-utils', () => ({
  isInjectedWidget: jest.fn(),
}))

jest.mock('jotai-devtools', () => ({
  DevTools: () => <div data-testid="jotai-devtools" />,
}))

const isInjectedWidgetMock = isInjectedWidget as jest.MockedFunction<typeof isInjectedWidget>

describe('JotaiDevTools', () => {
  beforeEach(() => {
    isInjectedWidgetMock.mockReturnValue(false)
  })

  it('renders outside widget mode', () => {
    render(<JotaiDevTools />)

    expect(screen.getByTestId('jotai-devtools')).toBeTruthy()
  })

  it('does not render inside widget mode', () => {
    isInjectedWidgetMock.mockReturnValue(true)

    render(<JotaiDevTools />)

    expect(screen.queryByTestId('jotai-devtools')).toBeNull()
  })
})
