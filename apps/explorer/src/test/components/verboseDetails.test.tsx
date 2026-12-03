import React from 'react'

import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'

import { VerboseDetails } from '../../components/orders/DetailsTable/VerboseDetails'
import { RICH_ORDER } from '../data/operator'

jest.mock('../../components/orders/DetailsTable/SolvedByBadge', () => ({
  SolvedByBadge: ({ solvedBy }: { solvedBy?: { displayName?: string } }): React.ReactNode => (
    <span>{solvedBy?.displayName || '-'}</span>
  ),
}))

jest.mock('../../components/common/DetailRow', () => ({
  DetailRow: ({ label, children }: { label: string; children: React.ReactNode }): React.ReactNode => (
    <div>
      <span>{label}</span>
      {children}
    </div>
  ),
}))

jest.mock('../../components/orders/FilledProgress', () => ({
  FilledProgress: (): React.ReactNode => <span>FilledProgress</span>,
}))

jest.mock('../../components/orders/OrderPriceDisplay', () => ({
  OrderPriceDisplay: (): React.ReactNode => <span>OrderPriceDisplay</span>,
}))

jest.mock('../../components/orders/OrderSurplusDisplay', () => ({
  OrderSurplusDisplay: (): React.ReactNode => <span>OrderSurplusDisplay</span>,
}))

jest.mock('../../components/orders/OrderHooksDetails', () => ({
  OrderHooksDetails: ({ children }: { children: (content: React.ReactNode) => React.ReactNode }): React.ReactNode => (
    <>{children('Hooks content')}</>
  ),
}))

jest.mock('../../components/orders/DetailsTable/items/BridgeDestinationItem', () => ({
  BridgeDestinationItem: (): React.ReactNode => null,
}))

jest.mock('../../hooks/useAppData', () => ({
  useAppData: (): unknown => ({
    appDataDoc: { metadata: { hooks: { pre: [], post: [{ target: '0x', callData: '0x', gasLimit: '1' }] } } },
    isLoading: false,
    hasError: false,
  }),
}))

jest.mock('../../components/common/Spinner', () => ({
  __esModule: true,
  default: (): React.ReactNode => <span>Spinner</span>,
}))

describe('VerboseDetails', () => {
  const defaultProps = {
    order: RICH_ORDER,
    solvedBy: {
      solverId: 'alpha-solver',
      displayName: 'Alpha Solver',
      image: undefined,
    },
    isSolvedByLoading: false,
    isPriceInverted: false,
    invertPrice: jest.fn(),
    showFillsButton: false,
    viewFills: jest.fn(),
  }

  it('collapses technical details by default and shows a summary', () => {
    render(<VerboseDetails {...defaultProps} showSolverDetails />)

    expect(screen.getByText('Technical details')).not.toBeNull()
    expect(screen.getByText('[+] Show technical details')).not.toBeNull()
    expect(screen.getByText('Alpha Solver')).not.toBeNull()
    expect(screen.getByText('Hooks: 1 post-hook')).not.toBeNull()
    expect(screen.queryByText('Hooks content')).toBeNull()
  })

  it('shows the technical rows once expanded', () => {
    render(<VerboseDetails {...defaultProps} showSolverDetails />)

    fireEvent.click(screen.getByText('[+] Show technical details'))

    expect(screen.getByText('[-] Hide technical details')).not.toBeNull()
    expect(screen.getByText('Solved by, Hooks, AppData')).not.toBeNull()
    expect(screen.getByText('Solved by')).not.toBeNull()
    expect(screen.getByText('Alpha Solver')).not.toBeNull()
    expect(screen.getByText('Hooks content')).not.toBeNull()
  })

  it('hides the solved by row when solver details are disabled', () => {
    render(<VerboseDetails {...defaultProps} showSolverDetails={false} />)

    expect(screen.queryByText(/Solved by/)).toBeNull()

    fireEvent.click(screen.getByText('[+] Show technical details'))

    expect(screen.getByText('Hooks, AppData')).not.toBeNull()
    expect(screen.queryByText('Solved by')).toBeNull()
    expect(screen.queryByText('Alpha Solver')).toBeNull()
  })

  it('shows "Solved by: —" when solver details are enabled but there is no solver', () => {
    render(<VerboseDetails {...defaultProps} solvedBy={undefined} showSolverDetails />)

    expect(screen.getByText('Solved by: —')).not.toBeNull()
  })

  it('summarises several fills as multiple solvers', () => {
    render(
      <MemoryRouter>
        <VerboseDetails {...defaultProps} showFillsButton showSolverDetails />
      </MemoryRouter>,
    )

    expect(screen.getByText('Solved by:')).not.toBeNull()
    expect(screen.getByText('Multiple solvers')).not.toBeNull()
    expect(screen.queryByText('View all solvers')).toBeNull()
  })
})
