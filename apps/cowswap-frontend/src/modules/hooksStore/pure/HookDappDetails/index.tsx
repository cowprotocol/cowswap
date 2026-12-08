import { useMemo } from 'react'

import { getSafeAbsoluteUrl } from '@cowprotocol/common-utils'
import { HookDappType, HookDappWalletCompatibility } from '@cowprotocol/hook-dapp-lib'
import { Command } from '@cowprotocol/types'
import { HelpTooltip } from '@cowprotocol/ui'

import { t } from '@lingui/core/macro'
import { Trans, useLingui } from '@lingui/react/macro'

import * as styled from './styled'

import { HookDapp } from '../../types/hooks'
import { HookDetailHeader } from '../HookDetailHeader'
import { InfoTable } from '../HookInfoTable/HookInfoTable.styled'

interface HookDappDetailsProps {
  dapp: HookDapp
  onSelect: Command
  walletType: HookDappWalletCompatibility
}

// TODO: Break down this large function into smaller functions
// TODO: Add proper return type annotation
// eslint-disable-next-line @typescript-eslint/explicit-function-return-type
export function HookDappDetails({ dapp, onSelect, walletType }: HookDappDetailsProps) {
  const { i18n } = useLingui()
  const tags = useMemo(() => {
    const { version, website, type, conditions } = dapp
    const safeWebsiteUrl = getSafeAbsoluteUrl(website)
    const walletCompatibility = conditions?.walletCompatibility || []

    // TODO: Add proper return type annotation
    // eslint-disable-next-line @typescript-eslint/explicit-function-return-type
    const getWalletCompatibilityTooltip = () => {
      const supportedWallets = {
        [HookDappWalletCompatibility.SMART_CONTRACT]: t`smart contracts (e.g. Safe)`,
        [HookDappWalletCompatibility.EOA]: t`EOA wallets`,
      }

      if (walletCompatibility.length === 0) {
        return t`No wallet compatibility information available.`
      }

      const [compatibleWith, alsoCompatibleWith] = walletCompatibility
        .map((type) => supportedWallets[type])
        .filter(Boolean)

      return alsoCompatibleWith
        ? t`This hook is compatible with both ${compatibleWith} and ${alsoCompatibleWith}.`
        : t`This hook is compatible with ${compatibleWith}.`
    }

    const isInternal = type === HookDappType.INTERNAL
    const typeLabel = isInternal ? t`Native` : t`External`
    const walletLabels = {
      [HookDappWalletCompatibility.SMART_CONTRACT]: t`Smart contract`,
      [HookDappWalletCompatibility.EOA]: 'EOA',
    }

    return [
      { label: t`Hook version`, value: version },
      { label: t`Website`, value: website, link: safeWebsiteUrl || undefined },
      {
        label: t`Type`,
        value: typeLabel,
        tooltip: isInternal
          ? t`Native hooks are integrated code and part of the CoW Swap codebase.`
          : t`External hooks are externally hosted code which needs to be independently verified by the user.`,
      },
      {
        label: t`Wallet support`,
        value:
          walletCompatibility.length > 0
            ? walletCompatibility.map((type) => walletLabels[type] ?? type).join(', ')
            : t`N/A`,
        tooltip: getWalletCompatibilityTooltip(),
      },
    ]
  }, [dapp])

  return (
    <styled.Wrapper>
      <HookDetailHeader dapp={dapp} onSelect={onSelect} walletType={walletType} />
      <styled.Body>
        <p>{dapp?.description ? i18n._(dapp.description) : ''}</p>
      </styled.Body>
      {dapp.version && (
        <styled.Tags>
          <h3>
            <Trans>Information</Trans>
          </h3>
          <InfoTable>
            <tbody>
              {tags
                .filter(({ value, link }) => value || link)
                .map(({ label, value, link, tooltip }) => (
                  <tr key={label as string}>
                    <td>
                      {label}
                      {tooltip && <HelpTooltip wrapInContainer text={tooltip} />}
                    </td>
                    <td>
                      {link ? (
                        <a href={link} target="_blank" rel="noopener noreferrer">
                          {value || link}
                        </a>
                      ) : (
                        value
                      )}
                    </td>
                  </tr>
                ))}
            </tbody>
          </InfoTable>
        </styled.Tags>
      )}
    </styled.Wrapper>
  )
}
