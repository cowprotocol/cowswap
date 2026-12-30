import type { CowSwapWidgetParams } from './types'

/**
 * The single answer both sides of the iframe use: the `solanaEnabled` URL flag read at boot and the
 * network list rendered from the params.
 *
 * Blind to whether a `solanaProvider` has arrived, which keeps Solana level with the EVM chains —
 * and keeps the flag from flipping on every host connect, each of which would cost an iframe
 * reload (`requiresIframeReload`).
 */
export function isSolanaEnabledForWidget(params: Partial<CowSwapWidgetParams>): boolean {
  return !!params.enableSolana
}

/**
 * Reads the flag back out of an iframe `src`. The wallet adapters are built from that URL at boot,
 * so a later `updateParams` cannot switch them on — only a reload can, and this is how that is told.
 */
export function isSolanaEnabledInWidgetSrc(src: string): boolean {
  const hashSearch = src.split('#')[1]?.split('?')[1]

  if (!hashSearch) return false

  return new URLSearchParams(hashSearch).get('solanaEnabled') === 'true'
}
