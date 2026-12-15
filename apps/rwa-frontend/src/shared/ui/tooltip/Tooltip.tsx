'use client'

import {
  type CSSProperties,
  type MouseEvent,
  type PointerEvent,
  type ReactNode,
  type RefObject,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'

import { createPortal } from 'react-dom'

import styles from './Tooltip.module.css'
import { getTooltipPosition, type TooltipPosition } from './tooltipPosition'

import { useDismissOnOutsideInteraction } from '@/shared/lib/dismiss'

interface TooltipProps {
  content: ReactNode
  children: ReactNode
  /** Class of the trigger, a `span` wrapping `children` */
  className?: string
}

const FOCUSABLE_SELECTOR = 'a[href], button, input, select, textarea, [tabindex]'

interface FocusAncestor {
  focusAncestor: HTMLElement | null
  isAncestorFocused: boolean
}

interface FocusAncestorParams {
  triggerRef: RefObject<HTMLSpanElement | null>
  children: ReactNode
  isOpen: boolean
  tooltipId: string
}

export function Tooltip({ content, children, className }: TooltipProps): ReactNode {
  const tooltipId = useId()
  const triggerRef = useRef<HTMLSpanElement>(null)
  const tooltipRef = useRef<HTMLDivElement>(null)
  const isHoveredRef = useRef(false)
  const isFocusedRef = useRef(false)
  const isTapOpeningRef = useRef(false)
  const [isOpen, setIsOpen] = useState(false)
  const [position, setPosition] = useState<TooltipPosition | null>(null)
  const [hasFocusableChild, setHasFocusableChild] = useState(false)

  const close = useCallback((): void => {
    setIsOpen(false)
    setPosition(null)
  }, [])

  const { focusAncestor, isAncestorFocused } = useFocusAncestor({ triggerRef, children, isOpen, tooltipId })

  useLayoutEffect(() => {
    setHasFocusableChild(!!triggerRef.current?.querySelector(FOCUSABLE_SELECTOR))
  }, [children])

  // Fixed to the viewport, so an `overflow: auto` table can't clip it
  useLayoutEffect(() => {
    const trigger = triggerRef.current
    const tooltip = tooltipRef.current

    if (!isOpen || !trigger || !tooltip) return

    setPosition(
      getTooltipPosition(
        trigger.getBoundingClientRect(),
        tooltip.getBoundingClientRect(),
        document.documentElement.clientWidth,
      ),
    )
  }, [isOpen])

  useDismissOnOutsideInteraction(isOpen, [triggerRef], close)

  useEffect(() => {
    if (!isOpen) return

    const onKeyDown = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') close()
    }

    document.addEventListener('keydown', onKeyDown)

    return () => document.removeEventListener('keydown', onKeyDown)
  }, [isOpen, close])

  // A tap fires `pointerleave` right after `pointerenter`, so touch tooltips stay open until the next tap
  const onPointerEnter = (event: PointerEvent): void => {
    if (event.pointerType !== 'touch') isHoveredRef.current = true
    isTapOpeningRef.current = event.pointerType === 'touch' && !isOpen
    setIsOpen(true)
  }
  const onPointerLeave = (event: PointerEvent): void => {
    if (event.pointerType === 'touch') return

    isHoveredRef.current = false
    if (!isFocusedRef.current) close()
  }
  const onFocus = (): void => {
    isFocusedRef.current = true
    setIsOpen(true)
  }
  const onBlur = (): void => {
    isFocusedRef.current = false
    if (!isHoveredRef.current) close()
  }
  const onClick = (event: MouseEvent): void => {
    if (isTapOpeningRef.current && focusAncestor instanceof HTMLAnchorElement) event.preventDefault()
    isTapOpeningRef.current = false
  }

  return (
    <>
      <span
        ref={triggerRef}
        className={className}
        tabIndex={hasFocusableChild || focusAncestor ? undefined : 0}
        aria-describedby={isOpen ? tooltipId : undefined}
        onPointerEnter={onPointerEnter}
        onPointerLeave={onPointerLeave}
        onFocus={onFocus}
        onBlur={onBlur}
        onClick={onClick}
      >
        {children}
      </span>
      {(isOpen || isAncestorFocused) &&
        createPortal(
          <div
            ref={tooltipRef}
            id={tooltipId}
            className={isOpen ? styles.tooltip : styles.visuallyHidden}
            role={isOpen ? 'tooltip' : undefined}
            style={getPopupStyle(isOpen, position)}
          >
            {content}
          </div>,
          document.body,
        )}
    </>
  )
}

function getPopupStyle(isOpen: boolean, position: TooltipPosition | null): CSSProperties | undefined {
  if (!isOpen) return undefined

  return position ? { top: position.top, left: position.left } : { visibility: 'hidden' }
}

function useFocusAncestor({ triggerRef, children, isOpen, tooltipId }: FocusAncestorParams): FocusAncestor {
  const [focusAncestor, setFocusAncestor] = useState<HTMLElement | null>(null)
  const [isAncestorFocused, setIsAncestorFocused] = useState(false)
  const isDescribing = isOpen || isAncestorFocused

  useLayoutEffect(() => {
    setFocusAncestor(triggerRef.current?.parentElement?.closest<HTMLElement>(FOCUSABLE_SELECTOR) ?? null)
  }, [triggerRef, children])

  useEffect(() => {
    if (!focusAncestor) return

    const onFocus = (): void => setIsAncestorFocused(true)
    const onBlur = (): void => setIsAncestorFocused(false)

    focusAncestor.addEventListener('focus', onFocus)
    focusAncestor.addEventListener('blur', onBlur)

    return () => {
      focusAncestor.removeEventListener('focus', onFocus)
      focusAncestor.removeEventListener('blur', onBlur)
    }
  }, [focusAncestor])

  useEffect(() => {
    if (!focusAncestor || !isDescribing) return

    const describedBy = focusAncestor.getAttribute('aria-describedby')
    focusAncestor.setAttribute('aria-describedby', describedBy ? `${describedBy} ${tooltipId}` : tooltipId)

    return () => {
      const ids = (focusAncestor.getAttribute('aria-describedby') ?? '')
        .split(' ')
        .filter((id) => id && id !== tooltipId)

      if (ids.length) focusAncestor.setAttribute('aria-describedby', ids.join(' '))
      else focusAncestor.removeAttribute('aria-describedby')
    }
  }, [focusAncestor, isDescribing, tooltipId])

  return { focusAncestor, isAncestorFocused }
}
