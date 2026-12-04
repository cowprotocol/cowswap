import { createStore, Provider } from 'jotai'

import { useConnection } from 'wagmi'

import { useAppKit } from '@reown/appkit/react'
import { fireEvent, render, screen } from '@testing-library/react'

import { ConnectButton } from './ConnectButton'

import { requiredWalletChainIdAtom } from '@/shared/lib/wallet'

jest.mock('wagmi', () => ({ useConnection: jest.fn() }))
jest.mock('@reown/appkit/react', () => ({ useAppKit: jest.fn() }))

const ADDRESS = '0x1234567890123456789012345678901234567890'

function renderButton(requiredChainId: number | null): jest.Mock {
  const open = jest.fn()
  const store = createStore()

  ;(useAppKit as jest.Mock).mockReturnValue({ open })
  ;(useConnection as jest.Mock).mockReturnValue({ address: ADDRESS, isConnected: true, chainId: 4663 })
  store.set(requiredWalletChainIdAtom, requiredChainId)

  render(
    <Provider store={store}>
      <ConnectButton />
    </Provider>,
  )

  return open
}

describe('ConnectButton', () => {
  it('shows the wrong network and opens the network list while the wallet is off the page network', () => {
    const open = renderButton(1)

    fireEvent.click(screen.getByRole('button', { name: /Wrong network/ }))

    expect(open).toHaveBeenCalledWith({ view: 'Networks' })
  })

  it('opens the account on a page that requires no network', () => {
    const open = renderButton(null)

    expect(screen.queryByText('Wrong network')).toBeNull()

    fireEvent.click(screen.getByRole('button'))

    expect(open).toHaveBeenCalledWith({ view: 'Account' })
  })
})
