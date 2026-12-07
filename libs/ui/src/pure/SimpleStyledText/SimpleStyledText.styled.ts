import styled from 'styled-components/macro'

export type SimpleStyledTextSpacing = 'tight' | 'wide'

const SIMPLE_STYLED_TEXT_GAP: Record<SimpleStyledTextSpacing, string> = {
  tight: '8px',
  wide: '16px',
}

export const SimpleStyledText = styled.div<{ $spacing?: SimpleStyledTextSpacing }>`
  & p,
  & ul,
  & ol,
  & li {
    margin: 0;
  }

  & ul,
  & ol {
    padding-left: 16px;
  }

  /* Spacing between adjacent block siblings (any depth) */
  & p + p,
  & ul + ul,
  & ol + ol,
  & p + ul,
  & p + ol,
  & ul + p,
  & ol + p,
  & li + li {
    margin-top: ${({ $spacing = 'tight' }) => SIMPLE_STYLED_TEXT_GAP[$spacing]};
  }
`
