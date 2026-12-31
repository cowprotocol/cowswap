import { ReactNode } from 'react'

import { font, UI } from '@cowprotocol/ui'

import { msg } from '@lingui/core/macro'
import { Trans, useLingui } from '@lingui/react/macro'
import styled from 'styled-components/macro'

import { UnlockWidgetScreen } from 'modules/trade'

const Chart = styled.div`
  position: relative;
  margin: 8px 10px 0;
  color: var(${UI.COLOR_PRIMARY_PAPER});

  svg {
    display: block;
    width: 100%;
  }

  span {
    position: absolute;
    top: 61%;
    inset-inline-end: 1%;
    ${font('FONT_SMALL')};
    font-weight: 600;
  }
`

const BENEFITS = [
  { content: msg`Stays in wallet` },
  { content: msg`Protect from MEV` },
  { content: msg`Cancel anytime` },
]

const PRICE_POINTS = [
  [58, 24],
  [128, 80],
  [198, 12],
  [268, 76],
  [338, 38],
]

export function DcaUnlockScreen({ onUnlock }: { onUnlock(): void }): ReactNode {
  const { t } = useLingui()
  return (
    <UnlockWidgetScreen
      id="dca"
      title={t`Reduce market timing risk with DCA`}
      subtitle={t`Buy or sell daily, weekly, or every 30 days to average your price over time.`}
      items={BENEFITS}
      illustration={<AveragePriceIllustration />}
      buttonLink="https://cow.fi/learn/how-to-dca-with-twap-orders-on-cow-swap"
      buttonLinkLabel={t`How DCA works`}
      buttonText={t`DCA now`}
      handleUnlock={onUnlock}
    />
  )
}

function AveragePriceIllustration(): ReactNode {
  return (
    <Chart>
      <svg viewBox="0 0 388 98" aria-hidden="true">
        {PRICE_POINTS.map(([x]) => (
          <path key={x} d={`M${x} 4V98`} stroke="currentColor" opacity=".14" />
        ))}
        <path
          d="M92 52C104 69 114 80 128 80S152 67 161 52M232 52C243 66 255 76 268 76S292 65 306 52"
          fill="currentColor"
          opacity=".1"
        />
        <path d="M0 52H388" stroke="currentColor" strokeDasharray="4 4" opacity=".55" />
        <path
          d="M4 38C24 38 38 24 58 24C87 24 102 80 128 80C157 80 170 12 198 12C226 12 241 76 268 76C295 76 310 38 338 38C355 38 368 30 384 30"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          opacity=".48"
        />
        {PRICE_POINTS.map(([x, y]) => (
          <g key={x}>
            {y > 52 && <circle cx={x} cy={y} r={15} fill="currentColor" opacity=".15" />}
            <circle
              cx={x}
              cy={y}
              r={y > 52 ? 8 : 5}
              fill="currentColor"
              stroke={`var(${UI.COLOR_PAPER_DARKER})`}
              strokeWidth="2"
            />
          </g>
        ))}
      </svg>
      <span>
        <Trans>Average price</Trans>
      </span>
    </Chart>
  )
}
