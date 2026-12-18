import { ContextMenuButton, UI } from '@cowprotocol/ui'

import styled from 'styled-components/macro'

import { SegmentedControl, SegmentedControlButton } from './PriceChartHeader.styled'

export { SegmentedControlButton }

export const Controls = styled(SegmentedControl)`
  padding: 2px;
  max-width: 100%;

  > ${SegmentedControlButton} {
    padding-block: 6px;
  }
`

export const FooterControls = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  min-width: 0;
  flex-wrap: wrap;

  @media (max-width: 600px) {
    display: contents;
  }
`

export const ChartTypeControls = styled(SegmentedControl)`
  padding: 2px;
  flex-shrink: 0;
`

export const ChartTypeButton = styled(SegmentedControlButton)`
  display: grid;
  place-items: center;
  width: 26px;
  height: 26px;
  padding: 4px;

  &[aria-disabled='true'] {
    color: var(${UI.COLOR_TEXT_OPACITY_50});
    cursor: not-allowed;
  }

  > svg {
    width: 18px;
    height: 18px;
  }
`

export const ChartMenu = styled.div`
  position: relative;
  flex-shrink: 0;

  [data-reach-menu-items] {
    top: 36px;
    min-width: 80px;
    padding: 4px;
  }

  &[data-asset-menu] {
    flex-shrink: 1;
    min-width: 0;

    [data-reach-menu-items] {
      top: 100%;
    }

    [data-reach-menu-button],
    [data-reach-menu-items] {
      width: 100%;
      box-sizing: border-box;
    }

    [data-reach-menu-button] {
      justify-content: space-between;
      height: auto;
      min-height: 32px;
    }

    [data-reach-menu-button],
    [role='menuitem'] {
      white-space: normal;
      overflow-wrap: anywhere;
    }

    svg {
      flex-shrink: 0;
    }
  }
`

export const ChartMenuButton = styled(ContextMenuButton)`
  width: auto;
  height: 32px;
  gap: 6px;
  padding: 4px 8px;
  border: 1px solid var(${UI.COLOR_TEXT_OPACITY_10});
  border-radius: 12px;
  color: var(${UI.COLOR_TEXT});
`
