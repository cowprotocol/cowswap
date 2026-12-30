import type { SupportedChainId } from '@cowprotocol/cow-sdk'

/** READY to the resent params taking effect measured ~0.5s on a dev build; the margin is for CI. */
export const BOOT_REPORTS_GRACE_MS = 5_000

export interface BootReportCheck {
  /** The chain the widget reported. */
  chainId: SupportedChainId
  /** The chain in the params the host last handed the widget. */
  hostChainId: SupportedChainId | undefined
  /**
   * Chains the host left between the previous READY and this one. A widget rebuilt from lagging
   * params can only boot on one of these; the host changes chain more than once around a wallet
   * connect (the picked chain, then the wallet's own), so one previous value is not enough.
   */
  bootChainIds: readonly SupportedChainId[]
  now: number
  /** Unix ms until which boot reports may be stale; `0` once the widget has caught up. */
  staleUntil: number
}

export interface BootReportDecision {
  isStale: boolean
  staleUntil: number
}

/**
 * A wallet change rebuilds the widget from the params `CowSwapWidget` held at that moment, which
 * trail the host's by a transition. Until the params `widget-lib` resends on READY land, the widget
 * keeps reporting the chain it booted on, and following that takes the user back to the chain they
 * just left. Only those chains are held back, so a move to any other one still goes through, and
 * only for a bounded time, so a widget that never adopts the host's chain is not ignored for good.
 */
export function checkBootReport({
  chainId,
  hostChainId,
  bootChainIds,
  now,
  staleUntil,
}: BootReportCheck): BootReportDecision {
  if (hostChainId === undefined || now >= staleUntil) return { isStale: false, staleUntil }
  if (chainId === hostChainId) return { isStale: false, staleUntil: 0 }

  return { isStale: bootChainIds.includes(chainId), staleUntil }
}

/** The host's chain changed: remember the one it left, once. */
export function recordLeftHostChain(
  leftChainIds: readonly SupportedChainId[],
  leftChainId: SupportedChainId | undefined,
): SupportedChainId[] {
  if (leftChainId === undefined || leftChainIds.includes(leftChainId)) return [...leftChainIds]

  return [...leftChainIds, leftChainId]
}
