import { SupportedChainId } from '@cowprotocol/cow-sdk'
import { useConnectWalletForChain, useSwitchNetwork } from '@cowprotocol/wallet'

import { act, renderHook } from '@testing-library/react'

import { useCloseModal } from 'legacy/state/application/hooks'

import { useLegacySetChainIdToUrl } from './useLegacySetChainIdToUrl'
import { useOnSelectNetwork } from './useOnSelectNetwork'

jest.mock('@cowprotocol/wallet')
jest.mock('@cowprotocol/snackbars', () => ({ useAddSnackbar: () => jest.fn() }))
jest.mock('./useLegacySetChainIdToUrl')
jest.mock('legacy/state/application/hooks')

const mockedUseSwitchNetwork = useSwitchNetwork as jest.MockedFunction<typeof useSwitchNetwork>
const mockedUseConnectWalletForChain = useConnectWalletForChain as jest.MockedFunction<typeof useConnectWalletForChain>
const mockedUseLegacySetChainIdToUrl = useLegacySetChainIdToUrl as jest.MockedFunction<typeof useLegacySetChainIdToUrl>
const mockedUseCloseModal = useCloseModal as jest.MockedFunction<typeof useCloseModal>

describe('useOnSelectNetwork', () => {
  let switchNetwork: jest.Mock
  let setChainIdToUrl: jest.Mock
  let closeModal: jest.Mock
  let connectWalletForChain: jest.Mock

  beforeEach(() => {
    jest.clearAllMocks()

    switchNetwork = jest.fn().mockResolvedValue(undefined)
    setChainIdToUrl = jest.fn()
    closeModal = jest.fn()
    connectWalletForChain = jest.fn()

    mockedUseSwitchNetwork.mockReturnValue(switchNetwork)
    mockedUseConnectWalletForChain.mockReturnValue(connectWalletForChain)
    mockedUseLegacySetChainIdToUrl.mockReturnValue(setChainIdToUrl)
    mockedUseCloseModal.mockReturnValue(closeModal)
  })

  it('switches within the same chain family', async () => {
    const { result } = renderHook(() => useOnSelectNetwork())

    await act(async () => {
      await result.current(SupportedChainId.ARBITRUM_ONE)
    })

    expect(switchNetwork).toHaveBeenCalledWith(SupportedChainId.ARBITRUM_ONE)
    expect(setChainIdToUrl).toHaveBeenCalledWith(SupportedChainId.ARBITRUM_ONE)
  })

  it('switches across chain families without disconnecting the wallet', async () => {
    const { result } = renderHook(() => useOnSelectNetwork())

    await act(async () => {
      await result.current(SupportedChainId.SOLANA)
    })

    expect(switchNetwork).toHaveBeenCalledWith(SupportedChainId.SOLANA)
    expect(setChainIdToUrl).toHaveBeenCalledWith(SupportedChainId.SOLANA)
    expect(connectWalletForChain).toHaveBeenCalledWith(SupportedChainId.SOLANA)
  })

  it('keeps the url on the current chain when the switch fails', async () => {
    switchNetwork.mockRejectedValue(new Error('User rejected the request'))
    const { result } = renderHook(() => useOnSelectNetwork())

    await act(async () => {
      await result.current(SupportedChainId.SOLANA)
    })

    expect(setChainIdToUrl).not.toHaveBeenCalled()
  })

  it('closes the network selector unless the caller keeps it open', async () => {
    const { result } = renderHook(() => useOnSelectNetwork())

    await act(async () => {
      await result.current(SupportedChainId.SOLANA)
    })
    expect(closeModal).toHaveBeenCalled()

    closeModal.mockClear()

    await act(async () => {
      await result.current(SupportedChainId.MAINNET, true)
    })
    expect(closeModal).not.toHaveBeenCalled()
  })
})
