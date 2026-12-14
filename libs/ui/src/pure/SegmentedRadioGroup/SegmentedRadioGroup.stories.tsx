import { useState, type ReactNode } from 'react'

import { BarChart2, TrendingUp } from 'react-feather'

import { SegmentedRadioGroup } from './SegmentedRadioGroup.pure'

import type { SegmentedRadioGroupProps } from './SegmentedRadioGroup.pure'
import type { Meta, StoryObj } from '@storybook/react-vite'

function SegmentedRadioGroupDemo({
  value: initialValue,
  onChange,
  ...args
}: SegmentedRadioGroupProps<string>): ReactNode {
  const [value, setValue] = useState(initialValue)

  return (
    <div style={args.variant === 'fullWidth' ? { width: 'min(420px, 85vw)' } : undefined}>
      <SegmentedRadioGroup
        {...args}
        value={value}
        onChange={(next) => {
          setValue(next)
          onChange(next)
        }}
      />
    </div>
  )
}

const meta = {
  title: 'UI/SegmentedRadioGroup',
  component: SegmentedRadioGroup<string>,
  parameters: { layout: 'centered' },
  args: {
    variant: 'compact',
    label: 'Price chart period',
    options: ['1H', '1D', '1W', '1M', '1Y', 'All'].map((period) => ({ value: period, label: period })),
    value: '1D',
    onChange: () => undefined,
  },
  render: (args) => <SegmentedRadioGroupDemo key={args.value} {...args} />,
} satisfies Meta<typeof SegmentedRadioGroup<string>>

export default meta

type Story = StoryObj<typeof meta>

export const Compact: Story = {}

export const FullWidth: Story = {
  args: {
    variant: 'fullWidth',
    label: 'Every',
    options: [
      { value: 'day', label: 'Day' },
      { value: 'week', label: 'Week' },
      { value: 'twoWeeks', label: '2 weeks' },
      { value: 'thirtyDays', label: '30 days' },
    ],
    value: 'day',
  },
}

export const IconOnly: Story = {
  args: {
    label: 'Price chart type',
    options: [
      { value: 'line', label: 'Area chart', icon: <TrendingUp aria-hidden="true" /> },
      { value: 'candles', label: 'Candlestick chart', icon: <BarChart2 aria-hidden="true" /> },
    ],
    value: 'line',
  },
}
