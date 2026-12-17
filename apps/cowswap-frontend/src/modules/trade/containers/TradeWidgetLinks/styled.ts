import { Badge, BaseDialog, font, UI } from '@cowprotocol/ui'

import { NavLink } from 'react-router'
import styled, { css } from 'styled-components/macro'

const ItemWithIcon = css`
  svg {
    width: 10px;
    height: 10px;
    margin: 0 auto;
    object-fit: contain;

    path {
      fill: currentColor;
      transition: fill var(${UI.ANIMATION_DURATION}) ease-in-out;
    }
  }

  &:hover {
    color: inherit;
    text-decoration: none;

    svg > path {
      fill: currentColor;
    }
  }

  svg > path {
    fill: currentColor;
  }
`

const linkStyles = css`
  display: flex;
  align-items: center;
  justify-content: center;
  text-decoration: none;
  color: inherit;
  gap: 4px;
  font-weight: inherit;
  line-height: 1;
  transition:
    color var(${UI.ANIMATION_DURATION}) ease-in-out,
    fill var(${UI.ANIMATION_DURATION}) ease-in-out;

  ${ItemWithIcon};
`

export const Link = styled(NavLink)`
  ${linkStyles};
  &:has([data-twap-moment][data-running]) {
    position: relative;
    isolation: isolate;
  }
`

export const PageLink = styled.a`
  ${linkStyles};
`

export const DisabledLink = styled.span`
  display: flex;
  align-items: center;
  justify-content: center;
  color: inherit;
  gap: 4px;
  font-weight: inherit;
  line-height: 1;
  cursor: not-allowed;
`

export const DisabledLabel = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 4px;
`

export const DropdownButton = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  color: inherit;
  gap: 4px;
  font-size: 14px;
  font-weight: 500;
  padding: 5px 10px;
  border: 0;
  background: transparent;
  cursor: pointer;

  ${ItemWithIcon};

  &:disabled {
    cursor: default;
  }
`

export const Wrapper = styled.div`
  background: transparent;
  border-radius: var(${UI.BORDER_RADIUS_NORMAL});
  padding: 0;
  display: flex;
  flex-flow: row wrap;
  gap: 0;

  ${Link} {
    text-decoration: none;
  }
`

export const tradeTabSizing = css`
  font-size: ${({ theme }) => (theme.isWidget ? '16px' : '14px')};
  line-height: 1;
  height: ${({ theme }) => (theme.isWidget ? '30px' : '24px')};
  padding: ${({ theme }) => (theme.isWidget ? '0 7px' : '0 10px')};
`

export const MenuItem = styled.div<{ isActive?: boolean; isDisabled?: boolean }>`
  display: flex;
  align-items: center;
  color: inherit;

  ${({ isDisabled }) =>
    isDisabled &&
    css`
      opacity: 0.4;
    `}

  > a,
  ${DisabledLink} {
    display: flex;
    align-items: center;
    justify-content: flex-start;
    text-align: left;
    ${tradeTabSizing};
    font-weight: ${({ theme }) => (theme.isWidget ? '600' : '500')};
    border-radius: var(${UI.BORDER_RADIUS_NORMAL});
    background: transparent;
    transition: background var(${UI.ANIMATION_DURATION}) ease-in-out;
    color: inherit;

    &:hover {
      background: ${({ isDisabled }) => (isDisabled ? 'transparent' : `var(${UI.COLOR_PAPER_DARKER})`)};
    }

    ${({ isActive }) =>
      isActive &&
      css`
        background: var(${UI.COLOR_PAPER_DARKER});

        ${Link} {
          color: inherit;
        }

        ${Link} > ${Badge} {
          display: none;
        }
      `}
  }

  ${({ isDisabled, theme }) =>
    isDisabled &&
    css`
      ${DisabledLink} {
        padding: 0;
      }

      ${DisabledLabel} {
        padding: ${theme.isWidget ? '7px' : '5px 10px'};
      }
    `}
`

export const SelectMenu = styled(BaseDialog.Popup)`
  position: absolute;
  inset: 0 0 auto;
  z-index: 100;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  height: ${({ theme }) => (theme.isWidget ? '100%' : 'auto')};
  max-height: 100dvh;
  overflow: hidden;
  padding: 8px 0 16px;
  background: var(${UI.COLOR_PAPER});
  border-radius: var(${UI.BORDER_RADIUS_NORMAL});
  color: var(${UI.COLOR_TEXT_PAPER});
`

export const TradeWidgetContent = styled.div`
  display: grid;
  overflow-y: auto;
  overscroll-behavior: contain;
  gap: 6px;
  padding: 4px 16px 0;
`

export const CompactMenuRow = styled.a`
  display: grid;
  grid-template-columns: 36px minmax(0, 1fr) 16px;
  align-items: center;
  gap: 12px;
  min-height: 62px;
  padding: 8px 14px;
  border-radius: 16px;
  color: inherit;
  text-decoration: none;

  &:hover,
  &[aria-current='page'] {
    background: var(${UI.COLOR_PAPER_DARKER});
    color: inherit;
    text-decoration: none;
  }

  &[aria-disabled='true'] {
    opacity: 0.4;
    cursor: not-allowed;
  }

  > svg:last-child {
    color: var(${UI.COLOR_PRIMARY_PAPER});
  }
`

export const CompactMenuIcon = styled.span`
  display: grid;
  place-items: center;
  width: 36px;
  height: 36px;
  border-radius: 11px;
  background: var(${UI.COLOR_TEXT_OPACITY_10});
  color: var(${UI.COLOR_TEXT_OPACITY_70});

  [aria-current='page'] > & {
    background: var(${UI.COLOR_PRIMARY_OPACITY_10});
    color: var(${UI.COLOR_PRIMARY_PAPER});
  }
`

export const CompactMenuTitle = styled.span`
  display: flex;
  align-items: center;
  gap: 8px;
  ${font('FONT_NORMAL', 'medium')};

  > ${Badge} {
    line-height: 1;
  }

  [aria-current='page'] & {
    font-weight: 600;
  }
`

export const CompactMenuDescription = styled.span`
  display: block;
  ${font('FONT_SMALL')};
  color: var(${UI.COLOR_TEXT_OPACITY_70});
`
