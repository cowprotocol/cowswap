import { Color, Media, UI } from '@cowprotocol/ui'

import { PiRobotFill } from 'react-icons/pi'
import styled from 'styled-components/macro'

import { LinkWithPrefixNetwork } from '../../common/LinkWithPrefixNetwork'
import { SimpleTable } from '../../common/SimpleTable'

export const Wrapper = styled.div`
  display: flex;
  flex-direction: row;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 8px;
  margin-left: auto;

  ${Media.upToTiny()} {
    width: 100%;
    flex-direction: column;
  }
`

export const LinkButton = styled(LinkWithPrefixNetwork)`
  display: flex;
  align-items: center;
  justify-content: center;
  text-align: center;
  font-weight: ${({ theme }): string => theme.fontBold};
  font-size: 1.3rem;
  color: ${Color.explorer_orange1};
  border: 0.1rem solid ${() => Color.explorer_orange1};
  background-color: ${Color.explorer_orangeOpacity};
  border-radius: 0.4rem;
  padding: 0.8rem 1.5rem;
  transition-duration: 0.2s;
  transition-timing-function: ease-in-out;

  &:hover {
    opacity: 0.8;
    color: var(${UI.COLOR_NEUTRAL_100});
    text-decoration: none;
  }

  svg {
    margin-right: 0.5rem;
  }
`

export const ExternalLinkButton = styled.a`
  display: flex;
  align-items: center;
  justify-content: center;
  text-align: center;
  font-weight: ${({ theme }): string => theme.fontBold};
  font-size: 1.3rem;
  color: ${Color.explorer_orange1};
  border: 0.1rem solid ${() => Color.explorer_orange1};
  background-color: ${Color.explorer_orangeOpacity};
  border-radius: 0.4rem;
  padding: 0.8rem 1.5rem;
  transition-duration: 0.2s;
  transition-timing-function: ease-in-out;

  &:hover {
    opacity: 0.8;
    color: var(${UI.COLOR_NEUTRAL_100});
    text-decoration: none;
  }

  svg {
    margin-right: 0.5rem;
  }
`

export const WarningRow = styled.tr`
  background-color: ${Color.explorer_bg};
`

export const SolverBadge = styled(LinkWithPrefixNetwork)`
  display: inline-flex;
  align-items: center;
  gap: 0.8rem;
  text-decoration: none;

  &:hover {
    text-decoration: underline;
  }
`

export const SolverBadgeLogo = styled.img`
  width: 2.2rem;
  height: 2.2rem;
  border-radius: 50%;
  border: 0.1rem solid ${Color.explorer_border};
  object-fit: contain;
  background: ${Color.neutral100};
`

export const SolverBadgeFallback = styled.div`
  width: 2.2rem;
  height: 2.2rem;
  border-radius: 50%;
  border: 0.1rem solid ${Color.explorer_border};
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 1.2rem;
  font-weight: ${({ theme }): string => theme.fontBold};
`

export const SolverBadgeUnknownIcon = styled(PiRobotFill)`
  width: 62%;
  height: 62%;
`

export const SolverBadgeName = styled.span`
  color: ${Color.explorer_orange1};
  font-weight: ${({ theme }): string => theme.fontMedium};
`

export const TextLink = styled(LinkWithPrefixNetwork)`
  color: ${Color.explorer_orange1};
  font-weight: ${({ theme }): string => theme.fontMedium};
  text-decoration: none;

  &:hover {
    text-decoration: underline;
  }
`

export const DetailsSimpleTable = styled(SimpleTable)`
  ${Media.upToMedium()} {
    tbody tr:last-of-type {
      border-bottom: 1px solid ${Color.explorer_tableRowBorder};
    }
  }
`
