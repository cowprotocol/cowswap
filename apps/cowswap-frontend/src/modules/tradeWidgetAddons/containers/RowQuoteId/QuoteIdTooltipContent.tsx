import { type ReactNode } from 'react'

import { i18n } from '@lingui/core'

import { displayTime } from '@cowprotocol/common-utils'

import { Trans } from '@lingui/react/macro'
import styled from 'styled-components/macro'

import { useIsQuoteUpdatePossible } from 'modules/trade'
import { useTradeQuoteCounter } from 'modules/tradeQuote'

import { type QuoteExpirationInput } from './RowQuoteId.utils'

const TooltipContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
`

const TooltipHeadline = styled.div`
  line-height: 1.35;
`

const TooltipMetaRow = styled.div`
  display: flex;
  gap: 8px;
  line-height: 1.25;
  font-size: 12px;
`

const TooltipMetaLabel = styled.span`
  opacity: 0.75;
`

const TooltipMetaValue = styled.span`
  font-weight: 500;
`

interface QuoteIdTooltipContentProps {
  expiration?: QuoteExpirationInput
}

export function QuoteIdTooltipContent({ expiration }: QuoteIdTooltipContentProps): ReactNode {
  const isQuoteUpdatePossible = useIsQuoteUpdatePossible()
  const quoteRefreshCounter = useTradeQuoteCounter()
  const refreshInLabel = displayTime(quoteRefreshCounter, false, i18n.locale)

  return (
    <TooltipContainer>
      <TooltipHeadline>
        <Trans>Share this reference when reporting an issue with this quote.</Trans>
      </TooltipHeadline>

      {expiration && isQuoteUpdatePossible ? (
        <TooltipMetaRow>
          <TooltipMetaLabel>
            <Trans>Refresh in:</Trans>
          </TooltipMetaLabel>
          <TooltipMetaValue>{refreshInLabel}</TooltipMetaValue>
        </TooltipMetaRow>
      ) : null}
    </TooltipContainer>
  )
}
