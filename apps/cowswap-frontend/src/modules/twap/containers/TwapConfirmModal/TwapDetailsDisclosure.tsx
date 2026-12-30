import { type ReactNode, useEffect, useState } from 'react'

import { Collapsible } from '@cowprotocol/ui'

import * as styledEl from './TwapTradeConfirmationDetails.styled'

interface TwapDetailsDisclosureProps {
  children: ReactNode
  isCollapsible: boolean
  label: ReactNode
  className?: string
}

export function TwapDetailsDisclosure({
  children,
  isCollapsible,
  label,
  className,
}: TwapDetailsDisclosureProps): ReactNode {
  const [isExpanded, setIsExpanded] = useState(!isCollapsible)

  useEffect(() => {
    // Keep content visible outside collapsible mode; start collapsed when entering it.
    setIsExpanded(!isCollapsible)
  }, [isCollapsible])

  return (
    <styledEl.Root className={className}>
      <Collapsible.Root
        disabled={!isCollapsible}
        open={!isCollapsible || isExpanded}
        onOpenChange={(open) => {
          if (!isCollapsible) return
          setIsExpanded(open)
        }}
        $isCollapsible={isCollapsible}
      >
        <styledEl.TriggerSlot $isVisible={isCollapsible} aria-hidden={!isCollapsible}>
          <Collapsible.Trigger>
            {label}
            <Collapsible.Chevron aria-hidden />
          </Collapsible.Trigger>
        </styledEl.TriggerSlot>
        <Collapsible.Panel keepMounted>
          <styledEl.Body $withTopPadding={isCollapsible}>{children}</styledEl.Body>
        </Collapsible.Panel>
      </Collapsible.Root>
    </styledEl.Root>
  )
}
