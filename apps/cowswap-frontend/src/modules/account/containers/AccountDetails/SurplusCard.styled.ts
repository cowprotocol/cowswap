import { ExternalLink as ExternalLinkBase, font, Media, UI } from '@cowprotocol/ui'

import { transparentize } from 'color2k'
import styled from 'styled-components/macro'

import { InfoCard as InfoCardBase } from './styled'

export const Wrapper = styled.div`
  margin: 12px auto 24px;
  width: 100%;
  display: grid;
  align-items: center;
  justify-content: center;
  grid-template-columns: 1fr;
  grid-template-rows: max-content;
  gap: 24px;
  box-sizing: border-box;
  padding: 0;
  color: inherit;

  ${Media.upToSmall()} {
    display: flex;
    flex-flow: column wrap;
    padding: 0;
  }
`

export const InfoCard = styled(InfoCardBase)`
  flex-flow: column wrap;
  align-items: center;
  justify-content: center;
  gap: 20px;
  background: ${({ theme }) => theme.gradient2};
`

export const Summary = styled.div`
  display: flex;
  flex-flow: column wrap;
  align-items: center;
  justify-content: center;
  color: inherit;
`

export const Label = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  text-align: center;
  color: inherit;
  opacity: 0.6;
  transition: opacity var(${UI.ANIMATION_DURATION}) ease-in-out;
  margin-bottom: 12px;
  ${font('FONT_SMALL_PLUS', 'medium')}

  &:hover {
    opacity: 1;
  }
`

export const Value = styled.div`
  display: flex;
  flex-flow: column wrap;
  align-items: center;
  justify-content: center;
  width: 100%;
  text-align: center;
  color: inherit;
  ${font('FONT_SMALL_PLUS', 'medium')}
`

export const TokenAmount = styled.span`
  ${font('FONT_TITLE', 'bold')}
  color: var(${UI.COLOR_SUCCESS});
  width: 100%;
  text-align: center;
  word-break: break-all;
`

export const Empty = styled.span`
  display: block;
  width: 100%;
  text-align: center;
  color: inherit;
  ${font('FONT_SMALL_PLUS', 'medium')}
`

export const FiatAmount = styled.small`
  ${font('FONT_NORMAL_PLUS', 'medium')}
  color: ${({ theme }) => transparentize(theme.text, 0.5)};
  margin-top: 8px;
`

export const Footer = styled.div`
  display: flex;
  flex-flow: column wrap;
  align-items: center;
  justify-content: center;
  color: inherit;
`

export const ExternalLink = styled(ExternalLinkBase)`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  // margin: 20px auto 0;
  text-align: center;
  color: inherit;
  ${font('FONT_SMALL_PLUS', 'medium')}
`
