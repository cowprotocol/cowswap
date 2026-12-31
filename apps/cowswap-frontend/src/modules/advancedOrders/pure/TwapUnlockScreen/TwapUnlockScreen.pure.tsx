import { ReactNode, useId } from 'react'

import { UI } from '@cowprotocol/ui'

import { msg } from '@lingui/core/macro'
import { Trans, useLingui } from '@lingui/react/macro'

import { UnlockWidgetScreen } from 'modules/trade'
import { TWAP_LEARN_MORE_LINK } from 'modules/twap/const'

import * as Styled from './TwapUnlockScreen.styled'

const BENEFITS = [{ content: msg`Keep surplus` }, { content: msg`Protect from MEV` }, { content: msg`Cancel anytime` }]
const PART_OPACITIES = [1, 1, 1, 0.7, 0.4, 0.2]

export function TwapUnlockScreen({ onUnlock }: { onUnlock(): void }): ReactNode {
  const { t } = useLingui()
  const timelineGradient = useId()

  return (
    <UnlockWidgetScreen
      id="advanced-orders"
      title={t`Reduce price impact with TWAP orders`}
      subtitle={t`TWAP orders put more money in your pocket by splitting large orders into smaller parts. Seriously, that’s it.`}
      items={BENEFITS}
      illustration={
        <Styled.Diagram>
          <svg viewBox="0 0 408 80" aria-hidden="true">
            <defs>
              <linearGradient id={timelineGradient} gradientUnits="userSpaceOnUse" x1="102" x2="394">
                <stop offset="70%" stopColor="currentColor" stopOpacity=".4" />
                <stop offset="100%" stopColor="currentColor" stopOpacity=".08" />
              </linearGradient>
            </defs>
            <path
              d="M102 40H128 M154 40H394"
              stroke={`url(#${timelineGradient})`}
              strokeWidth="1.5"
              strokeDasharray="3.5 3.5"
            />
            <circle
              cx="66"
              cy="40"
              r="36"
              fill="currentColor"
              fillOpacity=".06"
              stroke="currentColor"
              strokeOpacity=".16"
              strokeDasharray="3 3"
            />
            <circle cx="66" cy="40" r="25" fill="currentColor" opacity=".1" />
            <circle cx="66" cy="40" r="15.5" fill={`var(${UI.COLOR_TEXT_OPACITY_70})`} opacity=".65" />
            <rect
              x="128"
              y="30"
              width="26"
              height="20"
              rx="10"
              fill="currentColor"
              fillOpacity=".08"
              stroke="currentColor"
              strokeOpacity=".22"
            />
            <path
              d="M136 40h10m-3.5-3.5 3.5 3.5-3.5 3.5"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {PART_OPACITIES.map((opacity, index) => {
              const x = 184 + index * 38
              return (
                <g key={x} opacity={opacity} fill="currentColor">
                  <path d={`M${x} 10v60`} stroke="currentColor" opacity=".12" />
                  <circle cx={x} cy="40" r="11" opacity=".16" />
                  <circle cx={x} cy="40" r="6.25" stroke={`var(${UI.COLOR_PAPER_DARKER})`} strokeWidth="2" />
                </g>
              )
            })}
          </svg>
          <Styled.Captions>
            <span>
              <Trans>Instead of 1 big swap</Trans>
            </span>
            <strong>
              <Trans>Split into parts over time</Trans>
            </strong>
          </Styled.Captions>
        </Styled.Diagram>
      }
      buttonLink={TWAP_LEARN_MORE_LINK}
      buttonLinkLabel={t`How TWAP works`}
      buttonText={t`TWAP now`}
      handleUnlock={onUnlock}
    />
  )
}
