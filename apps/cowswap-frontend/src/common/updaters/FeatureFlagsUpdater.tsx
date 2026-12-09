import { useSetAtom } from 'jotai'
import { useLayoutEffect } from 'react'

import { persistCustomThemeFlags } from '@cowprotocol/common-const'
import { useFeatureFlags } from '@cowprotocol/common-hooks'
import { isInjectedWidget } from '@cowprotocol/common-utils'

import { useLDClient, useLDClientError } from 'launchdarkly-react-client-sdk'

import { featureFlagsAtom, featureFlagsStatusAtom } from '../state/featureFlagsState'

const FEATURE_FLAGS_TIMEOUT_MS = 5_000

export function FeatureFlagsUpdater(): null {
  const setFeatureFlags = useSetAtom(featureFlagsAtom)
  const setFeatureFlagsStatus = useSetAtom(featureFlagsStatusAtom)
  const flags = useFeatureFlags()
  const client = useLDClient()
  const clientError = useLDClientError()

  // Copy resolved flags before paint so consumers can switch from LD to Jotai without a flash.
  useLayoutEffect(() => {
    // Env/E2E overrides still resolve via useFeatureFlags when no LD client is configured.
    // Forward them so Jotai consumers (e.g. canonicalBatchScheduleQueryAtom) see the same values.
    setFeatureFlags(flags)

    if (client) {
      setFeatureFlagsStatus(clientError ? 'unavailable' : 'ready')
      // The widget never paints a seasonal theme, so it has nothing worth persisting for the next visit
      if (!isInjectedWidget() && !clientError) persistCustomThemeFlags(flags)
      return
    }

    const timeout = window.setTimeout(() => {
      setFeatureFlagsStatus('unavailable')
    }, FEATURE_FLAGS_TIMEOUT_MS)

    return () => window.clearTimeout(timeout)
  }, [client, clientError, flags, setFeatureFlags, setFeatureFlagsStatus])

  return null
}
