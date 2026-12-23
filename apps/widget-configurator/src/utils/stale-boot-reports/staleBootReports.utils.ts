import type { SupportedChainId } from '@cowprotocol/cow-sdk'

/** READY to the resent params taking effect measured ~0.5s on a dev build; the margin is for CI. */
export const BOOT_REPORTS_GRACE_MS = 5_000

export interface BootReportCheck {
  /** The chain the widget reported. */
  chainId: SupportedChainId
  /** The chain in the params the host last handed the widget. */
  hostChainId: SupportedChainId | undefined
  /** The host's chain before its latest change: what a widget rebuilt from lagging params boots on. */
  bootChainId: SupportedChainId | undefined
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
 * just left. Only that chain is held back, so a move to any other one still goes through, and only
 * for a bounded time, so a widget that never adopts the host's chain is not ignored for good.
 */
export function checkBootReport({
  chainId,
  hostChainId,
  bootChainId,
  now,
  staleUntil,
}: BootReportCheck): BootReportDecision {
  if (hostChainId === undefined || now >= staleUntil) return { isStale: false, staleUntil }
  if (chainId === hostChainId) return { isStale: false, staleUntil: 0 }

  const isBootChain = bootChainId === undefined || chainId === bootChainId

  return { isStale: isBootChain, staleUntil }
}
