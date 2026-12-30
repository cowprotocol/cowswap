import { atom } from 'jotai'

import { DefaultBridgeProvider } from '@cowprotocol/sdk-bridging'

import { nearIntentsBridgeProvider } from 'tradingSdk/bridgingSdk'

export const bridgeProvidersAtom = atom(new Set<DefaultBridgeProvider>([nearIntentsBridgeProvider]))

export const bridgeProvidersReadyAtom = atom(false)

export const hasBridgeProvidersAtom = atom((get) => get(bridgeProvidersAtom).size > 0)
