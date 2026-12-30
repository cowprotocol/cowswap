import { isSupportedChainId } from '@cowprotocol/common-utils'

interface TokenListChainInput {
  sourceChainId: number
  source: 'wallet' | 'selector'
  lockChainId: boolean | undefined
  widgetChainId: number | undefined
}

export function getTokenListChainId({
  sourceChainId,
  source,
  lockChainId,
  widgetChainId,
}: TokenListChainInput): number {
  if (source === 'selector') return sourceChainId

  if (lockChainId && isSupportedChainId(widgetChainId)) return widgetChainId

  return sourceChainId
}
