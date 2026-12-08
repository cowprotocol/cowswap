import { ReactNode } from 'react'

import { render } from '@testing-library/react'
import { BigNumber } from 'bignumber.js'

import { ParsedOrder } from 'utils/orderUtils/parseOrder'

import { FilledField } from './FilledField'

import { LinguiWrapper } from '../../../../../../LinguiJestProvider'

jest.mock('@cowprotocol/ui', () => ({
  ...jest.requireActual('@cowprotocol/ui'),
  PercentDisplay: (): ReactNode => null,
  TokenAmount: ({ amount }: { amount: string }): ReactNode => amount,
}))

jest.mock('utils/orderUtils/getFilledAmounts', () => ({
  getFilledAmounts: () => ({ formattedFilledAmount: '1 A', mainAmount: '2 A', formattedSwappedAmount: '3 B' }),
}))

function renderText(kind: string, filledPercentage: number, fullyFilled: boolean): string {
  const order = {
    kind,
    executionData: { filledPercentage: new BigNumber(filledPercentage), filledPercentDisplay: '0', fullyFilled },
  } as unknown as ParsedOrder

  const { container } = render(<FilledField order={order} />, { wrapper: LinguiWrapper })

  return (container.textContent ?? '').replace(/\s+/g, ' ').trim()
}

describe('FilledField', () => {
  it.each([
    ['sell', 0.5, false, '1 A of 2 A sold for a total of 3 B'],
    ['buy', 0.5, false, '1 A of 2 A bought for a total of 3 B'],
    ['sell', 0, false, '1 A of 2 A sold'],
    ['buy', 1, true, '1 A bought for a total of 3 B'],
  ])('%s order, %s filled, fullyFilled=%s', (kind, filledPercentage, fullyFilled, expected) => {
    expect(renderText(kind, filledPercentage, fullyFilled)).toBe(expected)
  })
})
