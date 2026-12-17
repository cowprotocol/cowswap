import { ReactNode } from 'react'

import { i18n } from '@lingui/core'

import { SupportedChainId } from '@cowprotocol/cow-sdk'
import { FiatAmount, HelpTooltip, TokenAmount } from '@cowprotocol/ui'

import { Trans, useLingui } from '@lingui/react/macro'

import { useUsdAmount } from 'modules/usdAmount'

import { TotalSurplusUpdater, useTotalSurplus } from 'common/state/totalSurplusState'
import useNativeCurrency from 'lib/hooks/useNativeCurrency'

import * as styledEl from './SurplusCard.styled'

// Month is 0-indexed (Date constructor), constructed explicitly instead of parsed from a
// string like 'June 2025' because non-ISO date string parsing is implementation-defined
// and can yield Invalid Date in some browsers/locales.
const DEFAULT_START_DATE = new Date(2023, 2)
const ARBITRUM_ONE_START_DATE = new Date(2024, 4)
const BASE_START_DATE = new Date(2024, 11)
const POLYGON_START_DATE = new Date(2025, 5)
const AVALANCHE_START_DATE = new Date(2025, 5)
const BNB_START_DATE = new Date(2025, 8)
const PLASMA_START_DATE = new Date(2026, 0)
const INK_START_DATE = new Date(2026, 1)
const ROBINHOOD_START_DATE = new Date(2026, 11)

const START_DATE: Record<SupportedChainId, Date> = {
  [SupportedChainId.MAINNET]: DEFAULT_START_DATE,
  [SupportedChainId.GNOSIS_CHAIN]: DEFAULT_START_DATE,
  [SupportedChainId.ARBITRUM_ONE]: ARBITRUM_ONE_START_DATE,
  [SupportedChainId.BASE]: BASE_START_DATE,
  [SupportedChainId.SEPOLIA]: DEFAULT_START_DATE,
  [SupportedChainId.POLYGON]: POLYGON_START_DATE,
  [SupportedChainId.AVALANCHE]: AVALANCHE_START_DATE,
  [SupportedChainId.BNB]: BNB_START_DATE,
  [SupportedChainId.PLASMA]: PLASMA_START_DATE,
  [SupportedChainId.INK]: INK_START_DATE,
  [SupportedChainId.ROBINHOOD]: ROBINHOOD_START_DATE,
  // Solana trading not launched yet — surplus tracking doesn't apply.
  [SupportedChainId.SOLANA]: DEFAULT_START_DATE,
}
export function SurplusCard(): ReactNode {
  const { surplusAmount, isLoading } = useTotalSurplus()
  const { t } = useLingui()

  const showSurplusAmount = surplusAmount && surplusAmount.greaterThan(0)
  const surplusUsdAmount = useUsdAmount(showSurplusAmount ? surplusAmount : undefined).value
  const native = useNativeCurrency()
  const nativeSymbol = native.symbol || 'ETH'
  const startDate = START_DATE[native.chainId as SupportedChainId].toLocaleDateString(i18n.locale, {
    year: 'numeric',
    month: 'long',
  })

  return (
    <>
      <TotalSurplusUpdater />
      <styledEl.Wrapper>
        <styledEl.InfoCard>
          <styledEl.Summary>
            <styledEl.Label>
              <Trans>Your total surplus</Trans>{' '}
              <HelpTooltip
                text={t`The total surplus CoW Swap has generated for you in ${nativeSymbol} across all your trades since ${startDate}`}
                dimmed
              />
            </styledEl.Label>
            <styledEl.Value>
              {isLoading ? (
                <Trans>Loading...</Trans>
              ) : showSurplusAmount ? (
                <styledEl.TokenAmount>
                  +<TokenAmount amount={surplusAmount} tokenSymbol={surplusAmount?.currency} />
                </styledEl.TokenAmount>
              ) : (
                <styledEl.Empty>
                  <Trans>No surplus for the given time period</Trans>
                </styledEl.Empty>
              )}
            </styledEl.Value>
            {surplusUsdAmount && (
              <styledEl.FiatAmount>
                <FiatAmount amount={surplusUsdAmount} accurate={false} />
              </styledEl.FiatAmount>
            )}
          </styledEl.Summary>
          <styledEl.Footer>
            <styledEl.ExternalLink href="https://cow.fi/learn/announcing-cow-swap-surplus-notifications">
              <Trans>Learn about surplus on CoW Swap</Trans> ↗
            </styledEl.ExternalLink>
          </styledEl.Footer>
        </styledEl.InfoCard>
      </styledEl.Wrapper>
    </>
  )
}
