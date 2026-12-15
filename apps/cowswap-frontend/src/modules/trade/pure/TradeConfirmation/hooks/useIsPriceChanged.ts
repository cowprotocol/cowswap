import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'

interface PriceChangedResult {
  isPriceChanged: boolean
  resetPriceChanged(): void
}

export function useIsPriceChanged(
  inputAmount: string | undefined,
  outputAmount: string | undefined,
  defaultState: boolean = false,
  minimum?: string,
): PriceChangedResult {
  const initialAmounts = useRef({ inputAmount, outputAmount, minimum })

  const [isPriceChanged, setIsPriceChanged] = useState(defaultState)

  const resetPriceChanged = useCallback(() => {
    initialAmounts.current = { inputAmount, outputAmount, minimum }
    setIsPriceChanged(false)
  }, [inputAmount, outputAmount, minimum])

  useLayoutEffect(() => {
    const { inputAmount: initialInputAmount, outputAmount: initialOutputAmount } = initialAmounts.current

    if (
      inputAmount !== initialInputAmount ||
      outputAmount !== initialOutputAmount ||
      minimum !== initialAmounts.current.minimum
    ) {
      setIsPriceChanged(true)
    }
  }, [inputAmount, outputAmount, minimum])

  useEffect(() => {
    setIsPriceChanged(defaultState)
  }, [defaultState])

  return useMemo(() => ({ isPriceChanged, resetPriceChanged }), [isPriceChanged, resetPriceChanged])
}
