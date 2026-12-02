import React, { ReactNode } from 'react'

import { SupportedChainId } from '@cowprotocol/cow-sdk'
import { Icon, UI } from '@cowprotocol/ui'

import { faHistory } from '@fortawesome/free-solid-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import styled from 'styled-components/macro'

import { AddressLink } from '../../../common/AddressLink'
import { DetailRow } from '../../../common/DetailRow'
import { RowWithCopyButton } from '../../../common/RowWithCopyButton'
import { DetailsTableTooltips } from '../detailsTableTooltips'
import { LinkButton, Wrapper } from '../styled'

interface FromItemProps {
  chainId: SupportedChainId
  isSigning: boolean
  isBridgingOrder: boolean
  owner: string
  orderHistoryLink?: string
  tooltipText?: string
  onCopy(label: string): void
}

export function FromItem({
  chainId,
  isSigning,
  isBridgingOrder,
  onCopy,
  owner,
  orderHistoryLink,
  tooltipText,
}: FromItemProps): ReactNode {
  return (
    <DetailRow label="From" tooltipText={tooltipText ?? DetailsTableTooltips.from}>
      <AddressWithWarning>
        {isSigning && <Icon image="ALERT" color={UI.COLOR_ALERT_TEXT} />}
        <RowWithCopyButton
          textToCopy={owner}
          onCopy={() => onCopy('ownerAddress')}
          contentsToDisplay={
            <AddressLink address={owner} chainId={chainId} showIcon showNetworkName={isBridgingOrder} />
          }
        />
      </AddressWithWarning>
      <Wrapper>
        <LinkButton to={orderHistoryLink ?? `/address/${owner}`}>
          <FontAwesomeIcon icon={faHistory} />
          Order history
        </LinkButton>
      </Wrapper>
    </DetailRow>
  )
}

const AddressWithWarning = styled.div`
  display: flex;
  align-items: center;
  gap: 0.6rem;
  min-width: 0;
`
