import { Fragment, ReactNode, useState } from 'react'

import { cowAppDataLatestScheme } from '@cowprotocol/cow-sdk'
import { Color, Media } from '@cowprotocol/ui'

import styled from 'styled-components/macro'

import { Order } from '../../../../api/operator'
import { useAppData } from '../../../../hooks/useAppData'
import { getOrderWrappers } from '../../../../utils/getOrderWrappers'
import { DetailRow } from '../../../common/DetailRow'
import { DetailsTableTooltips } from '../detailsTableTooltips'
import { Wrapper } from '../styled'

export interface SolverSummary {
  content: ReactNode
  isMissing: boolean
  hasMultipleFills: boolean
}

interface HookCounts {
  pre: number
  post: number
}

interface SummaryField {
  label: string
  content: ReactNode
}

interface TechnicalDetailsItemProps {
  order: Order
  solver: SolverSummary | undefined
  children: ReactNode
}

export function TechnicalDetailsItem({ order, solver, children }: TechnicalDetailsItemProps): ReactNode {
  const [isExpanded, setIsExpanded] = useState(false)
  const fullAppData = order.fullAppData ?? undefined
  const { appDataDoc } = useAppData(order.appData, fullAppData)

  const wrappersCount = getOrderWrappers(fullAppData).length
  const hookCounts = getHookCounts(appDataDoc?.metadata)

  const entries: SummaryField[] = [
    ...(solver ? [getSolverField(solver)] : []),
    ...(wrappersCount > 0
      ? [{ label: 'Wrappers', content: <Highlighted>Wrappers: {wrappersCount}</Highlighted> }]
      : []),
    ...(hookCounts
      ? [
          {
            label: 'Hooks',
            content:
              hookCounts.pre + hookCounts.post > 0 ? (
                <Highlighted>Hooks: {formatHookCounts(hookCounts)}</Highlighted>
              ) : (
                <Muted>Hooks: None</Muted>
              ),
          },
        ]
      : []),
    { label: 'AppData', content: <Muted>AppData</Muted> },
  ]

  return (
    <>
      <DetailRow label="Technical details" tooltipText={DetailsTableTooltips.technicalDetails}>
        <Summary>
          {isExpanded ? (
            <ExpandedSummary>{entries.map(({ label }) => label).join(', ')}</ExpandedSummary>
          ) : (
            entries.map(({ label, content }, index) => (
              <Fragment key={label}>
                {index > 0 && <Separator>·</Separator>}
                {content}
              </Fragment>
            ))
          )}
        </Summary>
        <Wrapper>
          <ToggleButton type="button" aria-expanded={isExpanded} onClick={() => setIsExpanded((value) => !value)}>
            {isExpanded ? '[-] Hide technical details' : '[+] Show technical details'}
          </ToggleButton>
        </Wrapper>
      </DetailRow>
      {isExpanded && children}
    </>
  )
}

function formatHookCounts({ pre, post }: HookCounts): string {
  return [pluralizeHooks(pre, 'pre-hook'), pluralizeHooks(post, 'post-hook')].filter(Boolean).join(', ')
}

function getHookCounts(metadata: unknown): HookCounts | undefined {
  if (!metadata) return undefined

  const { hooks } = metadata as cowAppDataLatestScheme.Metadata

  return { pre: hooks?.pre?.length ?? 0, post: hooks?.post?.length ?? 0 }
}

function getSolverField({ content, isMissing, hasMultipleFills }: SolverSummary): SummaryField {
  if (hasMultipleFills) {
    return {
      label: 'Solved by',
      content: (
        <SummaryEntry>
          <Muted>Solved by:</Muted>
          <Highlighted>Multiple solvers</Highlighted>
        </SummaryEntry>
      ),
    }
  }

  if (isMissing) return { label: 'Solved by', content: <Muted>Solved by: —</Muted> }

  return {
    label: 'Solved by',
    content: (
      <SummaryEntry>
        <Muted>Solved by:</Muted>
        {content}
      </SummaryEntry>
    ),
  }
}

function pluralizeHooks(count: number, label: string): string {
  if (count === 0) return ''

  return `${count} ${label}${count === 1 ? '' : 's'}`
}

const Summary = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.6rem;

  ${Media.upToSmall()} {
    width: 100%;
    flex-direction: column;
    align-items: flex-start;
  }
`

const SummaryEntry = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 0.6rem;
`

const Muted = styled.span`
  color: ${Color.explorer_textSecondary2};
  white-space: nowrap;
`

const Highlighted = styled.span`
  white-space: nowrap;
`

const Separator = styled(Muted)`
  ${Media.upToSmall()} {
    display: none;
  }
`

const ExpandedSummary = styled(Muted)`
  white-space: normal;
`

const ToggleButton = styled.button`
  background: none;
  border: none;
  padding: 0;
  font-size: 1.3rem;
  white-space: nowrap;
  color: ${Color.explorer_textActive};
  cursor: pointer;

  &:hover {
    text-decoration: underline;
  }

  &:focus:not(:focus-visible) {
    outline: none;
  }
`
