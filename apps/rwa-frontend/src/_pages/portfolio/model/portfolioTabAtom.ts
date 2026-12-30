import { sessionTabAtom } from '@/widgets/account'

const PORTFOLIO_TABS = ['positions', 'orders', 'activity'] as const

export type PortfolioTab = (typeof PORTFOLIO_TABS)[number]

export const portfolioTabAtom = sessionTabAtom<PortfolioTab>('rwaPortfolioTab:v1', PORTFOLIO_TABS, 'positions')
