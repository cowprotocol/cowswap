'use client'

import type { ReactNode } from 'react'

import { useConnection } from 'wagmi'

import { useAppKit } from '@reown/appkit/react'

import styles from './ConnectButton.module.css'

import { trackEvent } from '@/shared/lib/analytics'
import { shortenAddress } from '@/shared/lib/format'
import { useMismatchedRequiredChainId } from '@/shared/lib/wallet'
import { ChevronDownIcon } from '@/shared/ui/icons'

interface ConnectButtonProps {
  /** `secondary` is the light button for a connect prompt in the page, beside the header's primary one */
  variant?: 'primary' | 'secondary'
}

export function ConnectButton({ variant = 'primary' }: ConnectButtonProps): ReactNode {
  const { open } = useAppKit()

  const { address, isConnected } = useConnection()
  const mismatchedChainId = useMismatchedRequiredChainId()

  if (!isConnected || !address) {
    return (
      <button
        className={`${styles.connect} ${styles[variant]}`}
        type="button"
        onClick={() => {
          trackEvent('connect_wallet_click', { variant })
          open()
        }}
      >
        Connect wallet
      </button>
    )
  }

  return (
    <button
      className={mismatchedChainId === null ? styles.account : `${styles.account} ${styles.mismatch}`}
      type="button"
      onClick={() => open({ view: mismatchedChainId === null ? 'Account' : 'Networks' })}
    >
      {mismatchedChainId === null ? (
        <span className={styles.avatar} aria-hidden="true" />
      ) : (
        <span className={styles.mismatchLabel}>Switch network</span>
      )}
      {shortenAddress(address)}
      <ChevronDownIcon className={styles.chevron} />
    </button>
  )
}
