import { SupportedChainId } from '@cowprotocol/cow-sdk'

import { checkBootReport } from './staleBootReports.utils'

const NOW = 1_000_000
const OPEN = NOW + 1

describe('checkBootReport', () => {
  it('holds back a report from the chain the widget booted on', () => {
    expect(
      checkBootReport({
        chainId: SupportedChainId.SOLANA,
        hostChainId: SupportedChainId.MAINNET,
        bootChainId: SupportedChainId.SOLANA,
        now: NOW,
        staleUntil: OPEN,
      }),
    ).toEqual({ isStale: true, staleUntil: OPEN })
  })

  it('closes the window once the widget reports the host chain', () => {
    expect(
      checkBootReport({
        chainId: SupportedChainId.MAINNET,
        hostChainId: SupportedChainId.MAINNET,
        bootChainId: SupportedChainId.SOLANA,
        now: NOW,
        staleUntil: OPEN,
      }),
    ).toEqual({ isStale: false, staleUntil: 0 })
  })

  it('lets a move to a third chain through, keeping the window for boot reports still to come', () => {
    expect(
      checkBootReport({
        chainId: SupportedChainId.GNOSIS_CHAIN,
        hostChainId: SupportedChainId.MAINNET,
        bootChainId: SupportedChainId.SOLANA,
        now: NOW,
        staleUntil: OPEN,
      }),
    ).toEqual({ isStale: false, staleUntil: OPEN })
  })

  it('holds back any other chain when the boot chain is unknown', () => {
    expect(
      checkBootReport({
        chainId: SupportedChainId.GNOSIS_CHAIN,
        hostChainId: SupportedChainId.MAINNET,
        bootChainId: undefined,
        now: NOW,
        staleUntil: OPEN,
      }).isStale,
    ).toBe(true)
  })

  it('follows every report once the window has run out', () => {
    expect(
      checkBootReport({
        chainId: SupportedChainId.SOLANA,
        hostChainId: SupportedChainId.MAINNET,
        bootChainId: SupportedChainId.SOLANA,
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
        bootChainId: undefined,
        now: NOW,
        staleUntil: OPEN,
      }).isStale,
    ).toBe(false)
  })
})
