import { DcaPastTradesDialog } from './DcaPastTradesDialog.pure'

import type { DcaPastTrade, DcaPastTradesPlan } from '../../dcaPastTrades.types'
import type { Meta, StoryObj } from '@storybook/react-vite'

const plan: DcaPastTradesPlan = {
  partSellAmount: '100',
  sellSymbol: 'USDC',
  buySymbol: 'WETH',
  cadence: 'Every day',
  recipient: 'alice.eth',
  recipientUrl: 'https://etherscan.io/address/alice.eth',
  explorerUrl: 'https://explorer.cow.fi',
  numOfParts: 365,
  priceProtectionKind: 'cap',
  priceLimit: '2,600',
  filled: 142,
  skipped: 8,
  open: 1,
  current: { number: 151, until: '14:00 UTC', amount: '100', explorerUrl: 'https://explorer.cow.fi' },
  scheduled: 214,
  until: Date.UTC(2027, 5, 27) / 1000,
  totalReceived: '5.84 WETH',
  avgFill: '2,433 USDC',
  surplus: '+0.42%',
  surplusUsd: '$59.68',
}
const trades: DcaPastTrade[] = Array.from({ length: 150 }, (_, index) => {
  const number = index + 1
  const base = { number, start: Date.UTC(2026, 10, 24 + number - 150, 14) / 1000 }
  return number % 20 === 0 || number === 150
    ? { ...base, status: 'skipped' }
    : {
        ...base,
        status: 'filled',
        sold: '100',
        received: '0.0411',
        fillPrice: '2433',
        surplus: '0.42',
        explorerUrl: plan.explorerUrl,
      }
})
const meta = {
  title: 'DCA/Past Trades',
  component: DcaPastTradesDialog,
  args: { plan, trades, onDismiss: () => undefined },
} satisfies Meta<typeof DcaPastTradesDialog>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const Mobile: Story = { globals: { viewport: { value: 'mobile1', isRotated: false } } }
export const Loading: Story = { args: { trades: undefined } }
export const Failed: Story = { args: { trades: undefined, failed: true, onRetry: () => undefined } }
