import { useState, type ReactElement } from 'react'

import { DAI, USDC_MAINNET, WETH_MAINNET, COW_TOKEN_MAINNET, WBTC } from '@cowprotocol/common-const'
import { ButtonPrimary, CopyButton, ExternalLink } from '@cowprotocol/ui'

import { AlertTriangle, Key } from 'react-feather'

import { CurrencyLogoPair } from 'common/pure/CurrencyLogoPair'

import { DcaOrderCard, type DcaOrderCardProps } from './DcaOrderCard.pure'
import { DcaOrderHeader } from './DcaOrderHeader.pure'

import { DcaOrderActionsMenu } from '../DcaOrderActions/DcaOrderActionsMenu.pure'
import { DcaOrderParts } from '../DcaOrderParts/DcaOrderParts.pure'
import { DcaPastTradesDialog } from '../DcaPastTrades/DcaPastTradesDialog.pure'
import { DcaBadge } from '../shared/DcaBadge.pure'
import { DcaEmptyState } from '../shared/DcaEmptyState.pure'

import type { DcaPastTrade } from '../../dcaPastTrades.types'
import type { Meta, StoryObj } from '@storybook/react-vite'

const explorerUrl = 'https://explorer.cow.fi/'
function CardExample(props: DcaOrderCardProps): ReactElement {
  const [expanded, setExpanded] = useState(props.expanded)
  const [dialog, setDialog] = useState(false)
  const {
    sellSymbol,
    buySymbol,
    priceProtectionKind,
    partSellAmount,
    tradeCount,
    recipient,
    totalReceived,
    avgFill,
    surplus,
  } = props
  const isCap = priceProtectionKind === 'cap'
  const onViewPastTrades = (): void => setDialog(true)
  const interval = props.cadence === 'Every week' ? 7 : props.cadence === 'Every 30 days' ? 30 : 1
  const trades = getTrades(props, interval)
  const current = props.open
    ? { number: trades.length + 1, until: '14:00 UTC', amount: partSellAmount, explorerUrl }
    : undefined
  const details = (
    <DcaOrderParts
      numOfParts={props.numOfParts}
      partSellAmount={partSellAmount}
      scheduled={props.scheduled}
      first={Date.UTC(2026, 10, 25, 14) / 1000 - (props.numOfParts - (props.scheduled ?? 0)) * interval * 86400}
      timing={{ t: interval * 86400, span: 0 }}
      trades={[...trades].reverse()}
      sellSymbol={sellSymbol}
      buySymbol={buySymbol}
      isCap={isCap}
      onViewPastTrades={onViewPastTrades}
      current={current}
    />
  )
  return (
    <div style={{ maxWidth: 960, margin: '0 auto' }}>
      <DcaOrderHeader history={!!props.history} />
      <DcaOrderCard
        {...props}
        recipient={
          typeof recipient === 'string' ? (
            <span>
              <ExternalLink href={explorerUrl}>{recipient}</ExternalLink>
              <span data-recipient-copy>
                {' '}
                <CopyButton value="0x71C000000000000000000000000000000000089A" iconSize={12} iconOnly />
              </span>
            </span>
          ) : (
            recipient
          )
        }
        actions={
          <DcaOrderActionsMenu
            onViewPastTrades={onViewPastTrades}
            pastTradesCount={tradeCount}
            link={explorerUrl}
            repeat={() => undefined}
            cancel={props.history ? null : () => undefined}
          />
        }
        onOpenTrade={current ? onViewPastTrades : undefined}
        expanded={expanded}
        onToggle={() => setExpanded(!expanded)}
        details={details}
        onViewPastTrades={tradeCount ? onViewPastTrades : undefined}
      />
      {dialog && (
        <DcaPastTradesDialog
          trades={[...trades].reverse()}
          onDismiss={() => setDialog(false)}
          plan={{
            ...props,
            current,
            recipient: recipient ? String(recipient) : undefined,
            recipientUrl: recipient ? explorerUrl : undefined,
            explorerUrl,
            totalReceived: String(totalReceived),
            avgFill: avgFill?.toString(),
            surplus: surplus?.toString(),
          }}
        />
      )}
    </div>
  )
}

function getTrades(props: DcaOrderCardProps, interval: number): DcaPastTrade[] {
  const { tradeCount, partSellAmount, priceProtectionKind } = props
  const isCap = priceProtectionKind === 'cap'
  return Array.from({ length: tradeCount ?? 0 }, (_, i): DcaPastTrade => {
    const start = Date.UTC(2026, 10, 24, 14) / 1000 - i * 86400 * interval
    const number = (tradeCount ?? 0) - i
    const skipped = props.skipped ?? 0
    const skip = skipped > 0 && i % Math.ceil((tradeCount ?? 0) / skipped) === 0
    const sellPrice = [2506, 2512, 2498, 2524][number - 1] ?? 2510
    const amount = Number(partSellAmount.replaceAll(',', ''))
    const price = isCap ? Number(props.priceLimit?.replaceAll(',', '')) * 0.936 : sellPrice
    return skip
      ? { number, start, status: 'skipped' }
      : {
          number,
          start,
          status: 'filled',
          sold: partSellAmount.replaceAll(',', ''),
          received: isCap ? (amount / price).toFixed(4) : (price * amount).toFixed(2),
          fillPrice: price.toFixed(1),
          surplus: '0.42',
          surplusUsd: '$0.42',
          explorerUrl,
        }
  })
}

const meta = {
  title: 'Cowswap/DCA/Orders',
  component: DcaOrderCard,
  render: CardExample,
  args: {
    partSellAmount: '100',
    sellSymbol: 'USDC',
    buySymbol: 'WETH',
    cadence: 'Every day',
    recipient: 'alice.eth',
    tokenPair: <CurrencyLogoPair sellToken={USDC_MAINNET} buyToken={WETH_MAINNET} />,
    priceProtectionKind: 'cap',
    priceLimit: '2,600',
    next: 'Open now',
    nextDetail: 'Until 14:00 UTC',
    status: <DcaBadge tone="active">Active</DcaBadge>,
    numOfParts: 365,
    filled: 142,
    skipped: 8,
    open: 1,
    scheduled: 214,
    tradeCount: 150,
    expanded: false,
    totalReceived: '5.854 WETH',
    avgFill: '2,425.7 USDC/WETH',
    surplus: '+0.41%',
    surplusUsd: '$58',
    onToggle: () => undefined,
  },
} satisfies Meta<typeof DcaOrderCard>

export default meta
type Story = StoryObj<DcaOrderCardProps>

export const Open: Story = { name: '32 · Open plans' }
export const Expanded: Story = { name: '32 · Expanded', args: { expanded: true } }
export const History: Story = {
  name: '34 · History',
  args: {
    history: true,
    avgFill: '2,412 USDC/WETH',
    status: <DcaBadge tone="success">Partially filled</DcaBadge>,
    next: 'Nov 15, 2026',
    nextDetail: '30 days',
    totalSold: '2,800 USDC',
    totalReceived: '1.16 WETH',
    numOfParts: 30,
    skipped: 2,
    surplus: '+0.38%',
    surplusUsd: '$10.64',
    open: 0,
    scheduled: 0,
    filled: 28,
    tradeCount: 30,
  },
}
export const NoFills: Story = {
  name: '34 · Cancelled without fills',
  args: {
    ...History.args,
    status: <DcaBadge tone="danger">Cancelled</DcaBadge>,
    next: undefined,
    nextDetail: undefined,
    numOfParts: 12,
    recipient: undefined,
    cadence: 'Every week',
    filled: 0,
    skipped: 0,
    totalSold: '0 USDC',
    totalReceived: undefined,
    avgFill: undefined,
    surplus: undefined,
    surplusUsd: undefined,
    hideToggle: true,
    tradeCount: 0,
  },
}
export const NeedsApproval: Story = {
  name: '35 · Needs approval',
  args: {
    warning: (
      <>
        <span>
          Approval needed <span data-approval-action> · Approve USDC</span>
        </span>
      </>
    ),
    mobileAction: <ButtonPrimary>Approve USDC</ButtonPrimary>,
    status: (
      <DcaBadge tone="warning">
        <AlertTriangle size={14} />
        Needs approval
      </DcaBadge>
    ),
    warningTone: 'warning',
  },
}
export const Blocked: Story = {
  name: '35 · Safe blocked',
  args: {
    safe: true,
    recipient: undefined,
    next: 'Blocked',
    nextDetail: 'Ends Jan 2027',
    warning: 'Safe settings changed · Fix Safe setup',
    warningTone: 'danger',
    status: (
      <DcaBadge tone="danger">
        <AlertTriangle size={14} />
        Safe blocked
      </DcaBadge>
    ),
    partSellAmount: '500',
    cadence: 'Every week',
    priceLimit: '2,700',
    numOfParts: 12,
    filled: 3,
    skipped: 0,
    open: 0,
    scheduled: 9,
    tradeCount: 3,
  },
}
export const Signing: Story = {
  name: '38 · Safe signing',
  args: {
    status: (
      <DcaBadge tone="warning">
        <Key size={14} />
        Signing
      </DcaBadge>
    ),
    safe: true,
    recipient: undefined,
    cadence: 'Every week',
    priceLimit: '2,650',
    partSellAmount: '750',
    numOfParts: 12,
    hideToggle: true,
    warningTone: 'neutral',
    warning: '1 of 2 signed · Open in Safe',
    tradeCount: 0,
    filled: 0,
    open: 0,
    scheduled: 12,
    skipped: 0,
    next: 'After Safe',
    nextDetail: 'execution',
  },
}
export const Cancelling: Story = {
  name: '38 · Cancelling',
  args: {
    recipient: undefined,
    status: <DcaBadge>Cancelling…</DcaBadge>,
    next: 'Cancelling',
    nextDetail: 'Confirming…',
    open: 1,
    scheduled: 214,
    warningTone: 'neutral',
    warning: 'Stopping 214 trades · 1 open may fill',
  },
}
export const WaitingForPrice: Story = {
  name: '38 · Waiting for price',
  args: {
    recipient: undefined,
    warning: 'Waiting for price · Market 2,485 USDC',
    warningTone: 'neutral',
    priceLimit: '2,420',
    filled: 14,
    open: 1,
    skipped: 0,
    tradeCount: 14,
    scheduled: 15,
    numOfParts: 30,
  },
}
export const Scheduled: Story = {
  name: '38 · Scheduled',
  args: {
    recipient: undefined,
    status: <DcaBadge>Scheduled</DcaBadge>,
    next: 'Nov 25',
    nextDetail: '14:00 UTC',
    filled: 0,
    skipped: 0,
    open: 0,
    tradeCount: 0,
    isScheduled: true,
    scheduled: 30,
    numOfParts: 30,
    warningTone: 'neutral',
    warning: 'Starts in 6d · 30 scheduled',
    toggleLabel: 'View schedule',
  },
}
export const EmptyOpen: Story = {
  name: '39 · Empty open',
  render: () => <DcaEmptyState history={false} onCreate={() => undefined} />,
}
export const EmptyHistory: Story = {
  name: '40 · Empty history',
  render: () => <DcaEmptyState history onCreate={() => undefined} />,
}
export const ExpandedSell: Story = {
  name: '41 · Expanded sell',
  args: {
    sellSymbol: 'WETH',
    buySymbol: 'USDC',
    priceProtectionKind: 'floor',
    partSellAmount: '0.1',
    priceLimit: '2,400',
    tokenPair: <CurrencyLogoPair sellToken={WETH_MAINNET} buyToken={USDC_MAINNET} />,
    numOfParts: 12,
    filled: 4,
    skipped: 1,
    open: 0,
    scheduled: 7,
    tradeCount: 5,
    next: 'in 6d',
    nextDetail: 'Ends Jan 2027',
    totalReceived: '1,004 USDC',
    avgFill: '2,510 USDC/WETH',
    recipient: undefined,
    cadence: 'Every week',
    surplus: '+0.34%',
    surplusUsd: '$3.40',
    expanded: true,
  },
}
export const Mobile: Story = {
  name: '37 · Mobile open',
  decorators: [
    (Story) => (
      <div style={{ maxWidth: 368 }}>
        <Story />
      </div>
    ),
  ],
}
export const LowBalance: Story = {
  ...Mobile,
  name: '37 · Low balance',
  args: {
    partSellAmount: '250',
    sellSymbol: 'DAI',
    tokenPair: <CurrencyLogoPair sellToken={DAI} buyToken={WETH_MAINNET} />,
    cadence: 'Every 30 days',
    recipient: undefined,
    filled: 1,
    skipped: 0,
    scheduled: 5,
    numOfParts: 6,
    tradeCount: 1,
    open: 0,
    next: 'in 2h',
    nextDetail: 'Ends Mar 2027',
    priceLimit: '2,750',
    warning: 'Needs 190 more DAI for next trade',
    warningTone: 'warning',
    status: (
      <DcaBadge tone="warning">
        <AlertTriangle size={14} />
        Low balance
      </DcaBadge>
    ),
  },
}
export const LongRecipient: Story = {
  ...Mobile,
  name: '42 · Large values and long recipients',
  args: {
    partSellAmount: '1,250,000',
    sellSymbol: 'COW',
    tokenPair: COW_TOKEN_MAINNET && <CurrencyLogoPair sellToken={COW_TOKEN_MAINNET} buyToken={WETH_MAINNET} />,
    recipient: 'treasury.cow.eth',
    mobileAction: <ButtonPrimary>Approve COW</ButtonPrimary>,
    cadence: 'Every 30 days',
    filled: 14,
    skipped: 0,
    open: 0,
    scheduled: 10,
    numOfParts: 24,
    tradeCount: 14,
    next: 'in 4h',
    nextDetail: 'Ends Aug 2027',
    priceLimit: '8,450',
    warning: 'Needs 1,250,000 more COW approved',
    status: (
      <DcaBadge tone="warning">
        <AlertTriangle size={14} />
        Needs approval
      </DcaBadge>
    ),
    warningTone: 'warning',
  },
}
export const LongAmount: Story = {
  ...Mobile,
  name: '42 · Large amount',
  args: {
    partSellAmount: '12,500.50',
    buySymbol: 'WBTC',
    tokenPair: <CurrencyLogoPair sellToken={USDC_MAINNET} buyToken={WBTC} />,
    recipient: '0x71C…89A',
    cadence: 'Every week',
    filled: 28,
    skipped: 4,
    open: 1,
    scheduled: 19,
    numOfParts: 52,
    tradeCount: 32,
    priceLimit: '125,000',
  },
}
