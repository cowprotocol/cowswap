import { SimpleStyledText, UI } from '@cowprotocol/ui'

import styled from 'styled-components/macro'

import { Page } from 'modules/application'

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

export const HeroImage = styled.img`
  display: block;
  width: 100%;
  max-width: 200px;
  margin: 0 auto;
`
