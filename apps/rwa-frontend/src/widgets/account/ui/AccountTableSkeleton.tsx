import type { ReactNode } from 'react'

import styles from './AccountTable.module.css'

const SKELETON_ROWS = 3

export function AccountTableSkeleton({ label }: { label: string }): ReactNode {
  return (
    <div className={styles.skeleton} role="status" aria-label={label}>
      {Array.from({ length: SKELETON_ROWS }, (_, index) => (
        <span key={index} className={styles.skeletonRow} />
      ))}
    </div>
  )
}
