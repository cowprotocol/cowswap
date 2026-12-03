import { SupportedChainId } from '@cowprotocol/cow-sdk'
import {
  canSameWalletCoverNamespace,
  useDisconnectWallet,
  useOpenWalletConnectionModal,
  useWalletInfo,
} from '@cowprotocol/wallet'

import { renderHook } from '@testing-library/react'
import { useInjectedWidgetParams } from 'entities/injectedWidget'

import { useConfirmationRequest } from './useConfirmationRequest'
import { CrossChainFamilySwitchState, useCrossChainFamilySwitch } from './useCrossChainFamilySwitch'
import { useLegacySetChainIdToUrl } from './useLegacySetChainIdToUrl'

jest.mock('@cowprotocol/wallet', () => ({
  canSameWalletCoverNamespace: jest.fn(),
  getReownChainNamespace: (chainId: number) => (chainId === 1111 ? 'solana' : 'eip155'),
  useDisconnectWallet: jest.fn(),
  useOpenWalletConnectionModal: jest.fn(),
  useWalletInfo: jest.fn(),
}))
jest.mock('entities/injectedWidget', () => ({ useInjectedWidgetParams: jest.fn() }))
jest.mock('./useConfirmationRequest', () => ({ useConfirmationRequest: jest.fn() }))
jest.mock('./useLegacySetChainIdToUrl', () => ({ useLegacySetChainIdToUrl: jest.fn() }))

const canSameWalletCoverNamespaceMock = canSameWalletCoverNamespace as jest.Mock
const useInjectedWidgetParamsMock = useInjectedWidgetParams as jest.Mock
const useWalletInfoMock = useWalletInfo as jest.Mock
const useDisconnectWalletMock = useDisconnectWallet as jest.Mock
const useOpenWalletConnectionModalMock = useOpenWalletConnectionModal as jest.Mock
const useConfirmationRequestMock = useConfirmationRequest as jest.Mock
const useLegacySetChainIdToUrlMock = useLegacySetChainIdToUrl as jest.Mock

const EVM_ACCOUNT = '0x1111111111111111111111111111111111111111'
const SOLANA = SupportedChainId.SOLANA

describe('useCrossChainFamilySwitch', () => {
  let disconnectWallet: jest.Mock
  let openWalletConnectionModal: jest.Mock
  let triggerConfirmation: jest.Mock
  let setChainIdToUrl: jest.Mock

  beforeEach(() => {
    jest.clearAllMocks()

    disconnectWallet = jest.fn().mockResolvedValue(undefined)
    openWalletConnectionModal = jest.fn()
    triggerConfirmation = jest.fn().mockResolvedValue(true)
    setChainIdToUrl = jest.fn()

    useDisconnectWalletMock.mockReturnValue(disconnectWallet)
    useOpenWalletConnectionModalMock.mockReturnValue(openWalletConnectionModal)
    useConfirmationRequestMock.mockReturnValue(triggerConfirmation)
    useLegacySetChainIdToUrlMock.mockReturnValue(setChainIdToUrl)

    useWalletInfoMock.mockReturnValue({ chainId: SupportedChainId.MAINNET, account: EVM_ACCOUNT })
    canSameWalletCoverNamespaceMock.mockReturnValue(false)
    useInjectedWidgetParamsMock.mockReturnValue({})
  })

  it('leaves a wallet that covers the target namespace to the seamless path', async () => {
    canSameWalletCoverNamespaceMock.mockReturnValue(true)

    const { result } = renderHook(() => useCrossChainFamilySwitch())

    await expect(result.current(SOLANA)).resolves.toBe(CrossChainFamilySwitchState.NOT_NEEDED)
    expect(triggerConfirmation).not.toHaveBeenCalled()
    expect(disconnectWallet).not.toHaveBeenCalled()
  })

  it('disconnects and asks for another wallet when the connected one cannot sign on the target', async () => {
    const { result } = renderHook(() => useCrossChainFamilySwitch())

    await expect(result.current(SOLANA)).resolves.toBe(CrossChainFamilySwitchState.FINISHED)
    expect(disconnectWallet).toHaveBeenCalled()
    expect(setChainIdToUrl).toHaveBeenCalledWith(SOLANA)
    expect(openWalletConnectionModal).toHaveBeenCalled()
  })

  it('keeps the wallet connected and the chain unchanged when the switch is declined', async () => {
    triggerConfirmation.mockResolvedValue(false)

    const { result } = renderHook(() => useCrossChainFamilySwitch())

    await expect(result.current(SOLANA)).resolves.toBe(CrossChainFamilySwitchState.NOT_CONFIRMED)
    expect(disconnectWallet).not.toHaveBeenCalled()
    expect(setChainIdToUrl).not.toHaveBeenCalled()
  })

  it('does not change the URL when the disconnect fails', async () => {
    disconnectWallet.mockRejectedValue(new Error('disconnect failed'))

    const { result } = renderHook(() => useCrossChainFamilySwitch())

    await expect(result.current(SOLANA)).resolves.toBe(CrossChainFamilySwitchState.DISCONNECT_FAILED)
    expect(setChainIdToUrl).not.toHaveBeenCalled()
    expect(openWalletConnectionModal).not.toHaveBeenCalled()
  })

  it('stays out of the way within one chain family', async () => {
    const { result } = renderHook(() => useCrossChainFamilySwitch())

    await expect(result.current(SupportedChainId.ARBITRUM_ONE)).resolves.toBe(CrossChainFamilySwitchState.NOT_NEEDED)
    expect(triggerConfirmation).not.toHaveBeenCalled()
  })

  it('stays out of the way in dapp mode, where the host owns the wallet', async () => {
    useInjectedWidgetParamsMock.mockReturnValue({ standaloneMode: false })

    const { result } = renderHook(() => useCrossChainFamilySwitch())

    await expect(result.current(SOLANA)).resolves.toBe(CrossChainFamilySwitchState.NOT_NEEDED)
    expect(triggerConfirmation).not.toHaveBeenCalled()
    expect(disconnectWallet).not.toHaveBeenCalled()
  })

  it('stays out of the way when no wallet is connected', async () => {
    useWalletInfoMock.mockReturnValue({ chainId: SupportedChainId.MAINNET, account: undefined })

    const { result } = renderHook(() => useCrossChainFamilySwitch())

    await expect(result.current(SOLANA)).resolves.toBe(CrossChainFamilySwitchState.NOT_NEEDED)
    expect(triggerConfirmation).not.toHaveBeenCalled()
  })
})
