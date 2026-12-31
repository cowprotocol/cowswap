import { useState, type ReactElement } from 'react'

import { USDC_MAINNET, WETH_MAINNET, COW_TOKEN_MAINNET, WBTC } from '@cowprotocol/common-const'
import { ButtonPrimary } from '@cowprotocol/ui'

import { MoreVertical } from 'react-feather'

import { CurrencyLogoPair } from 'common/pure/CurrencyLogoPair'

import { DcaEmptyState } from './DcaEmptyState.pure'
import { DcaOrderCard, type DcaOrderCardProps } from './DcaOrderCard.pure'
import { DcaOrderHeader } from './DcaOrderHeader.pure'

import { DcaBadge } from '../DcaBadge.pure'
import { DcaTradePreview } from '../DcaTradePreview.pure'
import { DcaPastTradesDialog } from '../trades/DcaPastTradesDialog.pure'

import type { DcaPastTrade } from '../trades/dcaPastTrades.types'
import type { Meta, StoryObj } from '@storybook/react-vite'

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
  const trades = Array.from({ length: tradeCount ?? 0 }, (_, i): DcaPastTrade => {
    const start = Date.UTC(2026, 10, 15, 14) / 1000 - i * 86400
    const number = (tradeCount ?? 0) - i
    return i % 19 === 1
      ? { number, start, status: 'skipped' }
      : {
          number,
          start,
          status: 'filled',
          sold: partSellAmount.replaceAll(',', ''),
          received: isCap ? '0.0413' : '242',
          fillPrice: '2420',
          surplus: '0.38',
        }
  })
  const onViewPastTrades = (): void => setDialog(true)
  const details = (
    <DcaTradePreview
      trades={[...trades].reverse()}
      sellSymbol={sellSymbol}
      buySymbol={buySymbol}
      isCap={isCap}
      onViewPastTrades={onViewPastTrades}
      current={props.open ? { number: trades.length + 1, until: '14:00 UTC', amount: partSellAmount } : undefined}
    />
  )
  return (
    <div style={{ maxWidth: 960, margin: '0 auto' }}>
      <DcaOrderHeader history={!!props.history} />
      <DcaOrderCard
        {...props}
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
            recipient: String(recipient),
            totalReceived: String(totalReceived),
            avgFill: String(avgFill),
            surplus: String(surplus),
          }}
        />
      )}
    </div>
  )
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
    actions: <MoreVertical size={18} />,
    numOfParts: 365,
    filled: 142,
    skipped: 8,
    open: 1,
    scheduled: 214,
    tradeCount: 150,
    expanded: false,
    totalReceived: '5.854 WETH',
    avgFill: '2,425.7 USDC/WETH',
    surplus: '+0.008 WETH',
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
    status: <DcaBadge tone="success">Partially filled</DcaBadge>,
    next: 'Nov 15, 2026',
    nextDetail: '30 days',
    totalSold: '2,800 USDC',
    totalReceived: '1.16 WETH',
    numOfParts: 30,
    skipped: 2,
    surplus: '+0.38%',
    open: 0,
    scheduled: 0,
    filled: 28,
    tradeCount: 30,
  },
}
export const NeedsApproval: Story = {
  name: '35 · Needs approval',
  args: {
    warning: 'Approval needed',
    status: <DcaBadge tone="warning">Needs approval</DcaBadge>,
    warningTone: 'warning',
  },
}
export const Signing: Story = {
  name: '38 · Safe signing',
  args: {
    status: <DcaBadge>Signing</DcaBadge>,
    hideToggle: true,
    warningTone: 'neutral',
    warning: '1 of 2 signed · Open in Safe',
    tradeCount: 0,
    filled: 0,
    open: 0,
    scheduled: 365,
    skipped: 0,
    next: 'After Safe',
    nextDetail: 'execution',
  },
}
export const Cancelling: Story = {
  name: '38 · Cancelling',
  args: {
    status: <DcaBadge>Cancelling…</DcaBadge>,
    next: 'Cancelling',
    nextDetail: 'Confirming…',
    open: 0,
    scheduled: 215,
  },
}
export const Scheduled: Story = {
  name: '38 · Scheduled',
  args: {
    status: <DcaBadge>Scheduled</DcaBadge>,
    next: 'Nov 25',
    nextDetail: '14:00 UTC',
    filled: 0,
    skipped: 0,
    open: 0,
    tradeCount: 0,
    scheduled: 365,
    toggleLabel: 'View schedule',
  },
}
export const EmptyOpen: Story = {
  name: '39 · Empty open',
  render: () => <DcaEmptyState history={false} onCreate={() => undefined} />,
}
export const EmptyHistory: Story = { name: '40 · Empty history', render: () => <DcaEmptyState history /> }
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
    next: 'Nov 18',
    nextDetail: '14:00 UTC',
    totalReceived: '968 USDC',
    surplus: '+15 USDC',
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
export const LongRecipient: Story = {
  ...Mobile,
  name: '42 · Large values and long recipients',
  args: {
    partSellAmount: '1,250,000',
    sellSymbol: 'COW',
    tokenPair: COW_TOKEN_MAINNET && <CurrencyLogoPair sellToken={COW_TOKEN_MAINNET} buyToken={WETH_MAINNET} />,
    recipient: 'treasury.cow.eth',
    mobileAction: <ButtonPrimary>Approve COW</ButtonPrimary>,
    warning: 'Approval needed',
    status: <DcaBadge tone="warning">Needs approval</DcaBadge>,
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
    priceLimit: '97,500',
  },
}
