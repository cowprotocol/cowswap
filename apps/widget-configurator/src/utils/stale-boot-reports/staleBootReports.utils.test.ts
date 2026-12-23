import { SupportedChainId } from '@cowprotocol/cow-sdk'

import { checkBootReport, recordLeftHostChain } from './staleBootReports.utils'

const NOW = 1_000_000
const OPEN = NOW + 1

describe('checkBootReport', () => {
  it('holds back a report from a chain the host left before READY', () => {
    expect(
      checkBootReport({
        chainId: SupportedChainId.SOLANA,
        hostChainId: SupportedChainId.MAINNET,
        bootChainIds: [SupportedChainId.SOLANA],
        now: NOW,
        staleUntil: OPEN,
      }),
    ).toEqual({ isStale: true, staleUntil: OPEN })
  })

  it('holds back every chain left, not only the last one', () => {
    // Solana -> Ethereum (the user's pick) -> Arbitrum (the wallet's chain once EVM connects)
    expect(
      checkBootReport({
        chainId: SupportedChainId.SOLANA,
        hostChainId: SupportedChainId.ARBITRUM_ONE,
        bootChainIds: [SupportedChainId.SOLANA, SupportedChainId.MAINNET],
        now: NOW,
        staleUntil: OPEN,
      }).isStale,
    ).toBe(true)
  })

  it('closes the window once the widget reports the host chain', () => {
    expect(
      checkBootReport({
        chainId: SupportedChainId.MAINNET,
        hostChainId: SupportedChainId.MAINNET,
        bootChainIds: [SupportedChainId.SOLANA],
        now: NOW,
        staleUntil: OPEN,
      }),
    ).toEqual({ isStale: false, staleUntil: 0 })
  })

  it('lets a move to a chain the host never left through, keeping the window open', () => {
    expect(
      checkBootReport({
        chainId: SupportedChainId.GNOSIS_CHAIN,
        hostChainId: SupportedChainId.MAINNET,
        bootChainIds: [SupportedChainId.SOLANA],
        now: NOW,
        staleUntil: OPEN,
      }),
    ).toEqual({ isStale: false, staleUntil: OPEN })
  })

  it('follows every report once the window has run out', () => {
    expect(
      checkBootReport({
        chainId: SupportedChainId.SOLANA,
        hostChainId: SupportedChainId.MAINNET,
        bootChainIds: [SupportedChainId.SOLANA],
        now: OPEN,
        staleUntil: OPEN,
      }),
    ).toEqual({ isStale: false, staleUntil: OPEN })
  })

  it('follows every report while the host has not sent a chain yet', () => {
    expect(
      checkBootReport({
        chainId: SupportedChainId.SOLANA,
        hostChainId: undefined,
        bootChainIds: [SupportedChainId.SOLANA],
        now: NOW,
        staleUntil: OPEN,
      }).isStale,
    ).toBe(false)
  })
})

describe('recordLeftHostChain', () => {
  it('adds the chain the host left', () => {
    expect(recordLeftHostChain([SupportedChainId.SOLANA], SupportedChainId.MAINNET)).toEqual([
      SupportedChainId.SOLANA,
      SupportedChainId.MAINNET,
    ])
  })

  it('keeps each chain once', () => {
    expect(recordLeftHostChain([SupportedChainId.SOLANA], SupportedChainId.SOLANA)).toEqual([SupportedChainId.SOLANA])
  })

  it('ignores the opening undefined', () => {
    expect(recordLeftHostChain([], undefined)).toEqual([])
  })
})
