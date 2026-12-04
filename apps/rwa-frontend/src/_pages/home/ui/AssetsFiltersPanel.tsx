'use client'

import { useAtomValue, useSetAtom } from 'jotai'
import { type ReactNode, useEffect, useId, useLayoutEffect, useRef, useState } from 'react'

import styles from './AssetsFiltersPanel.module.css'

import {
  activePanelFiltersCountAtom,
  assetsFiltersAtom,
  NO_PANEL_FILTERS,
  updateAssetsFiltersAtom,
} from '../model/assetsFiltersAtoms'
import { assetsPageQueryAtom } from '../model/assetsQueryAtoms'

import { getVisibleViewportBottom } from '@/shared/config'
import { getChainLabel } from '@/shared/lib/chain'
import { formatCompactUsd } from '@/shared/lib/format'
import { SearchIcon } from '@/shared/ui/icons'

/** Longer lists get a search, "Only" and the rest folded behind "+ N more", unless that hides one option */
const SHORT_LIST_SIZE = 6
const MARKET_CAP_THRESHOLDS = [null, 1_000_000, 10_000_000, 100_000_000]
const VOLUME_THRESHOLDS = [null, 100_000, 1_000_000, 10_000_000]
const PANEL_OVERLAP = 8
const BELOW: PanelLayout = { placement: 'below' }

interface AssetsFiltersPanelProps {
  id: string
  hidden: boolean
}

interface AssetsFiltersSectionsProps {
  /** Larger targets, and every option listed without the search, "Only" and folding of long lists */
  isInDrawer?: boolean
}

interface FilterOption<T> {
  value: T
  label: string
}

interface OptionsSectionProps<T> {
  title: string
  searchPlaceholder: string
  options: FilterOption<T>[]
  selected: T[]
  isInDrawer: boolean
  onChange(selected: T[]): void
}

interface PanelLayout {
  placement: 'below' | 'above'
  maxHeight?: number
}

interface ThresholdSectionProps {
  title: string
  thresholds: (number | null)[]
  value: number | null
  onChange(value: number | null): void
}

export function AssetsFiltersPanel({ id, hidden }: AssetsFiltersPanelProps): ReactNode {
  const panelRef = useRef<HTMLDivElement>(null)
  const contentRef = useRef<HTMLDivElement>(null)
  const [layout, setLayout] = useState<PanelLayout>(BELOW)
  const [viewportVersion, setViewportVersion] = useState(0)

  useLayoutEffect(() => {
    const panel = panelRef.current

    setLayout(hidden || !panel ? BELOW : getPanelLayout(panel))
  }, [hidden, viewportVersion])

  useEffect(() => {
    if (hidden) return

    const remeasure = (): void => {
      setLayout(BELOW)
      setViewportVersion((version) => version + 1)
    }

    window.addEventListener('resize', remeasure)

    return () => window.removeEventListener('resize', remeasure)
  }, [hidden])

  useLayoutEffect(() => {
    if (contentRef.current) contentRef.current.scrollTop = 0
  }, [layout])

  return (
    <div
      ref={panelRef}
      id={id}
      className={styles.panel}
      role="dialog"
      aria-label="Filters"
      data-placement={layout.placement}
      style={{ maxHeight: layout.maxHeight }}
      hidden={hidden}
    >
      <div ref={contentRef} className={styles.content}>
        <div className={styles.header}>
          <h2 className={styles.title}>Filters</h2>
          <ClearAllFiltersButton />
        </div>
        <AssetsFiltersSections />
      </div>
    </div>
  )
}

export function AssetsFiltersSections({ isInDrawer = false }: AssetsFiltersSectionsProps): ReactNode {
  const filters = useAtomValue(assetsFiltersAtom)
  const updateFilters = useSetAtom(updateAssetsFiltersAtom)
  const { data } = useAtomValue(assetsPageQueryAtom)
  const issuers = data?.issuers ?? []
  const chainIds = data?.chainIds ?? []

  return (
    <div className={styles.sections} data-in-drawer={isInDrawer || undefined}>
      <OptionsSection
        title="Issuer"
        searchPlaceholder="Search issuers…"
        options={issuers.map((issuer) => ({ value: issuer, label: issuer }))}
        selected={filters.issuers}
        isInDrawer={isInDrawer}
        onChange={(selected) => updateFilters({ issuers: selected })}
      />
      <OptionsSection
        title="Network"
        searchPlaceholder="Search networks…"
        options={chainIds.map((chainId) => ({ value: chainId, label: getChainLabel(chainId) }))}
        selected={filters.chainIds}
        isInDrawer={isInDrawer}
        onChange={(selected) => updateFilters({ chainIds: selected })}
      />
      <ThresholdSection
        title="Tokenized market cap"
        thresholds={MARKET_CAP_THRESHOLDS}
        value={filters.minMarketCap}
        onChange={(value) => updateFilters({ minMarketCap: value })}
      />
      <ThresholdSection
        title="24h total volume"
        thresholds={VOLUME_THRESHOLDS}
        value={filters.minVolume24h}
        onChange={(value) => updateFilters({ minVolume24h: value })}
      />
    </div>
  )
}

export function ClearAllFiltersButton(): ReactNode {
  const activeFilters = useAtomValue(activePanelFiltersCountAtom)
  const updateFilters = useSetAtom(updateAssetsFiltersAtom)

  if (!activeFilters) return null

  return (
    <button type="button" className={styles.textButton} onClick={() => updateFilters(NO_PANEL_FILTERS)}>
      Clear all
    </button>
  )
}

function getPanelLayout(panel: HTMLElement): PanelLayout {
  const { top, bottom } = panel.getBoundingClientRect()
  const overflowBelow = bottom - getVisibleViewportBottom()

  if (overflowBelow <= 0) return BELOW

  const anchorTop = panel.offsetParent?.getBoundingClientRect().top ?? 0
  const overflowAbove = bottom - top - anchorTop

  if (overflowAbove >= overflowBelow) return BELOW

  return { placement: 'above', maxHeight: anchorTop + PANEL_OVERLAP }
}

function OptionsSection<T extends string | number>({
  title,
  searchPlaceholder,
  options,
  selected,
  isInDrawer,
  onChange,
}: OptionsSectionProps<T>): ReactNode {
  const headingId = useId()
  const [search, setSearch] = useState('')
  const [isExpanded, setIsExpanded] = useState(false)
  const hasListTools = !isInDrawer && options.length > SHORT_LIST_SIZE
  const needle = search.trim().toLowerCase()
  const matches = needle ? options.filter((option) => option.label.toLowerCase().includes(needle)) : options
  const canFold = hasListTools && !needle && !isExpanded && matches.length > SHORT_LIST_SIZE + 1
  const visible = canFold ? matches.slice(0, SHORT_LIST_SIZE) : matches
  const folded = matches.slice(visible.length)

  const toggle = (value: T): void =>
    onChange(selected.includes(value) ? selected.filter((item) => item !== value) : [...selected, value])

  if (!options.length) return null

  return (
    <section className={styles.section} aria-labelledby={headingId}>
      <div className={styles.sectionHeader}>
        <h3 id={headingId} className={styles.sectionTitle}>
          {title}
        </h3>
        {selected.length > 0 && (
          <span className={styles.sectionCount}>
            {selected.length} of {options.length}
          </span>
        )}
      </div>
      {hasListTools && (
        <label className={styles.search}>
          <SearchIcon />
          <input
            type="search"
            placeholder={searchPlaceholder}
            aria-label={searchPlaceholder}
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </label>
      )}
      <ul className={styles.options}>
        {visible.map(({ value, label }) => (
          <li key={value} className={styles.option}>
            <label className={styles.optionLabel}>
              <input
                type="checkbox"
                className={styles.checkbox}
                checked={selected.includes(value)}
                onChange={() => toggle(value)}
              />
              {label}
            </label>
            {hasListTools && (
              <button
                type="button"
                className={styles.onlyButton}
                aria-label={`Only ${label}`}
                onClick={() => onChange([value])}
              >
                Only
              </button>
            )}
          </li>
        ))}
      </ul>
      {folded.length > 0 && (
        <button type="button" className={styles.moreButton} onClick={() => setIsExpanded(true)}>
          + {folded.length} more: {folded.map(({ label }) => label).join(', ')}
        </button>
      )}
      {!matches.length && <p className={styles.empty}>No matches</p>}
    </section>
  )
}

function ThresholdSection({ title, thresholds, value, onChange }: ThresholdSectionProps): ReactNode {
  const headingId = useId()
  const name = useId()

  return (
    <section className={styles.section} aria-labelledby={headingId}>
      <h3 id={headingId} className={styles.sectionTitle}>
        {title}
      </h3>
      <div className={styles.segments} role="radiogroup" aria-labelledby={headingId}>
        {thresholds.map((threshold) => (
          <label key={threshold ?? 'any'} className={styles.segment}>
            <input
              type="radio"
              name={name}
              className={styles.segmentInput}
              checked={value === threshold}
              onChange={() => onChange(threshold)}
            />
            {threshold === null ? 'Any' : `${formatCompactUsd(threshold)}+`}
          </label>
        ))}
      </div>
    </section>
  )
}
