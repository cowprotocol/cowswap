import { isValidElement, type ReactNode } from 'react'

import { MessageDescriptor } from '@lingui/core'

import svgCheckSrc from '@cowprotocol/assets/cow-swap/check.svg'
import { Command } from '@cowprotocol/types'
import { ButtonPrimary, ButtonSize, ExternalLink } from '@cowprotocol/ui'

import { Trans, useLingui } from '@lingui/react/macro'
import { ArrowUpRight } from 'react-feather'
import SVG from 'react-inlinesvg'

import * as styledEl from './styled'

export type BulletListItem = {
  content: MessageDescriptor | React.ReactNode
  isNew?: boolean
}

type UnlockWidgetProps = {
  id: string
  items: BulletListItem[]
  handleUnlock: Command
  title: string
  subtitle: string
  buttonLink?: string
  orderType?: string
  buttonLinkLabel?: string
  illustration?: ReactNode
  buttonText: string
}

// TODO: Add proper return type annotation
// eslint-disable-next-line @typescript-eslint/explicit-function-return-type
export function UnlockWidgetScreen({
  id,
  handleUnlock,
  buttonText,
  orderType,
  buttonLink,
  buttonLinkLabel,
  illustration,
  items,
  title,
  subtitle,
}: UnlockWidgetProps) {
  const { i18n } = useLingui()
  const Container = illustration ? styledEl.IllustratedContainer : styledEl.Container

  return (
    <Container as="section" aria-labelledby={`${id}-unlock-title`}>
      <styledEl.TitleSection>
        <h3 id={`${id}-unlock-title`}>{title}</h3>
        <strong>{subtitle}</strong>
      </styledEl.TitleSection>

      {illustration}

      {items && (
        <styledEl.List>
          {items.map(({ isNew, content }, index) => (
            <li key={index} data-is-new={isNew || null}>
              <span>
                <SVG src={svgCheckSrc} />
              </span>{' '}
              {isValidElement(content) ? content : i18n._(content as MessageDescriptor)}
            </li>
          ))}
        </styledEl.List>
      )}

      <styledEl.ControlSection>
        {buttonLink &&
          (buttonLinkLabel ? (
            <styledEl.LearnMore href={buttonLink}>
              {buttonLinkLabel}
              <ArrowUpRight size={14} aria-hidden="true" />
            </styledEl.LearnMore>
          ) : (
            <span>
              <Trans>
                Learn more about <ExternalLink href={buttonLink}>{orderType} orders ↗</ExternalLink>
              </Trans>
            </span>
          ))}
        <ButtonPrimary
          id={`unlock-${id}-btn`}
          buttonSize={illustration ? ButtonSize.BIG : undefined}
          onClick={handleUnlock}
        >
          {buttonText}
        </ButtonPrimary>
      </styledEl.ControlSection>
    </Container>
  )
}
