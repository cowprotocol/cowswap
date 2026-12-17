import { JSX } from 'react'

import { isInjectedWidget } from '@cowprotocol/common-utils'
import { jotaiStore } from '@cowprotocol/core'

import { DevTools } from 'jotai-devtools'
import devtoolsCss from 'jotai-devtools/styles.css?inline'

export function JotaiDevTools(): JSX.Element | null {
  if (isInjectedWidget()) return null

  return (
    <>
      <style>{devtoolsCss}</style>
      <DevTools position="bottom-left" store={jotaiStore} />
    </>
  )
}
