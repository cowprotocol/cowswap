import { SupportedChainId } from '@cowprotocol/cow-sdk'
import { useConnectWalletForChain, useSwitchNetwork } from '@cowprotocol/wallet'

import { act, renderHook } from '@testing-library/react'

import { useCloseModal } from 'legacy/state/application/hooks'

import { CrossChainFamilySwitchState, useCrossChainFamilySwitch } from './useCrossChainFamilySwitch'
import { useLegacySetChainIdToUrl } from './useLegacySetChainIdToUrl'
import { useOnSelectNetwork } from './useOnSelectNetwork'

jest.mock('@cowprotocol/wallet')
jest.mock('@cowprotocol/snackbars', () => ({ useAddSnackbar: () => jest.fn() }))
jest.mock('./useLegacySetChainIdToUrl')
jest.mock('./useCrossChainFamilySwitch', () => ({
  ...jest.requireActual('./useCrossChainFamilySwitch'),
  useCrossChainFamilySwitch: jest.fn(),
}))
jest.mock('legacy/state/application/hooks')

const mockedUseSwitchNetwork = useSwitchNetwork as jest.MockedFunction<typeof useSwitchNetwork>
const mockedUseConnectWalletForChain = useConnectWalletForChain as jest.MockedFunction<typeof useConnectWalletForChain>
const mockedUseLegacySetChainIdToUrl = useLegacySetChainIdToUrl as jest.MockedFunction<typeof useLegacySetChainIdToUrl>
const mockedUseCloseModal = useCloseModal as jest.MockedFunction<typeof useCloseModal>
const mockedUseCrossChainFamilySwitch = useCrossChainFamilySwitch as jest.MockedFunction<
  typeof useCrossChainFamilySwitch
>

describe('useOnSelectNetwork', () => {
  let switchNetwork: jest.Mock
  let setChainIdToUrl: jest.Mock
  let closeModal: jest.Mock
  let connectWalletForChain: jest.Mock
  let crossChainFamilySwitch: jest.Mock

  beforeEach(() => {
    jest.clearAllMocks()

    switchNetwork = jest.fn().mockResolvedValue(undefined)
    setChainIdToUrl = jest.fn()
    closeModal = jest.fn()
    connectWalletForChain = jest.fn()
    crossChainFamilySwitch = jest.fn().mockResolvedValue(CrossChainFamilySwitchState.NOT_NEEDED)

    mockedUseSwitchNetwork.mockReturnValue(switchNetwork)
    mockedUseConnectWalletForChain.mockReturnValue(connectWalletForChain)
    mockedUseLegacySetChainIdToUrl.mockReturnValue(setChainIdToUrl)
    mockedUseCloseModal.mockReturnValue(closeModal)
    mockedUseCrossChainFamilySwitch.mockReturnValue(crossChainFamilySwitch)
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

  it('leaves the switch alone once the wallet was disconnected for the other family', async () => {
    crossChainFamilySwitch.mockResolvedValue(CrossChainFamilySwitchState.FINISHED)
    const { result } = renderHook(() => useOnSelectNetwork())

    await act(async () => {
      await result.current(SupportedChainId.SOLANA)
    })

    // the family switch already moved the URL and opened the connection modal
    expect(switchNetwork).not.toHaveBeenCalled()
    expect(setChainIdToUrl).not.toHaveBeenCalled()
    expect(connectWalletForChain).not.toHaveBeenCalled()
    expect(closeModal).toHaveBeenCalled()
  })

  it('stays on the current chain when the user declines disconnecting the wallet', async () => {
    crossChainFamilySwitch.mockResolvedValue(CrossChainFamilySwitchState.NOT_CONFIRMED)
    const { result } = renderHook(() => useOnSelectNetwork())

    await act(async () => {
      await result.current(SupportedChainId.SOLANA)
    })

    expect(switchNetwork).not.toHaveBeenCalled()
    expect(setChainIdToUrl).not.toHaveBeenCalled()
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
