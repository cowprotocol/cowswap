'use client'

import { type KeyboardEvent, type ReactNode, useCallback, useId, useLayoutEffect, useRef, useState } from 'react'

import { createPortal } from 'react-dom'

import styles from './RowMenu.module.css'

import { getVisibleViewportBottom } from '@/shared/config'
import { useDismissOnOutsideInteraction } from '@/shared/lib/dismiss'
import { MoreIcon } from '@/shared/ui/icons'

/** Runs `onSelect`, or opens `href` in a new tab */
export type RowMenuItem = RowMenuItemContent &
  ({ onSelect: () => void; href?: never } | { href: string; onSelect?: never })

interface RowMenuItemContent {
  label: string
  /** 16px icon before the label */
  icon: ReactNode
  description?: string
}

interface RowMenuProps {
  /** Accessible name of the trigger button */
  label: string
  items: RowMenuItem[]
}

const MENU_OFFSET_PX = 10

interface MenuPosition {
  top: number
  right: number
  /** Side of the trigger the menu opens on, where its arrow points from */
  placement: 'below' | 'above'
}

export function RowMenu({ label, items }: RowMenuProps): ReactNode {
  const menuId = useId()
  const triggerRef = useRef<HTMLButtonElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)
  const [position, setPosition] = useState<MenuPosition | null>(null)
  const isOpen = position !== null

  const close = useCallback((restoreFocus: boolean) => {
    setPosition(null)
    if (restoreFocus) triggerRef.current?.focus()
  }, [])

  const toggle = (): void => {
    const trigger = triggerRef.current

    if (isOpen || !trigger) {
      close(false)
      return
    }

    const rect = trigger.getBoundingClientRect()
    setPosition({ top: rect.bottom + MENU_OFFSET_PX, right: window.innerWidth - rect.right, placement: 'below' })
  }

  // The table scrolls inside an `overflow: auto` box that would clip an absolutely positioned menu,
  // so the menu is fixed to the viewport and flips above the trigger when it doesn't fit below
  useLayoutEffect(() => {
    const menu = menuRef.current
    const trigger = triggerRef.current

    if (!isOpen || !menu || !trigger) return

    const menuRect = menu.getBoundingClientRect()

    if (menuRect.bottom > getVisibleViewportBottom()) {
      const triggerRect = trigger.getBoundingClientRect()
      const top = Math.max(MENU_OFFSET_PX, triggerRect.top - menuRect.height - MENU_OFFSET_PX)

      if (top !== menuRect.top) setPosition((current) => current && { ...current, top, placement: 'above' })
    }

    menu.querySelector<HTMLElement>('[role="menuitem"]')?.focus()
  }, [isOpen])

  const dismiss = useCallback(() => close(false), [close])

  useDismissOnOutsideInteraction(isOpen, [triggerRef, menuRef], dismiss)

  return (
    <>
      <button
        ref={triggerRef}
        className={styles.trigger}
        type="button"
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-controls={isOpen ? menuId : undefined}
        onClick={toggle}
      >
        <MoreIcon />
      </button>
      {position &&
        createPortal(
          <div
            ref={menuRef}
            id={menuId}
            className={styles.menu}
            role="menu"
            data-placement={position.placement}
            aria-label={label}
            style={{ top: position.top, right: position.right }}
            onKeyDown={(event) => onMenuKeyDown(event, close)}
          >
            {items.map((item) => (
              <MenuItem key={item.label} item={item} onClose={() => close(true)} />
            ))}
          </div>,
          document.body,
        )}
    </>
  )
}

function MenuItem({ item, onClose }: { item: RowMenuItem; onClose: () => void }): ReactNode {
  const content = (
    <>
      <span className={styles.icon}>{item.icon}</span>
      {item.label}
      {item.description && <span className={styles.description}>{item.description}</span>}
    </>
  )

  if (item.href !== undefined) {
    return (
      <a
        className={styles.item}
        href={item.href}
        target="_blank"
        rel="noopener noreferrer"
        role="menuitem"
        tabIndex={-1}
        onClick={onClose}
      >
        {content}
      </a>
    )
  }

  return (
    <button
      className={styles.item}
      type="button"
      role="menuitem"
      tabIndex={-1}
      onClick={() => {
        onClose()
        item.onSelect()
      }}
    >
      {content}
    </button>
  )
}

function onMenuKeyDown(event: KeyboardEvent<HTMLDivElement>, close: (restoreFocus: boolean) => void): void {
  if (event.key === 'Escape' || event.key === 'Tab') {
    event.preventDefault()
    close(true)
    return
  }

  if (event.key === ' ' && event.target instanceof HTMLAnchorElement) {
    event.preventDefault()
    event.target.click()
    return
  }

  if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return

  event.preventDefault()

  const menuItems = [...event.currentTarget.querySelectorAll<HTMLElement>('[role="menuitem"]')]
  const index = menuItems.findIndex((item) => item === document.activeElement)
  const step = event.key === 'ArrowDown' ? 1 : -1

  menuItems[(index + step + menuItems.length) % menuItems.length]?.focus()
}
