import { fireEvent, render, screen } from '@testing-library/react'

import { AdvancedSectionForm } from './AdvancedSectionForm'

import { DEFAULT_CONFIGURATOR_FORM_VALUES } from '../../../configurator.constants'

describe('AdvancedSectionForm RPC URL', () => {
  it('applies the RPC URL when the field loses focus, not on every keystroke', () => {
    const onChange = jest.fn()
    render(<AdvancedSectionForm values={DEFAULT_CONFIGURATOR_FORM_VALUES} onChange={onChange} />)
    const input = screen.getByLabelText(/RPC URL/)

    fireEvent.change(input, { target: { value: 'https://rpc.example.com' } })

    expect(onChange).not.toHaveBeenCalled()

    fireEvent.blur(input)

    expect(onChange).toHaveBeenCalledWith('rpcUrlsText', {
      [DEFAULT_CONFIGURATOR_FORM_VALUES.chainId]: 'https://rpc.example.com',
    })
  })
})
