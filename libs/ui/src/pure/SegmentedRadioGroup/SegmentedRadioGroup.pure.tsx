import type { ReactNode } from 'react'

import * as styledEl from './SegmentedRadioGroup.styled'

export interface SegmentedRadioGroupProps<Value extends string | number> {
  label: string
  options: readonly SegmentedRadioOption<Value>[]
  value: Value | null
  onChange(value: Value): void
  variant?: 'compact' | 'fullWidth'
}

interface SegmentedRadioOption<Value> {
  value: Value
  label: string
  icon?: ReactNode
  leadingIcon?: ReactNode
}

export function SegmentedRadioGroup<Value extends string | number>({
  label,
  options,
  value,
  onChange,
  variant = 'compact',
}: SegmentedRadioGroupProps<Value>): ReactNode {
  return (
    <styledEl.Group
      aria-label={label}
      $fullWidth={variant === 'fullWidth'}
      value={value}
      onValueChange={(next) => {
        const option = options.find((item) => item.value === next)
        if (option) onChange(option.value)
      }}
    >
      {options.map((option) => (
        <styledEl.Option
          key={option.value}
          value={option.value}
          aria-label={option.label}
          title={option.label}
          $iconOnly={Boolean(option.icon)}
        >
          {option.icon ??
            (option.leadingIcon ? (
              <styledEl.OptionLabel>
                <span aria-hidden="true">{option.leadingIcon}</span>
                {option.label}
              </styledEl.OptionLabel>
            ) : (
              option.label
            ))}
        </styledEl.Option>
      ))}
    </styledEl.Group>
  )
}
