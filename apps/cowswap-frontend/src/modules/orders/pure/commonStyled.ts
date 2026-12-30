import styled from 'styled-components/macro'

export const OrderLinkWrapper = styled.div`
  margin-top: 8px;
  text-decoration: underline;

  /* A button is an atomic inline box, so an ancestor underline does not reach its text. */
  button {
    text-decoration: underline;
  }

  &:hover,
  &:hover a,
  &:hover button {
    text-decoration: none !important;
  }
`
