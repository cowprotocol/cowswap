import { ExternalLink, font, Media, UI } from '@cowprotocol/ui'

import { transparentize, darken } from 'color2k'
import styled from 'styled-components/macro'

export const Container = styled.div`
  padding: 16px;
  border-radius: 16px;
  background: var(${UI.COLOR_PAPER_DARKER});
`

export const TitleSection = styled.div`
  text-align: center;
  font-size: 20px;
  color: inherit;
  margin: 24px auto 42px;

  > h3 {
    color: inherit;
    font-size: inherit;
    font-weight: 400;
    hyphens: auto;
    margin: 0 0 4px;
    opacity: 0.7;
    overflow-wrap: normal;
    word-break: normal;
  }

  > strong {
    font-size: 22px;
    font-weight: 800;
    hyphens: auto;
    margin: 0;
    overflow-wrap: normal;
    word-break: normal;
  }
`

export const List = styled.ul`
  display: grid;
  grid-template-columns: 1fr 1fr;
  grid-template-rows: max-content;
  list-style: none;
  margin: 0 0 28px;
  padding: 0;
  font-size: 14px;
  gap: 10px 12px;

  ${Media.upToSmall()} {
    grid-template-columns: 1fr;
  }

  > li {
    align-items: flex-start;
    background: transparent;
    border-radius: 10px;
    display: grid;
    gap: 6px;
    grid-template-columns: 20px auto;
    grid-template-rows: max-content;
    hyphens: auto;
    margin: 0;
    overflow-wrap: normal;
    padding: 10px;
    position: relative;
    word-break: normal;

    &[data-is-new='true'] {
      background: ${({ theme }) => transparentize(theme.success, 0.87)};

      &::after {
        content: 'NEW!';
        position: absolute;
        right: -2px;
        top: -7px;
        display: block;
        padding: 3px 5px;
        background: ${({ theme }) => theme.success};
        color: ${({ theme }) => (theme.darkMode ? darken(theme.success, 0.5) : theme.white)};
        border-radius: 10px;
        font-size: 9px;
        font-weight: bold;
        text-decoration: none;
      }
    }
  }

  > li > span {
    --size: 18px;
    width: var(--size);
    height: var(--size);
    display: inline-block;
    width: auto;
  }

  > li > span > svg {
    width: var(--size);
    height: var(--size);
    display: block;
  }

  > li > span > svg > path {
    fill: var(${UI.COLOR_SUCCESS});
  }
`

export const ControlSection = styled.div`
  text-align: center;
  color: inherit;

  & span {
    color: inherit;
    display: block;
    hyphens: auto;
    margin: 0 0 1.2rem;
    overflow-wrap: normal;
    word-break: normal;
  }
`

export const LearnMore = styled(ExternalLink)`
  display: inline-flex;
  align-items: center;
  justify-self: center;
  gap: 4px;
  font-weight: 600;
  color: var(${UI.COLOR_PRIMARY_PAPER});
`

export const IllustratedContainer = styled(Container)`
  display: grid;
  grid-template-rows: auto 1fr auto auto;
  gap: 20px;
  padding: clamp(12px, 4vw, 16px);
  border-radius: var(${UI.BORDER_RADIUS_NORMAL});
  min-block-size: 400px;

  ${Media.upToExtraSmall()} {
    min-block-size: 440px;
  }

  ${TitleSection} {
    margin: 12px 0 0;

    > h3 {
      font-size: 22px;
      font-weight: 700;
      line-height: 1.2;
      margin-bottom: 10px;
      opacity: 1;
    }

    > strong {
      display: block;
      ${font('FONT_NORMAL')};
      font-weight: 400;
      max-width: 32ch;
      margin: 0 auto;
      color: var(${UI.COLOR_TEXT_OPACITY_70});
    }
  }

  ${List} {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 8px 20px;
    margin: 0;
    ${font('FONT_SMALL')};

    > li {
      display: inline-flex;
      align-items: center;
      padding: 0;
    }

    > li > span {
      --size: 16px;
    }
  }

  ${ControlSection} {
    display: grid;
    gap: 12px;
  }

  ${LearnMore} {
    ${font('FONT_SMALL', 'semibold')};
  }
`
