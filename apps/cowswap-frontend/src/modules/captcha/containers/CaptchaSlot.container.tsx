import { useSetAtom } from 'jotai'
import { ReactNode } from 'react'

import styled from 'styled-components/macro'

import { captchaSlotAtom } from '../state/captchaSlot.atoms'

// `display: contents` keeps the slot out of the trade form's flex `gap` while it's empty.
const Slot = styled.div`
  display: contents;

  > div {
    isolation: isolate;
  }
`

export function CaptchaSlot(): ReactNode {
  const setSlot = useSetAtom(captchaSlotAtom)

  return <Slot ref={setSlot} />
}
