import { ReactNode } from 'react'

import { shortenAddress } from '@cowprotocol/common-utils'
import { areAddressesEqual, isSupportedAddress } from '@cowprotocol/cow-sdk'

import { Trans } from '@lingui/react/macro'
import { Nullish } from 'types'

import { ExplorerLink } from 'legacy/components/ExplorerLink'

interface ReceiverInfoProps {
  receiver: Nullish<string>
  owner: string
  customPrefix?: ReactNode
  as?: 'div' | 'p'
}

export function ReceiverInfo({ receiver, owner, customPrefix, as: Root = 'div' }: ReceiverInfoProps): ReactNode {
  const toAddress = receiver && isSupportedAddress(receiver) ? shortenAddress(receiver) : receiver

  return (
    <>
      {toAddress && receiver && !areAddressesEqual(receiver, owner) && (
        <Root>
          {customPrefix ? (
            customPrefix
          ) : (
            <>
              <Trans>Receiver</Trans>:
            </>
          )}{' '}
          <ExplorerLink id={receiver} label={toAddress} type="address" />
        </Root>
      )}
    </>
  )
}
