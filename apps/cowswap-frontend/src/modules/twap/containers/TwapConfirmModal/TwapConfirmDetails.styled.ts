import { Media, UI } from '@cowprotocol/ui'

import styled from 'styled-components/macro'

export const Wrapper = styled.div`
  display: flex;
  flex-flow: column wrap;
  gap: 7px;
  padding: 0 6px 6px;
  font-size: 13px;

  > b {
    display: block;
    margin: 0 0 3px;

    ${Media.upToSmall()} {
      margin: 0 0 10px;
    }
  }
`

export const TwapSplitTitle = styled.div`
  display: flex;
  width: 100%;
  align-items: center;
  gap: 3px;

  ${Media.upToSmall()} {
    margin: 0 0 10px;
  }
`

export const Muted = styled.span`
  white-space: nowrap;
  color: var(${UI.COLOR_TEXT_SECONDARY});
  font-weight: 400;
`

export const LimitNote = styled(Muted)`
  white-space: normal;
  padding-left: 20px;
`
