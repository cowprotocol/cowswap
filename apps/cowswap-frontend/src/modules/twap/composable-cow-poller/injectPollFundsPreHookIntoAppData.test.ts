import { createPublicClient, decodeFunctionData, http, type Hex } from 'viem'

import { VIEM_CHAINS } from '@cowprotocol/common-const'
import {
  AbstractProviderAdapter,
  EvmChains,
  LATEST_APP_DATA_VERSION,
  setGlobalAdapter,
  SupportedChainId,
} from '@cowprotocol/cow-sdk'
import { ComposableCowPollerAbi } from '@cowprotocol/cowswap-abis'
import { EOA_TWAP_POLL_FUNDS_DAPP_ID } from '@cowprotocol/hook-dapp-lib'
import { ComposableCowPoller } from '@cowprotocol/sdk-composable'
import { ViemAdapter } from '@cowprotocol/sdk-viem-adapter'

import {
  POLL_FUNDS_HOOK_GAS_LIMIT,
  STATE_GAS_POLL_FUNDS_HOOK_GAS_LIMIT,
} from 'entities/twap/composable-cow-poller.constants'

import type { AppDataInfo, CowHook } from 'modules/appData'

import { toKeccak256 } from 'common/utils/toKeccak256'

import { injectPollFundsPreHookIntoAppData } from './injectPollFundsPreHookIntoAppData'

const POLLER_ADDRESS = '0xd8088f0d57dB91AC6404FB3a9723A890100a6bB3' as const
const SCHEDULE_ID = '0x4a6d31b249226ff992ea760b06288a012f917aa317e6be37829d163e51af97ad' as const

const EXISTING_PRE_HOOK: CowHook = {
  target: '0xaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa',
  callData: '0xdeadbeef',
  gasLimit: '100000',
  dappId: 'existing-pre',
}

const EXISTING_POST_HOOK: CowHook = {
  target: '0xbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb',
  callData: '0xcafebabe',
  gasLimit: '50000',
  dappId: 'existing-post',
}

function buildAppData(
  hooks?: AppDataInfo['doc']['metadata']['hooks'],
  referrer?: AppDataInfo['doc']['metadata']['referrer'],
): AppDataInfo {
  const doc: AppDataInfo['doc'] = {
    version: LATEST_APP_DATA_VERSION,
    appCode: 'CoW Swap',
    metadata: { hooks, referrer },
  }
  const fullAppData = JSON.stringify(doc)

  return {
    doc,
    fullAppData,
    appDataKeccak256: toKeccak256(fullAppData),
  }
}

function expectedPollFundsHook(): CowHook {
  return {
    target: POLLER_ADDRESS,
    callData: new ComposableCowPoller(POLLER_ADDRESS).encodePollFunds(SCHEDULE_ID),
    gasLimit: STATE_GAS_POLL_FUNDS_HOOK_GAS_LIMIT,
    dappId: EOA_TWAP_POLL_FUNDS_DAPP_ID,
  }
}

describe('injectPollFundsPreHookIntoAppData()', () => {
  beforeAll(() => {
    setGlobalAdapter(
      new ViemAdapter({
        provider: createPublicClient({
          chain: VIEM_CHAINS[EvmChains.MAINNET],
          transport: http('http://127.0.0.1:8545'),
        }),
      }) as AbstractProviderAdapter,
    )
  })

  it('prepends pollFunds before existing pre-hooks so JIT funding runs first', async () => {
    const appData = buildAppData({ pre: [EXISTING_PRE_HOOK] })

    const result = await injectPollFundsPreHookIntoAppData(appData, {
      chainId: SupportedChainId.MAINNET,
      pollerAddress: POLLER_ADDRESS,
      scheduleId: SCHEDULE_ID,
    })

    expect(result.doc.metadata.hooks?.pre).toEqual([expectedPollFundsHook(), EXISTING_PRE_HOOK])
  })

  it('keeps the referral code in the signed app data when CoW Shed funds each trade', async () => {
    const appData = buildAppData(undefined, { code: 'DCA123' })
    const result = await injectPollFundsPreHookIntoAppData(appData, {
      pollerAddress: POLLER_ADDRESS,
      scheduleId: SCHEDULE_ID,
    })

    expect(JSON.parse(result.fullAppData).metadata.referrer).toEqual({ code: 'DCA123' })
    expect(result.appDataKeccak256).toBe(toKeccak256(result.fullAppData))
  })

  it('keeps existing post-hooks unchanged', async () => {
    const appData = buildAppData({
      pre: [EXISTING_PRE_HOOK],
      post: [EXISTING_POST_HOOK],
    })

    const result = await injectPollFundsPreHookIntoAppData(appData, {
      chainId: SupportedChainId.MAINNET,
      pollerAddress: POLLER_ADDRESS,
      scheduleId: SCHEDULE_ID,
    })

    expect(result.doc.metadata.hooks?.post).toEqual([EXISTING_POST_HOOK])
  })

  it('injects pollFunds as the only pre-hook when appData has no hooks yet', async () => {
    const appData = buildAppData()

    const result = await injectPollFundsPreHookIntoAppData(appData, {
      chainId: SupportedChainId.MAINNET,
      pollerAddress: POLLER_ADDRESS,
      scheduleId: SCHEDULE_ID,
    })

    expect(result.doc.metadata.hooks?.pre).toEqual([expectedPollFundsHook()])
    expect(result.doc.metadata.hooks?.post).toBeUndefined()
  })

  it('encodes pollFunds(scheduleId) against the poller with the TWAP dapp id', async () => {
    const result = await injectPollFundsPreHookIntoAppData(buildAppData(), {
      chainId: SupportedChainId.MAINNET,
      pollerAddress: POLLER_ADDRESS,
      scheduleId: SCHEDULE_ID,
    })

    const pollFundsHook = result.doc.metadata.hooks?.pre?.[0]

    expect(pollFundsHook).toEqual(expectedPollFundsHook())

    const decoded = decodeFunctionData({
      abi: ComposableCowPollerAbi,
      data: expectedPollFundsHook().callData as Hex,
    })

    expect(decoded.functionName).toBe('pollFunds')
    expect(decoded.args).toEqual([SCHEDULE_ID])
  })

  it('keeps the lower gas limit on chains without state gas pricing', async () => {
    const result = await injectPollFundsPreHookIntoAppData(buildAppData(), {
      chainId: SupportedChainId.AVALANCHE,
      pollerAddress: POLLER_ADDRESS,
      scheduleId: SCHEDULE_ID,
    })

    expect(result.doc.metadata.hooks?.pre?.[0]?.gasLimit).toBe(POLL_FUNDS_HOOK_GAS_LIMIT)
  })

  it('re-hashes appData so staticInput picks up the injected pre-hook', async () => {
    const appData = buildAppData({ pre: [EXISTING_PRE_HOOK] })

    const result = await injectPollFundsPreHookIntoAppData(appData, {
      chainId: SupportedChainId.MAINNET,
      pollerAddress: POLLER_ADDRESS,
      scheduleId: SCHEDULE_ID,
    })

    expect(result.appDataKeccak256).not.toBe(appData.appDataKeccak256)
    expect(result.appDataKeccak256).toBe(toKeccak256(result.fullAppData))
    expect(result.fullAppData).toContain(EOA_TWAP_POLL_FUNDS_DAPP_ID)
    expect(result.fullAppData).toContain(SCHEDULE_ID.slice(2))
  })
})
