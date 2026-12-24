import type { Hex, SendTransactionParameters, WalletClient } from 'viem'
import { stringToHex } from 'viem'
import { type Config } from 'wagmi'

import { calculateGasMargin, delay, isProdLike } from '@cowprotocol/common-utils'
import { ContractsSigningScheme } from '@cowprotocol/sdk-contracts-ts'
import type { CowShedHooks } from '@cowprotocol/sdk-cow-shed'

import { estimateGas } from 'viem/actions'

import { estimateGasWithFallback } from 'common/utils/estimateGasWithFallback'
import { isStateGasChain } from 'common/utils/stateGasChains.utils'

import { getRecoverFundsCalls } from './getRecoverFundsCalls'

import { assertFactoryDeployed } from '../utils/assertFactoryDeployed'

const INFINITE_DEADLINE = 99999999999
const DEFAULT_GAS_LIMIT = 1_200_000n
const STATE_GAS_DEFAULT_GAS_LIMIT = 2_800_000n

export interface RecoverFundsFromProxyParams {
  config: Config
  cowShedHooks: CowShedHooks
  walletClient: WalletClient
  account: string
  proxyAddress: string
  factoryAddress: string
  selectedTokenAddress: string
  tokenBalanceAtoms: string
  isNativeToken: boolean
  delayBetweenSignaturesMs: number
  onBeforeTransactionSign?: () => void
}

export async function recoverFundsFromProxy({
  config,
  cowShedHooks,
  walletClient,
  account,
  proxyAddress,
  factoryAddress,
  selectedTokenAddress,
  tokenBalanceAtoms,
  isNativeToken,
  delayBetweenSignaturesMs,
  onBeforeTransactionSign,
}: RecoverFundsFromProxyParams): Promise<string> {
  if (!walletClient.chain || !walletClient.account) {
    throw new Error('Wallet client chain and account are required to recover funds')
  }

  if (!isProdLike) {
    await assertFactoryDeployed(config, factoryAddress, walletClient.chain.name ?? 'unknown')
  }

  const calls = getRecoverFundsCalls({
    isNativeToken,
    account,
    tokenBalance: tokenBalanceAtoms,
    selectedTokenAddress,
    proxyAddress,
  })

  // TODO: Prefer CowShedSdk.signCalls once it forwards a custom EIP-712 version (see apps/cowswap-frontend/src/modules/twap/services/twap/eoa/placeEoaTwapOrder.ts):
  const hex = stringToHex(Date.now().toString()).slice(2)
  const nonce = ('0x' + (hex + '0'.repeat(64)).slice(0, 64)) as `0x${string}`
  const validTo = INFINITE_DEADLINE

  const encodedSignature = await cowShedHooks.signCalls(
    calls,
    nonce,
    BigInt(validTo),
    ContractsSigningScheme.EIP712, // TODO: support other signing types
  )

  onBeforeTransactionSign?.()
  await delay(delayBetweenSignaturesMs)

  // Use the SDK's own encoder to build the calldata, matching how CowShedSdk.signCalls works internally:
  const callData = cowShedHooks.encodeExecuteHooksForFactory(calls, nonce, BigInt(validTo), account, encodedSignature)

  const transaction = {
    to: factoryAddress as Hex,
    data: callData as Hex,
    account: walletClient.account,
    chain: walletClient.chain,
  } satisfies SendTransactionParameters
  const gas = await estimateGasWithFallback(
    () => estimateGas(walletClient, transaction).then(calculateGasMargin),
    isStateGasChain(walletClient.chain.id) ? STATE_GAS_DEFAULT_GAS_LIMIT : DEFAULT_GAS_LIMIT,
  )

  return walletClient.sendTransaction({ ...transaction, gas })
}
