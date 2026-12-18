import { SimpleStyledText, UI } from '@cowprotocol/ui'

import styled, { keyframes } from 'styled-components/macro'

import { Content as ContentBase, Page } from 'modules/application'

const blinker = keyframes`
  to {
    opacity: 0;
  }
`

export const Wrapper = styled(Page)`
  min-height: initial;
  padding-top: 24px;
`

export const Intro = styled(SimpleStyledText).attrs({ $spacing: 'wide' as const })`
  text-align: center;
  margin-bottom: 24px;
  padding: 24px 0;
  border-bottom: 1px solid var(${UI.COLOR_BORDER});
`

export const Content = styled(ContentBase)`
  margin: 0;
  padding: 24px 0;

  /* Override. Should be addressed in the CowGame package instead. */
  .icon-offline {
    display: none;
  }

  h1 {
    animation: ${blinker} 0.6s cubic-bezier(1, 0, 0, 1) infinite alternate;
  }
`
