import { MEDIA_QUERIES } from './mediaQueries'

/** In px, for JS that measures against the wallet bar. CSS reads `--wallet-bar-height` */
export const WALLET_BAR_HEIGHT = 56

export function getVisibleViewportBottom(): number {
  const walletBarHeight = window.matchMedia(MEDIA_QUERIES.upToMedium).matches ? WALLET_BAR_HEIGHT : 0

  return window.innerHeight - walletBarHeight
}
