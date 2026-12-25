import type { WalletClient } from 'viem'
import type { Config } from 'wagmi'

import { SupportedChainId } from '@cowprotocol/cow-sdk'
import type { CowShedHooks } from '@cowprotocol/sdk-cow-shed'

import { estimateGas } from 'viem/actions'

import { recoverFundsFromProxy } from './recoverFundsFromProxy.service'

jest.mock('viem/actions', () => ({ estimateGas: jest.fn() }))
jest.mock('../utils/assertFactoryDeployed', () => ({ assertFactoryDeployed: jest.fn() }))

const ACCOUNT = '0x1111111111111111111111111111111111111111'
const PROXY = '0x2222222222222222222222222222222222222222'
const FACTORY = '0x3333333333333333333333333333333333333333'
const TOKEN = '0x4444444444444444444444444444444444444444'
const CALL_DATA = '0x1234'
const TX_HASH = `0x${'55'.repeat(32)}`

const sendTransaction = jest.fn().mockResolvedValue(TX_HASH)

describe('recoverFundsFromProxy', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('sends the transaction with its own gas estimate plus 20%', async () => {
    jest.mocked(estimateGas).mockResolvedValue(2_000_000n)

    await expect(recover(SupportedChainId.SEPOLIA)).resolves.toBe(TX_HASH)

    const transaction = expect.objectContaining({ to: FACTORY, data: CALL_DATA, account: { address: ACCOUNT } })
    expect(estimateGas).toHaveBeenCalledWith(expect.anything(), transaction)
    expect(sendTransaction).toHaveBeenCalledWith(transaction)
    expect(sendTransaction).toHaveBeenCalledWith(expect.objectContaining({ gas: 2_400_000n }))
  })

  it.each([
    ['Ethereum', SupportedChainId.MAINNET, 2_800_000n],
    ['Sepolia', SupportedChainId.SEPOLIA, 2_800_000n],
    ['Avalanche', SupportedChainId.AVALANCHE, 1_200_000n],
  ])('falls back to a fixed limit on %s when the estimate fails', async (_, chainId, gas) => {
    jest.mocked(estimateGas).mockRejectedValue(new Error('RPC unavailable'))

    await recover(chainId)

    expect(sendTransaction).toHaveBeenCalledWith(expect.objectContaining({ gas }))
  })
})

function recover(chainId: SupportedChainId): Promise<string> {
  return recoverFundsFromProxy({
    config: {} as Config,
    cowShedHooks: {
      signCalls: async () => '0xsignature',
      encodeExecuteHooksForFactory: () => CALL_DATA,
    } as unknown as CowShedHooks,
    walletClient: { account: { address: ACCOUNT }, chain: { id: chainId }, sendTransaction } as unknown as WalletClient,
    account: ACCOUNT,
    proxyAddress: PROXY,
    factoryAddress: FACTORY,
    selectedTokenAddress: TOKEN,
    tokenBalanceAtoms: '1000',
    isNativeToken: false,
    delayBetweenSignaturesMs: 0,
  })
}
