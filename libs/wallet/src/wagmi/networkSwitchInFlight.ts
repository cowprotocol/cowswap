import type { CaipNetworkId } from '@reown/appkit-common'

type Listener = () => void

interface PendingSwitch {
  token: symbol
  target: CaipNetworkId
}

let pending: PendingSwitch | undefined
const listeners = new Set<Listener>()

/**
 * Whether `caipNetworkId` is a chain the app has asked the wallet for and not heard back about.
 *
 * AppKit activates the target of a cross-namespace switch in its own state before the wallet is
 * asked anything, so that state reports a chain the wallet can still refuse. Only the pending
 * target is held back: every other network AppKit reports is either where we already are or a
 * change the wallet made on its own, and both must still be followed.
 */
export function isNetworkSwitchPendingFor(caipNetworkId: CaipNetworkId): boolean {
  return pending?.target === caipNetworkId
}

/** Fires once nothing is pending any more, which is when AppKit's network is final again. */
export function subscribeNetworkSwitchSettled(listener: Listener): () => void {
  listeners.add(listener)

  return () => {
    listeners.delete(listener)
  }
}

export async function withNetworkSwitchInFlight<T>(target: CaipNetworkId, switchNetwork: () => Promise<T>): Promise<T> {
  const token = Symbol('network switch')

  pending = { token, target }

  try {
    return await switchNetwork()
  } finally {
    // A wallet that never answers leaves its switch pending forever; the next switch takes the slot
    // from it, so one unanswered prompt cannot hold the app's chain back for the rest of the session
    if (pending?.token === token) {
      pending = undefined
      listeners.forEach((listener) => listener())
    }
  }
}
