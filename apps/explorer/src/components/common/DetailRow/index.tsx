import React from 'react'

import { Media } from '@cowprotocol/ui'

import styled from 'styled-components/macro'

import ShimmerBar from '../../../explorer/components/common/ShimmerBar'
import { HelpTooltip } from '../../Tooltip'

export interface DetailRowProps {
  label: string
  tooltipText?: React.ReactNode
  children: React.ReactNode
  isLoading?: boolean
  stack?: boolean
  isNested?: boolean
}

export function DetailRow({
  label,
  tooltipText,
  children,
  isLoading,
  stack,
  isNested,
}: DetailRowProps): React.ReactNode {
  return (
    <tr>
      <FirstColumnTh $isNested={isNested}>
        <div>
          {tooltipText && <HelpTooltip tooltip={tooltipText} />} {label}
        </div>
      </FirstColumnTh>
      <td>
        <TdContent $stack={stack} $isNested={isNested}>
          {isLoading ? <ShimmerBar height={1.6} /> : (children ?? '-')}
        </TdContent>
      </td>
    </tr>
  )
}

const FirstColumnTh = styled.th<{ $isNested?: boolean }>`
  width: 0;
  min-width: 120px;

  & > div {
    display: flex;
    flex-direction: row;
    white-space: nowrap;
    padding-left: ${({ $isNested }) => ($isNested ? '1.6rem' : '0')};
  }
`

const TdContent = styled.div<{ $stack?: boolean; $isNested?: boolean }>`
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  flex-direction: ${({ $stack }) => ($stack ? 'column' : 'row')};

  ${Media.upToSmall()} {
    padding-left: ${({ $isNested }) => ($isNested ? '1.6rem' : '0')};
  }
`
