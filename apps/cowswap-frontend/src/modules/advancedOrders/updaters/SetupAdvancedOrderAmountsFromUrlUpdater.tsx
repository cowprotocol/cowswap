import { useSetupTradeAmountsFromUrl } from 'modules/trade'

// TODO: Add proper return type annotation
// eslint-disable-next-line @typescript-eslint/explicit-function-return-type
export function SetupAdvancedOrderAmountsFromUrlUpdater({ isDca }: { isDca: boolean }) {
  useSetupTradeAmountsFromUrl({ onlySell: true, defaultSellAmount: isDca ? null : undefined })

  return null
}
