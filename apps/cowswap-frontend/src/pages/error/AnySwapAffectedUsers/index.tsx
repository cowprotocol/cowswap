import { ReactNode } from 'react'

import imgCow404Src from '@cowprotocol/assets/cow-swap/cow-404.png'
import { ButtonPrimary, ExternalLink as ExternalLinkTheme, Media, SimpleStyledText } from '@cowprotocol/ui'

import { t } from '@lingui/core/macro'
import { Trans } from '@lingui/react/macro'
import styled from 'styled-components/macro'

import { Page, Title, Content, GdocsListStyle } from 'modules/application'

const ExternalLink = styled(ExternalLinkTheme)``

const Wrapper = styled(Page)`
  ${GdocsListStyle};
  min-height: auto;
  padding-bottom: 32px;

  ${Media.upToSmall()} {
    padding-bottom: 24px;
  }

  ${Title} {
    margin-bottom: 50px;
    font-size: 26px;

    ${Media.upToSmall()} {
      font-size: 18px;
      text-align: center;
    }
  }

  ${Content} {
    margin-bottom: 0;

    pre {
      display: inline;
    }
  }

  ${ExternalLink} {
    text-decoration: underline;
    font-weight: 800;
    color: ${({ theme }) => theme.info};
  }
`

const Description = styled(SimpleStyledText).attrs({ $spacing: 'wide' as const })`
  line-height: 1.6;
`

const Container = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;

  ${ButtonPrimary} {
    width: 196px;
    padding: 9px;
    color: ${({ theme }) => theme.text1};

    &:hover {
    }
  }

  h2 {
    margin: 36px 0 32px;
  }

  img {
    max-width: 506px;
  }

  p {
    text-align: left;
  }

  ${Media.upToSmall()} {
    img {
      max-width: 287px;
    }
    h2 {
      font-size: 16px;
      text-align: center;
    }
  }
`

export default function AnySwapAffectedUsers(): ReactNode {
  return (
    <Wrapper>
      <Title>
        <Trans>Your account is affected by the AnySwap Hack</Trans>
      </Title>
      <Content>
        <Container>
          <img src={imgCow404Src} alt={t`CoW Swap 404 not found`} />
          <h2>
            <Trans>Read how to prevent losing funds</Trans>
          </h2>
        </Container>
        <Description>
          <p>
            <Trans>
              You have given an allowance to <pre>AnyswapV4Router</pre> which is affected by a critical vulnerability.
            </Trans>
          </p>
          <p>
            <Trans>In order to protect your funds, you will need to remove the approval on this contract.</Trans>
          </p>
          <p>
            <Trans>Please read more in this</Trans>{' '}
            <ExternalLink href="https://cointelegraph.com/news/multichain-asks-users-to-revoke-approvals-amid-critical-vulnerability">
              <Trans>link</Trans>
            </ExternalLink>
            .
          </p>
        </Description>
      </Content>
    </Wrapper>
  )
}
