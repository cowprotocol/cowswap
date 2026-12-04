import { OrderKind, SupportedChainId } from '@cowprotocol/cow-sdk'
import { Token } from '@cowprotocol/currency'

import { render, screen } from '@testing-library/react'
import BigNumber from 'bignumber.js'

import { ParsedOrder } from 'utils/orderUtils/parseOrder'

import { SurplusField } from './SurplusField'

const outputToken = new Token(SupportedChainId.MAINNET, '0x0000000000000000000000000000000000000001', 18, 'OUT', 'Out')

function renderField(order: ParsedOrder): void {
  render(<SurplusField order={order} />)
}

function sellOrder(surplusAmount: string, surplusPercentage: string): ParsedOrder {
  return {
    kind: OrderKind.SELL,
    inputToken: outputToken,
    outputToken,
    executionData: { surplusAmount: new BigNumber(surplusAmount), surplusPercentage: new BigNumber(surplusPercentage) },
  } as unknown as ParsedOrder
}

describe('SurplusField', () => {
  it.each([
    ['negative', '-0.5'],
    ['below one raw unit', '0.495'],
    ['below one raw unit that rounds up', '0.75'],
  ])('shows - for a %s surplus amount', (_, amount) => {
    renderField(sellOrder(amount, '0'))

    expect(screen.getByText('-')).toBeTruthy()
    expect(screen.queryByText('<0.01%')).toBeNull()
  })

  it('shows <0.01% for a positive surplus whose percent rounds to zero', () => {
    renderField(sellOrder('1', '0'))

    expect(screen.getByText('<0.01%')).toBeTruthy()
  })
})
