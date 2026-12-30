import { atom, useAtomValue } from 'jotai'
import { useMemo } from 'react'

import type { TradeType } from '@cowprotocol/widget-lib'

import { getInjectedWidgetDeadline } from '../state/injectedWidgetDeadline.atoms'

/** The deadline forced by the widget, in minutes. */
export function useInjectedWidgetDeadline(tradeType: TradeType): number | undefined {
  const deadlineAtom = useMemo(() => atom((get) => getInjectedWidgetDeadline(get, tradeType)), [tradeType])
  return useAtomValue(deadlineAtom)
}
