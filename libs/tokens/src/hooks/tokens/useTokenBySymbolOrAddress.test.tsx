import { createStore, Provider } from 'jotai'
import { ReactNode, Suspense } from 'react'

import { TokenWithLogo } from '@cowprotocol/common-const'
import { SupportedChainId } from '@cowprotocol/cow-sdk'

import { act, renderHook } from '@testing-library/react'

import { useTokenBySymbolOrAddress } from './useTokenBySymbolOrAddress'

import { updateEnvironmentAtom } from '../../state/environmentAtom'
import { addUserTokenAtom } from '../../state/tokens/userAddedTokensAtom'

const HOST_CHAIN = SupportedChainId.MAINNET
const WALLET_CHAIN = SupportedChainId.ROBINHOOD
const TOKEN_ADDRESS = '0x00000000000000000000000000000000000000e1'

describe('useTokenBySymbolOrAddress', () => {
  it('resolves a host-chain token only while the token environment is that chain', async () => {
    const store = createStore()
    store.set(updateEnvironmentAtom, { chainId: HOST_CHAIN })
    store.set(addUserTokenAtom, [new TokenWithLogo(undefined, HOST_CHAIN, TOKEN_ADDRESS, 18, 'HOST', 'Host token')])

    const wrapper = ({ children }: { children: ReactNode }): ReactNode => (
      <Provider store={store}>
        <Suspense fallback={null}>{children}</Suspense>
      </Provider>
    )

    const { result } = await act(async () =>
      renderHook(() => useTokenBySymbolOrAddress(TOKEN_ADDRESS, HOST_CHAIN), { wrapper }),
    )

    expect(result.current?.symbol).toBe('HOST')

    await act(async () => {
      store.set(updateEnvironmentAtom, { chainId: WALLET_CHAIN })
    })

    expect(result.current).toBeNull()

    await act(async () => {
      store.set(updateEnvironmentAtom, { chainId: HOST_CHAIN })
    })

    expect(result.current?.symbol).toBe('HOST')
  })
})
