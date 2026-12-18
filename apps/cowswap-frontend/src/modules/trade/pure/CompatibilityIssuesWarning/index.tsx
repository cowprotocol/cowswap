import { memo } from 'react'

import { genericPropsChecker } from '@cowprotocol/common-utils'
import { Currency } from '@cowprotocol/currency'
import { SimpleStyledText } from '@cowprotocol/ui'

import { msg } from '@lingui/core/macro'
import { Trans } from '@lingui/react/macro'
import { Link as ReactRouterLink } from 'react-router'

import UnsupportedCurrencyFooter from 'legacy/components/swap/UnsupportedCurrencyFooter'

export interface CompatibilityIssuesWarningProps {
  currencyIn: Currency
  currencyOut: Currency
  isSupportedWallet: boolean
}

export const CompatibilityIssuesWarning = memo((props: CompatibilityIssuesWarningProps) => {
  const { currencyIn, currencyOut, isSupportedWallet } = props
  const currenciesPair = [currencyIn, currencyOut]

  if (!isSupportedWallet) {
    {
      /*TODO: I think FAQ doesn't exist anymore. Point to docs instead?*/
    }
    return (
      <UnsupportedCurrencyFooter
        show={true}
        currencies={currenciesPair}
        showDetailsText={msg`Read more about unsupported wallets`}
        detailsText={
          <SimpleStyledText $spacing="wide">
            <Trans>
              <p>CoW Swap requires offline signatures, which is currently not supported by some wallets.</p>
              <p>
                Read more in the{' '}
                <ReactRouterLink target="_blank" to="/faq/protocol#wallet-not-supported">
                  FAQ
                </ReactRouterLink>
                .
              </p>
            </Trans>
          </SimpleStyledText>
        }
        detailsTitle={msg`This wallet is not yet supported`}
      />
    )
  }

  return <UnsupportedCurrencyFooter show={true} currencies={currenciesPair} />
}, genericPropsChecker)
