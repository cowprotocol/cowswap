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

    switchNetwork = jest.fn().mockResolvedValue(true)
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

  describe('tells the caller where the app ended up', () => {
    // A caller that moved the URL to the target chain before asking needs this to put it back
    async function selectSolana(): Promise<boolean> {
      const { result } = renderHook(() => useOnSelectNetwork())
      let switched = false

      await act(async () => {
        switched = await result.current(SupportedChainId.SOLANA)
      })

      return switched
    }

    it('reports a completed switch', async () => {
      await expect(selectSolana()).resolves.toBe(true)
    })

    it('reports a switch the wallet refused', async () => {
      switchNetwork.mockRejectedValue(new Error('Unsupported network'))

      await expect(selectSolana()).resolves.toBe(false)
    })

    it('reports a wallet that cannot change networks at all as not switched', async () => {
      switchNetwork.mockResolvedValue(false)

      await expect(selectSolana()).resolves.toBe(false)
    })

    it('reports a switch the user rejected in the wallet', async () => {
      switchNetwork.mockRejectedValue(Object.assign(new Error('User rejected the request'), { code: 4001 }))

      await expect(selectSolana()).resolves.toBe(false)
    })

    it('reports the declined family switch as not switched', async () => {
      crossChainFamilySwitch.mockResolvedValue(CrossChainFamilySwitchState.NOT_CONFIRMED)

      await expect(selectSolana()).resolves.toBe(false)
    })

    it('reports a finished family switch as switched, since it moved the app itself', async () => {
      crossChainFamilySwitch.mockResolvedValue(CrossChainFamilySwitchState.FINISHED)

      await expect(selectSolana()).resolves.toBe(true)
    })

    it('reports a failed disconnect as not switched', async () => {
      crossChainFamilySwitch.mockResolvedValue(CrossChainFamilySwitchState.DISCONNECT_FAILED)

      await expect(selectSolana()).resolves.toBe(false)
    })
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
