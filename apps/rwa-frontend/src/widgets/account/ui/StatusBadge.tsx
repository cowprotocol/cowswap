import type { ReactNode } from 'react'

import styles from './AccountTable.module.css'

type StatusBadgeTone = 'neutral' | 'positive' | 'negative'

const TONE_CLASS_NAMES: Record<StatusBadgeTone, string> = {
  neutral: '',
  positive: styles.positiveBadge,
  negative: styles.negativeBadge,
}

export function StatusBadge({ tone, children }: { tone: StatusBadgeTone; children: ReactNode }): ReactNode {
  return <span className={`${styles.badge} ${TONE_CLASS_NAMES[tone]}`}>{children}</span>
}
