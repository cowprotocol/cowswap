import { UI } from '@cowprotocol/ui'

import styled from 'styled-components/macro'

export const Wrapper = styled.div<{ $withAcknowledge: boolean }>`
  display: flex;
  align-items: flex-start;
  border-radius: ${({ $withAcknowledge }) => ($withAcknowledge ? '18px 18px 0 0' : '18px')};
  padding: 16px;
  gap: 16px;
  color: var(${UI.COLOR_DANGER_TEXT});
  background: var(${UI.COLOR_DANGER_BG});
  font-size: 14px;
  font-weight: 500;
  line-height: 1.4;
`
