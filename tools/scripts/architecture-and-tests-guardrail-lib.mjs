/**
 * Detectors for the cowswap-frontend architecture ratchet (`pnpm arch:check`).
 *
 * Each counter below is compared to `tools/baselines/architecture-and-tests-baseline.json`.
 * Growth above the comparison commit fails unless the baseline already records
 * that count. The owner can record an intentional increase with
 * `pnpm arch:baseline:update`. A lower count or a file that disappears also
 * fails until that update runs in the same PR.
 * A count that already matches the comparison commit, and is higher than the
 * baseline or missing from it, is inherited debt: the check warns and does not
 * fail. That keeps a stale snapshot from failing a commit that did not raise
 * the count. On a push the comparison commit is omitted, so growth fails
 * against the baseline only.
 *
 * ## `legacyStateImportBindings`
 * Prevents new Redux store coupling. Counts value bindings from `legacy/state`
 * (absolute, relative that resolve into that tree, bare, and dynamic `import()`).
 * Skips `import type` / `export type` and inline `type X` specifiers — types do
 * not pull the store into runtime code.
 *
 * @example Counts: `import { Order } from 'legacy/state/orders/actions'`
 * @example Counts: `import { useIsDarkMode } from '../legacy/state/user/hooks'`
 * @example Skips: `import type { Order } from 'legacy/state/orders/actions'`
 *
 * ## `hookOrchestration`
 * Prevents deriving domain state by chaining hooks inside React lifecycle helpers.
 * Flags `hooks/` files under `modules/` / `entities/` / `common/` that *call*
 * 3+ domain hooks inside a `useMemo` / `useCallback` / `useEffect` /
 * `useLayoutEffect` callback. React, Jotai, SWR, and Lingui hooks do not count.
 * A listener-only effect that only writes atoms (no domain hook calls inside)
 * is allowed.
 *
 * @example Flags: `useMemo(() => { useA(); useB(); useC(); return … }, [])`
 * @example Allows: call `useA`/`useB`/`useC` at the top of the hook, memo only values
 *
 * ## `highMockRenderTests`
 * Prevents unit tests that re-mount the tree under a stack of mocks. Flags
 * `*.test.ts(x)` / `*.spec.ts(x)` with more than 3 `jest.mock()` calls plus
 * `render` / `renderHook` from `@testing-library/react` or `test-utils`
 * (including relative paths to that file). Prefer pure/atom tests with
 * `createStore()`.
 *
 * ## `atomAliasHooks`
 * Prevents thin wrappers that only forward `useAtomValue` / `useSetAtom` /
 * `useAtom`. Call those at the component. A property access, index, or
 * atom-family argument is extra logic and can stay a hook.
 *
 * ## `updaterComponents`
 * Prevents new React updater components. Counts PascalCase `function` /
 * `const` declarations whose name ends in `Updater` or `Updaters` (including
 * composition shells and inner components). Prefer `atom.onMount` + `observe`
 * from `jotai-effect`, or `atomEffect`.
 *
 * ## `moduleIndexOrStyledFiles`
 * Per-module count of files whose basename is `index.*` or `styled.*`
 * (not `Foo.styled.ts`). Keys are `modules/<name>`, `entities/<name>`, or a
 * top-level folder (`common`, `legacy`, …). Growth means a new generic
 * filename; prefer an explicit suffix.
 *
 * ## `deprecatedTooltipModalImports`
 * Prevents new use of the old tooltip/modal surface: named `InfoTooltip` /
 * `Tooltip` / `CowModal`, or any value import from `common/pure/Modal`.
 * Prefer `NewTooltip` and `Dialog` from `@cowprotocol/ui`.
 */

import path from 'node:path'

const LEGACY_STATE_PREFIX = 'legacy/state'
const LEGACY_STATE_ROOT = 'apps/cowswap-frontend/src/legacy/state'
const TEST_UTILS_ROOT = 'apps/cowswap-frontend/src/test-utils'
const COMMON_PURE_MODAL_ROOT = 'apps/cowswap-frontend/src/common/pure/Modal'
const FRONTEND_SRC_PREFIX = 'apps/cowswap-frontend/src/'
const DOMAIN_HOOK_IMPORT_LIMIT = 3
const HIGH_MOCK_LIMIT = 3
const DEPRECATED_TOOLTIP_MODAL_NAMES = new Set(['InfoTooltip', 'Tooltip', 'CowModal'])

const SNAPSHOT_KEYS = [
  'legacyStateImportBindings',
  'hookOrchestration',
  'highMockRenderTests',
  'atomAliasHooks',
  'updaterComponents',
  'moduleIndexOrStyledFiles',
  'deprecatedTooltipModalImports',
]

const UPDATER_DECL_RE =
  /\b(?:export\s+)?(?:async\s+)?function\s+([A-Z][\w]*)(?:Updater|Updaters)\b|\b(?:export\s+)?const\s+([A-Z][\w]*)(?:Updater|Updaters)\s*(?::\s*[^;=]+)?=/g

const ATOM_READ_CALL = String.raw`use(?:AtomValue|SetAtom|Atom)\(\s*[A-Za-z_$][\w$]*(?:\.[A-Za-z_$][\w$]*)?\s*(?:as\s+[^()]*)?\)`
const ATOM_READ_TAIL = String.raw`\s*!?\s*(?:as\s+[^;]+)?\s*;?`
const ATOM_ALIAS_RETURN = new RegExp(
  String.raw`^return\s+(?:\(\s*${ATOM_READ_CALL}\s*\)|${ATOM_READ_CALL})${ATOM_READ_TAIL}$`,
)
const ATOM_ALIAS_EXPR = new RegExp(String.raw`^${ATOM_READ_CALL}${ATOM_READ_TAIL}$`)
const ATOM_ALIAS_TEMP = new RegExp(
  String.raw`^const\s+([A-Za-z_$][\w$]*)\s*(?::\s*[^;=]+)?=\s*${ATOM_READ_CALL}${ATOM_READ_TAIL}\s*return\s+\1\s*;?$`,
)

// Stops before the next import or export, so `import '…'` cannot take the following declaration's specifier.
const FROM_CLAUSE_BODY = String.raw`(?:(?!\b(?:import|export)\b)[\s\S])*?`
const FROM_CLAUSE_RE = new RegExp(
  String.raw`\b(import|export)\s+type\s+(${FROM_CLAUSE_BODY})\s+from\s+['"]([^'"]+)['"]` +
    String.raw`|\b(import|export)\s+(${FROM_CLAUSE_BODY})\s+from\s+['"]([^'"]+)['"]`,
  'g',
)

const DYNAMIC_IMPORT_RE = /import\s*\(\s*['"]([^'"]+)['"]\s*\)/g
const BARE_IMPORT_RE = /\bimport\s+['"]([^'"]+)['"]/g
const LIFECYCLE_HOOK_CALL_RE = /\buse(?:Memo|Callback|Effect|LayoutEffect)\s*\(/g

/**
 * Removes line and block comments outside strings and templates.
 * `//` inside a literal stays, so the closer is not deleted and a following
 * import is still counted. `://` and `\//` outside strings stay as well.
 */
export function stripComments(source) {
  let out = ''

  for (let i = 0; i < source.length; i++) {
    const ch = source[i]
    const next = source[i + 1]

    if (ch === '"' || ch === "'" || ch === '`') {
      const end = skipString(source, i)
      out += source.slice(i, end + 1)
      i = end
      continue
    }

    if (ch === '/' && next === '*') {
      const end = source.indexOf('*/', i + 2)
      if (end < 0) {
        out += source.slice(i)
        break
      }
      i = end + 1
      continue
    }

    const prev = out[out.length - 1]
    if (ch === '/' && next === '/' && prev !== ':' && prev !== '\\') {
      const lineEnd = source.indexOf('\n', i)
      if (lineEnd < 0) break
      i = lineEnd - 1
      continue
    }

    out += ch
  }

  return out
}

/**
 * Blanks string and template text so import-like prose is not counted.
 * `from '…'`, bare `import '…'`, and `import('…')` specifiers stay: the import
 * regexes read those literals. Escaped quotes do not end a literal early.
 */
function maskNonImportStrings(source) {
  const out = []

  for (let i = 0; i < source.length; i++) {
    const quote = source[i]
    if (quote !== '"' && quote !== "'" && quote !== '`') {
      out.push(quote)
      continue
    }

    const end = skipString(source, i)
    const closed = source[end] === quote
    if (quote !== '`' && closed && isImportSpecifierStart(source, i)) {
      out.push(source.slice(i, end + 1))
    } else if (!closed) {
      out.push(quote + ' '.repeat(end - i))
    } else {
      out.push(quote + blankStringBody(source, i, end) + quote)
    }
    i = end
  }

  return out.join('')
}

function isImportSpecifierStart(source, quoteIndex) {
  let i = quoteIndex - 1
  while (i >= 0 && /\s/.test(source[i])) i -= 1
  if (i < 0) return false

  if (source[i] === '(') {
    i -= 1
    while (i >= 0 && /\s/.test(source[i])) i -= 1
    return wordEndsAt(source, i, 'import')
  }

  return wordEndsAt(source, i, 'from') || wordEndsAt(source, i, 'import')
}

function wordEndsAt(source, endIndex, word) {
  const start = endIndex - word.length + 1
  if (start < 0 || source.slice(start, endIndex + 1) !== word) return false
  if (start === 0) return true
  return !/[A-Za-z0-9_$]/.test(source[start - 1])
}

function blankStringBody(source, openIndex, closeIndex) {
  if (source[openIndex] !== '`') return ' '.repeat(closeIndex - openIndex - 1)

  let out = ''
  for (let i = openIndex + 1; i < closeIndex; i++) {
    if (source[i] === '\\') {
      out += '  '
      i += 1
      continue
    }
    if (source[i] === '$' && source[i + 1] === '{') {
      const exprEnd = matchingCloser(source, i + 1, '{', '}')
      if (exprEnd < 0 || exprEnd >= closeIndex) {
        out += ' '.repeat(closeIndex - i)
        break
      }
      out += '${'
      out += maskNonImportStrings(source.slice(i + 2, exprEnd))
      out += '}'
      i = exprEnd
      continue
    }
    out += ' '
  }
  return out
}

export function isLegacyStateSource(source) {
  return source === LEGACY_STATE_PREFIX || source.startsWith(`${LEGACY_STATE_PREFIX}/`)
}

export function resolveImportPath(importerRelPath, specifier) {
  if (!specifier.startsWith('.')) return specifier
  const importerDir = path.posix.dirname(importerRelPath.split('\\').join('/'))
  return path.posix.normalize(path.posix.join(importerDir, specifier)).replace(/\.(?:tsx?|jsx?)$/, '')
}

/**
 * True for `legacy/state…` and relative paths that resolve under
 * `apps/cowswap-frontend/src/legacy/state` (closes the `../legacy/state` bypass).
 */
export function isLegacyStateImportSource(specifier, importerRelPath) {
  if (isLegacyStateSource(specifier)) return true
  if (!specifier.startsWith('.')) return false
  const resolved = resolveImportPath(importerRelPath, specifier)
  return resolved === LEGACY_STATE_ROOT || resolved.startsWith(`${LEGACY_STATE_ROOT}/`)
}

/**
 * True for `@testing-library/react`, the `test-utils` alias, and relative paths
 * to that file (`export * from '@testing-library/react'` would otherwise dodge
 * the high-mock render ratchet).
 */
export function isRenderApiSource(specifier, importerRelPath) {
  if (specifier === '@testing-library/react' || specifier === 'test-utils') return true
  if (!specifier.startsWith('.')) return false
  const resolved = resolveImportPath(importerRelPath, specifier)
  return resolved === TEST_UTILS_ROOT
}

/**
 * True for `common/pure/Modal…` and relative paths that resolve under that tree.
 */
export function isCommonPureModalSource(specifier, importerRelPath) {
  if (specifier === 'common/pure/Modal' || specifier.startsWith('common/pure/Modal/')) return true
  if (!specifier.startsWith('.')) return false
  const resolved = resolveImportPath(importerRelPath, specifier)
  return resolved === COMMON_PURE_MODAL_ROOT || resolved.startsWith(`${COMMON_PURE_MODAL_ROOT}/`)
}

/**
 * Module key for an `index.*` / `styled.*` file, or null when the basename is
 * not one of those generic names.
 */
export function moduleKeyForIndexOrStyledFile(relPath) {
  const normalizedPath = relPath.split('\\').join('/')
  if (!normalizedPath.startsWith(FRONTEND_SRC_PREFIX)) return null
  if (!/\.tsx?$/.test(normalizedPath) || normalizedPath.endsWith('.d.ts')) return null

  const base = path.posix.basename(normalizedPath)
  if (!/^(?:index|styled)\./.test(base)) return null

  const rest = normalizedPath.slice(FRONTEND_SRC_PREFIX.length)
  const parts = rest.split('/')
  if (parts[0] === 'modules' && parts.length > 1) return `modules/${parts[1]}`
  if (parts[0] === 'entities' && parts.length > 1) return `entities/${parts[1]}`
  return parts[0]
}

export function isExcludedHookSource(source) {
  if (source === 'react' || source.startsWith('react/')) return true
  if (source === 'react-dom' || source.startsWith('react-dom/')) return true
  if (source === 'react-redux') return true
  if (source === 'react-router' || source.startsWith('react-router/')) return true
  if (source === 'react-router-dom') return true
  if (source === 'jotai' || source.startsWith('jotai/') || source.startsWith('jotai-')) return true
  if (source === 'swr' || source.startsWith('swr/')) return true
  if (source.startsWith('@lingui/')) return true
  if (source.startsWith('@testing-library/')) return true
  if (source === 'styled-components' || source.startsWith('styled-components/')) return true
  return false
}

export function parseFromClauses(source) {
  const clauses = []
  const re = new RegExp(FROM_CLAUSE_RE.source, 'g')
  let match = re.exec(source)

  while (match) {
    const isTypeForm = Boolean(match[1])
    clauses.push({
      kind: isTypeForm ? match[1] : match[4],
      typeOnly: isTypeForm,
      clause: isTypeForm ? match[2] : match[5],
      source: isTypeForm ? match[3] : match[6],
    })
    match = re.exec(source)
  }

  return clauses
}

export function countBindings(clause) {
  return countValueBindings(clause, { includeTypeSpecifiers: true })
}

export function countValueBindings(clause, options = {}) {
  const includeTypeSpecifiers = options.includeTypeSpecifiers === true
  const namedMatch = clause.match(/\{([^}]*)\}/)
  let count = 0

  if (namedMatch) {
    for (const part of namedMatch[1].split(',')) {
      const trimmed = part.trim()
      if (!trimmed) continue
      if (!includeTypeSpecifiers && /^type\s+/.test(trimmed)) continue
      count += 1
    }
  }

  const side = clause
    .replace(/\{[^}]*\}/g, ' ')
    .replace(/^type\s+/, '')
    .replace(/,/g, ' ')
    .trim()

  if (side.length > 0) count += 1

  return count
}

export function domainHookLocals(clause) {
  const locals = []
  const namedMatch = clause.match(/\{([^}]*)\}/)

  if (namedMatch) {
    for (const part of namedMatch[1].split(',')) {
      const local = localBindingName(part)
      if (local && /^use[A-Z]/.test(local)) locals.push(local)
    }
  }

  const side = clause
    .replace(/\{[^}]*\}/g, ' ')
    .replace(/^type\s+/, '')
    .replace(/,/g, ' ')
    .trim()
  const defaultMatch = side.match(/^([A-Za-z_$][\w$]*)/)
  if (defaultMatch && /^use[A-Z]/.test(defaultMatch[1]) && defaultMatch[1] !== 'type') {
    locals.push(defaultMatch[1])
  }

  return locals
}

/**
 * Runs every detector on one file. Values of `0` / `null` mean “not in the snapshot.”
 *
 * @param {string} relPath repo-relative path using `/`
 * @param {string} source file contents
 */
export function analyzeFile(relPath, source) {
  const normalizedPath = relPath.split('\\').join('/')
  const stripped = maskNonImportStrings(stripComments(source))
  const clauses = parseFromClauses(stripped)

  return {
    legacyStateImportBindings: countLegacyStateBindings(normalizedPath, stripped, clauses),
    hookOrchestration: countHookOrchestration(normalizedPath, stripped, clauses),
    highMockRenderTests: countHighMockRenderTest(normalizedPath, stripped, clauses),
    atomAliasHooks: countAtomAliasHooks(normalizedPath, stripped),
    updaterComponents: countUpdaterComponents(normalizedPath, stripped),
    deprecatedTooltipModalImports: countDeprecatedTooltipModalImports(normalizedPath, stripped, clauses),
  }
}

export function collectFromSources(files) {
  const snapshot = emptySnapshot()

  for (const file of files) {
    const result = analyzeFile(file.relPath, file.source)
    if (result.legacyStateImportBindings > 0) {
      snapshot.legacyStateImportBindings[file.relPath] = result.legacyStateImportBindings
    }
    if (result.hookOrchestration !== null) {
      snapshot.hookOrchestration[file.relPath] = result.hookOrchestration
    }
    if (result.highMockRenderTests !== null) {
      snapshot.highMockRenderTests[file.relPath] = result.highMockRenderTests
    }
    if (result.atomAliasHooks > 0) {
      snapshot.atomAliasHooks[file.relPath] = result.atomAliasHooks
    }
    if (result.updaterComponents > 0) {
      snapshot.updaterComponents[file.relPath] = result.updaterComponents
    }
    if (result.deprecatedTooltipModalImports > 0) {
      snapshot.deprecatedTooltipModalImports[file.relPath] = result.deprecatedTooltipModalImports
    }

    const moduleKey = moduleKeyForIndexOrStyledFile(file.relPath)
    if (moduleKey) {
      snapshot.moduleIndexOrStyledFiles[moduleKey] = (snapshot.moduleIndexOrStyledFiles[moduleKey] || 0) + 1
    }
  }

  return sortSnapshot(snapshot)
}

export function sortSnapshot(snapshot) {
  return {
    legacyStateImportBindings: sortRecord(snapshot.legacyStateImportBindings),
    hookOrchestration: sortRecord(snapshot.hookOrchestration),
    highMockRenderTests: sortRecord(snapshot.highMockRenderTests),
    atomAliasHooks: sortRecord(snapshot.atomAliasHooks),
    updaterComponents: sortRecord(snapshot.updaterComponents),
    moduleIndexOrStyledFiles: sortRecord(snapshot.moduleIndexOrStyledFiles),
    deprecatedTooltipModalImports: sortRecord(snapshot.deprecatedTooltipModalImports),
  }
}

export function emptySnapshot() {
  return {
    legacyStateImportBindings: {},
    hookOrchestration: {},
    highMockRenderTests: {},
    atomAliasHooks: {},
    updaterComponents: {},
    moduleIndexOrStyledFiles: {},
    deprecatedTooltipModalImports: {},
  }
}

/**
 * Local pre-commit decision for a paydown-only baseline refresh.
 * `write` only when every mismatch is a drop or a cleared file.
 * `fail` when a count grew, a counted file is new, or a paydown is mixed with
 * inherited debt. `skip` when the baseline already matches, or the only
 * mismatches are inherited debt. `parent` may be one snapshot or several merge
 * parents; a count that matches any of those snapshots is inherited.
 */
export function paydownUpdateDecision(current, baseline, parent = null) {
  const base = normalizeBaseline(baseline)
  const live = normalizeBaseline(current)
  const parentSnapshots = normalizeParentSnapshots(parent)
  let sawPaydown = false
  let sawInherited = false

  for (const key of SNAPSHOT_KEYS) {
    const currentMap = live[key]
    const baselineMap = base[key]
    const parentMaps = parentSnapshots == null ? null : parentSnapshots.map((snapshot) => snapshot[key])
    const files = new Set([...Object.keys(currentMap), ...Object.keys(baselineMap)])

    for (const file of files) {
      const count = currentMap[file]
      const previous = baselineMap[file]
      if (count === previous) continue

      const grew = previous === undefined ? count !== undefined : count !== undefined && count > previous
      if (grew) {
        const inherited = parentMaps != null && parentMaps.some((parentMap) => count === parentMap[file])
        if (!inherited) return 'fail'
        sawInherited = true
        continue
      }

      sawPaydown = true
    }
  }

  if (sawPaydown && sawInherited) return 'fail'
  if (sawPaydown) return 'write'
  return 'skip'
}

/**
 * Diffs the live snapshot against the committed baseline.
 * Returns `{ errors, warnings }`. New files, higher counts, lower counts, and
 * cleared files are errors. When `parent` is set, a count that already matches
 * that snapshot and is above the baseline is inherited debt: a warning, not an
 * error. `parent` may be one snapshot or several merge parents. A count that
 * matches any of those snapshots is inherited. `comparisonRev` names that
 * commit in the warning.
 */
export function diffBaseline(current, baseline, parent = null, comparisonRev = null) {
  const errors = []
  const warnings = []
  const base = normalizeBaseline(baseline)
  const parentSnapshots = normalizeParentSnapshots(parent)
  const parentMaps = (key) => (parentSnapshots == null ? null : parentSnapshots.map((snapshot) => snapshot[key]))

  compareMap(
    errors,
    warnings,
    current.legacyStateImportBindings,
    base.legacyStateImportBindings,
    parentMaps('legacyStateImportBindings'),
    legacyStateMessage,
    comparisonRev,
  )
  compareMap(
    errors,
    warnings,
    current.hookOrchestration,
    base.hookOrchestration,
    parentMaps('hookOrchestration'),
    hookOrchestrationMessage,
    comparisonRev,
  )
  compareMap(
    errors,
    warnings,
    current.highMockRenderTests,
    base.highMockRenderTests,
    parentMaps('highMockRenderTests'),
    highMockMessage,
    comparisonRev,
  )
  compareMap(
    errors,
    warnings,
    current.atomAliasHooks,
    base.atomAliasHooks,
    parentMaps('atomAliasHooks'),
    atomAliasMessage,
    comparisonRev,
  )
  compareMap(
    errors,
    warnings,
    current.updaterComponents,
    base.updaterComponents,
    parentMaps('updaterComponents'),
    updaterComponentsMessage,
    comparisonRev,
  )
  compareMap(
    errors,
    warnings,
    current.moduleIndexOrStyledFiles,
    base.moduleIndexOrStyledFiles,
    parentMaps('moduleIndexOrStyledFiles'),
    moduleIndexOrStyledMessage,
    comparisonRev,
  )
  compareMap(
    errors,
    warnings,
    current.deprecatedTooltipModalImports,
    base.deprecatedTooltipModalImports,
    parentMaps('deprecatedTooltipModalImports'),
    deprecatedTooltipModalMessage,
    comparisonRev,
  )

  return { errors, warnings }
}

/** @see file overview — `legacyStateImportBindings` */
function countLegacyStateBindings(relPath, source, clauses) {
  let count = 0

  for (const entry of clauses) {
    if (!isLegacyStateImportSource(entry.source, relPath)) continue
    if (entry.typeOnly) continue
    const valueCount = countValueBindings(entry.clause)
    if (valueCount > 0) count += valueCount
  }

  const bareRe = new RegExp(BARE_IMPORT_RE.source, 'g')
  let bareMatch = bareRe.exec(source)
  while (bareMatch) {
    if (isLegacyStateImportSource(bareMatch[1], relPath)) count += 1
    bareMatch = bareRe.exec(source)
  }

  const dynamicRe = new RegExp(DYNAMIC_IMPORT_RE.source, 'g')
  let dynamicMatch = dynamicRe.exec(source)
  while (dynamicMatch) {
    if (isLegacyStateImportSource(dynamicMatch[1], relPath)) count += 1
    dynamicMatch = dynamicRe.exec(source)
  }

  return count
}

/**
 * @returns {number | null} domain hooks called inside memo/effect callbacks, or null when under the limit
 * @see file overview — `hookOrchestration`
 */
function countHookOrchestration(relPath, source, clauses) {
  if (!isDomainHookFile(relPath)) return null

  const domainHooks = []
  for (const entry of clauses) {
    if (entry.kind !== 'import' || entry.typeOnly) continue
    if (isExcludedHookSource(entry.source)) continue
    domainHooks.push(...domainHookLocals(entry.clause))
  }
  if (domainHooks.length === 0) return null

  const callbackBodies = extractLifecycleCallbackBodies(source)
  if (callbackBodies.length === 0) return null

  const combined = callbackBodies.join('\n')
  let usedInside = 0
  for (const name of domainHooks) {
    const callRe = new RegExp(String.raw`\b${escapeRegExp(name)}\s*\(`)
    if (callRe.test(combined)) usedInside += 1
  }

  return usedInside >= DOMAIN_HOOK_IMPORT_LIMIT ? usedInside : null
}

function extractLifecycleCallbackBodies(source) {
  const bodies = []
  const re = new RegExp(LIFECYCLE_HOOK_CALL_RE.source, 'g')
  let match = re.exec(source)

  while (match) {
    const openParen = match.index + match[0].length - 1
    const closeParen = matchingCloser(source, openParen, '(', ')')
    if (closeParen < 0) {
      match = re.exec(source)
      continue
    }
    const args = source.slice(openParen + 1, closeParen)
    const body = extractFirstArgCallbackBody(args)
    if (body !== null) bodies.push(body)
    match = re.exec(source)
  }

  return bodies
}

function extractFirstArgCallbackBody(args) {
  let i = 0
  while (i < args.length && /\s/.test(args[i])) i += 1

  if (args.startsWith('async', i) && (args.length === i + 5 || /\s|\(/.test(args[i + 5] ?? ''))) {
    i += 5
    while (i < args.length && /\s/.test(args[i])) i += 1
  }

  if (args.startsWith('function', i)) {
    const parenStart = args.indexOf('(', i + 'function'.length)
    if (parenStart < 0) return null
    const parenEnd = matchingCloser(args, parenStart, '(', ')')
    if (parenEnd < 0) return null
    let j = parenEnd + 1
    while (j < args.length && /\s/.test(args[j])) j += 1
    if (args[j] !== '{') return null
    const braceEnd = matchingCloser(args, j, '{', '}')
    if (braceEnd < 0) return null
    return args.slice(j + 1, braceEnd)
  }

  const arrow = findArrow(args, i)
  if (arrow < 0) return null

  let j = arrow + 2
  while (j < args.length && /\s/.test(args[j])) j += 1
  if (args[j] === '{') {
    const braceEnd = matchingCloser(args, j, '{', '}')
    if (braceEnd < 0) return null
    return args.slice(j + 1, braceEnd)
  }

  return args.slice(j, findTopLevelCommaOrEnd(args, j))
}

function findTopLevelCommaOrEnd(source, start) {
  let paren = 0
  let bracket = 0
  let brace = 0

  for (let i = start; i < source.length; i++) {
    const ch = source[i]
    if (ch === '"' || ch === "'" || ch === '`') {
      i = skipString(source, i)
      continue
    }
    if (ch === '(') paren += 1
    else if (ch === ')') paren = Math.max(0, paren - 1)
    else if (ch === '[') bracket += 1
    else if (ch === ']') bracket = Math.max(0, bracket - 1)
    else if (ch === '{') brace += 1
    else if (ch === '}') brace = Math.max(0, brace - 1)
    else if (ch === ',' && paren === 0 && bracket === 0 && brace === 0) return i
  }

  return source.length
}

/**
 * @returns {number | null} jest.mock count when above the limit with render/renderHook, else null
 * @see file overview — `highMockRenderTests`
 */
function countHighMockRenderTest(relPath, source, clauses) {
  if (!isUnitTestFile(relPath)) return null
  if (!importsRenderApi(relPath, source, clauses)) return null

  const mockCount = (source.match(/\bjest\.mock\s*\(/g) || []).length
  return mockCount > HIGH_MOCK_LIMIT ? mockCount : null
}

/**
 * True when the file imports `render` / `renderHook` from RTL or `test-utils`
 * (alias or relative path to `apps/cowswap-frontend/src/test-utils`).
 * Namespace imports count only when `.render` / `.renderHook` is used — not `rtl.screen` alone.
 */
function importsRenderApi(relPath, source, clauses) {
  for (const entry of clauses) {
    if (entry.kind !== 'import' || !isRenderApiSource(entry.source, relPath)) continue
    const namespaceMatch = entry.clause.match(/\*\s+as\s+([A-Za-z_$][\w$]*)/)
    if (namespaceMatch) {
      const namespace = namespaceMatch[1]
      const usage = new RegExp(String.raw`\b${escapeRegExp(namespace)}\.(?:renderHook|render)\b`)
      if (usage.test(source)) return true
      continue
    }
    if (/\brenderHook\b/.test(entry.clause) || /\brender\b/.test(entry.clause)) return true
  }
  return false
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function isDomainHookFile(relPath) {
  if (!/^apps\/cowswap-frontend\/src\/(modules|entities|common)\//.test(relPath)) return false
  if (!/\/hooks\//.test(relPath)) return false
  if (/\.(?:test|spec)\.tsx?$/.test(relPath)) return false
  if (/\.d\.ts$/.test(relPath)) return false
  return /\.tsx?$/.test(relPath)
}

function isUnitTestFile(relPath) {
  return /^apps\/cowswap-frontend\/src\/.+\.(?:test|spec)\.tsx?$/.test(relPath)
}

/** @see file overview — `atomAliasHooks` */
function countAtomAliasHooks(relPath, source) {
  if (isUnitTestFile(relPath)) return 0

  let count = 0
  const functionRe = /\bfunction\s+use[A-Z]\w*\b/g
  let match = functionRe.exec(source)
  while (match) {
    const body = extractFunctionBody(source, functionRe.lastIndex)
    if (body !== null && isAtomAliasBody(body)) count += 1
    match = functionRe.exec(source)
  }

  const constRe = /\bconst\s+use[A-Z]\w*\b/g
  match = constRe.exec(source)
  while (match) {
    const body = extractArrowBody(source, constRe.lastIndex)
    if (body !== null && isAtomAliasBody(body)) count += 1
    match = constRe.exec(source)
  }

  return count
}

/** @see file overview — `updaterComponents` */
function countUpdaterComponents(relPath, source) {
  if (isUnitTestFile(relPath)) return 0
  if (!/\.tsx?$/.test(relPath) || relPath.endsWith('.d.ts')) return 0

  let count = 0
  const re = new RegExp(UPDATER_DECL_RE.source, 'g')
  let match = re.exec(source)
  while (match) {
    count += 1
    match = re.exec(source)
  }
  return count
}

/**
 * @see file overview — `deprecatedTooltipModalImports`
 */
function countDeprecatedTooltipModalImports(relPath, source, clauses) {
  let count = 0

  for (const entry of clauses) {
    if (entry.typeOnly) continue
    if (isCommonPureModalSource(entry.source, relPath)) {
      count += countValueBindings(entry.clause)
      continue
    }
    for (const name of namedImportOriginals(entry.clause)) {
      if (DEPRECATED_TOOLTIP_MODAL_NAMES.has(name)) count += 1
    }
  }

  return count
}

function namedImportOriginals(clause) {
  const namedMatch = clause.match(/\{([^}]*)\}/)
  if (!namedMatch) return []

  const names = []
  for (const part of namedMatch[1].split(',')) {
    const trimmed = part.trim()
    if (!trimmed || /^type\s+/.test(trimmed)) continue
    const asMatch = trimmed.match(/^([A-Za-z_$][\w$]*)\s+as\s+/)
    if (asMatch) {
      names.push(asMatch[1])
      continue
    }
    const idMatch = trimmed.match(/^([A-Za-z_$][\w$]*)/)
    if (idMatch) names.push(idMatch[1])
  }
  return names
}

function isAtomAliasBody(body) {
  const compact = body.replace(/\s+/g, ' ').trim()
  return ATOM_ALIAS_RETURN.test(compact) || ATOM_ALIAS_EXPR.test(compact) || ATOM_ALIAS_TEMP.test(compact)
}

function extractFunctionBody(source, from) {
  const parenStart = source.indexOf('(', from)
  if (parenStart < 0) return null
  const parenEnd = matchingCloser(source, parenStart, '(', ')')
  if (parenEnd < 0) return null
  return findImplementationBrace(source, parenEnd + 1)
}

function findImplementationBrace(source, from) {
  let i = from
  while (i < source.length) {
    const ch = source[i]
    if (ch === '"' || ch === "'" || ch === '`') {
      i = skipString(source, i) + 1
      continue
    }
    if (ch === '(' || ch === '<' || ch === '[') {
      const close = ch === '(' ? ')' : ch === '<' ? '>' : ']'
      const end = matchingCloser(source, i, ch, close)
      if (end < 0) return null
      i = end + 1
      continue
    }
    if (ch === '{') {
      let prev = i - 1
      while (prev >= 0 && /\s/.test(source[prev])) prev -= 1
      // Object return types put `{` right after `:`; keep scanning for the body.
      if (prev >= 0 && source[prev] === ':') {
        const typeEnd = matchingCloser(source, i, '{', '}')
        if (typeEnd < 0) return null
        i = typeEnd + 1
        continue
      }
      const end = matchingCloser(source, i, '{', '}')
      if (end < 0) return null
      return source.slice(i + 1, end)
    }
    if (ch === ';') return null
    i += 1
  }
  return null
}

function extractArrowBody(source, from) {
  const eq = findTopLevelEquals(source, from)
  if (eq < 0) return null

  let i = eq + 1
  while (i < source.length && /\s/.test(source[i])) i += 1
  if (source.startsWith('async', i) && /\s/.test(source[i + 5] ?? '')) {
    i += 5
    while (i < source.length && /\s/.test(source[i])) i += 1
  }
  if (source.startsWith('function', i)) return extractFunctionBody(source, i + 'function'.length)
  if (source[i] === '<') {
    const end = matchingCloser(source, i, '<', '>')
    if (end < 0) return null
    i = end + 1
    while (i < source.length && /\s/.test(source[i])) i += 1
  }
  if (source[i] !== '(') return null

  const parenEnd = matchingCloser(source, i, '(', ')')
  if (parenEnd < 0) return null
  const arrow = findArrow(source, parenEnd + 1)
  if (arrow < 0) return null

  i = arrow + 2
  while (i < source.length && /\s/.test(source[i])) i += 1
  if (source[i] === '{') {
    const end = matchingCloser(source, i, '{', '}')
    if (end < 0) return null
    return source.slice(i + 1, end)
  }

  return source.slice(i, findExpressionEnd(source, i))
}

function findTopLevelEquals(source, from) {
  let angle = 0
  let paren = 0
  let brace = 0
  let bracket = 0

  for (let i = from; i < source.length; i++) {
    const ch = source[i]
    if (ch === '"' || ch === "'" || ch === '`') {
      i = skipString(source, i)
      continue
    }
    if (ch === '<') angle += 1
    else if (ch === '>') {
      if (source[i - 1] !== '=') angle = Math.max(0, angle - 1)
    } else if (ch === '(') paren += 1
    else if (ch === ')') paren = Math.max(0, paren - 1)
    else if (ch === '{') brace += 1
    else if (ch === '}') brace = Math.max(0, brace - 1)
    else if (ch === '[') bracket += 1
    else if (ch === ']') bracket = Math.max(0, bracket - 1)
    else if (isAssignmentEquals(source, i) && angle === 0 && paren === 0 && brace === 0 && bracket === 0) return i
    else if (ch === ';' && angle === 0 && paren === 0 && brace === 0 && bracket === 0) return -1
  }

  return -1
}

function findArrow(source, from) {
  let angle = 0
  let paren = 0
  let brace = 0
  let bracket = 0

  for (let i = from; i < source.length; i++) {
    const ch = source[i]
    if (ch === '"' || ch === "'" || ch === '`') {
      i = skipString(source, i)
      continue
    }
    if (ch === '(') paren += 1
    else if (ch === ')') paren = Math.max(0, paren - 1)
    else if (ch === '<') angle += 1
    else if (ch === '>') {
      if (source[i - 1] !== '=') angle = Math.max(0, angle - 1)
    } else if (ch === '{') brace += 1
    else if (ch === '}') brace = Math.max(0, brace - 1)
    else if (ch === '[') bracket += 1
    else if (ch === ']') bracket = Math.max(0, bracket - 1)
    else if (ch === '=' && source[i + 1] === '>' && angle === 0 && paren === 0 && brace === 0 && bracket === 0) return i
    else if (ch === ';' && angle === 0 && paren === 0 && brace === 0 && bracket === 0) return -1
  }

  return -1
}

function findExpressionEnd(source, start) {
  let paren = 0
  let bracket = 0
  let brace = 0

  for (let i = start; i < source.length; i++) {
    const ch = source[i]
    if (ch === '"' || ch === "'" || ch === '`') {
      i = skipString(source, i)
      continue
    }
    if (ch === '(') paren += 1
    else if (ch === ')') {
      if (paren === 0) return i
      paren -= 1
    } else if (ch === '[') bracket += 1
    else if (ch === ']') {
      if (bracket === 0) return i
      bracket -= 1
    } else if (ch === '{') brace += 1
    else if (ch === '}') {
      if (brace === 0) return i
      brace -= 1
    } else if ((ch === ';' || ch === '\n' || ch === ',') && paren === 0 && bracket === 0 && brace === 0) return i
  }

  return source.length
}

function isAssignmentEquals(source, index) {
  const ch = source[index]
  if (ch !== '=') return false
  const prev = source[index - 1]
  const next = source[index + 1]
  return next !== '=' && next !== '>' && prev !== '=' && prev !== '!' && prev !== '<' && prev !== '>'
}

function matchingCloser(source, openIndex, open, close) {
  let depth = 0
  for (let i = openIndex; i < source.length; i++) {
    const ch = source[i]
    if (ch === '"' || ch === "'" || ch === '`') {
      i = skipString(source, i)
      continue
    }
    if (ch === open) depth += 1
    else if (ch === close) {
      if (close === '>' && source[i - 1] === '=') continue
      depth -= 1
      if (depth === 0) return i
    }
  }
  return -1
}

function skipString(source, start) {
  const quote = source[start]
  for (let i = start + 1; i < source.length; i++) {
    if (source[i] === '\\') {
      i += 1
      continue
    }
    if (quote === '`' && source[i] === '$' && source[i + 1] === '{') {
      const end = matchingCloser(source, i + 1, '{', '}')
      if (end < 0) return source.length - 1
      i = end
      continue
    }
    if (source[i] === quote) return i
  }
  return source.length - 1
}

function localBindingName(part) {
  const cleaned = part.trim().replace(/^type\s+/, '')
  if (!cleaned) return null

  const asMatch = cleaned.match(/\bas\s+([A-Za-z_$][\w$]*)\s*$/)
  if (asMatch) return asMatch[1]

  const idMatch = cleaned.match(/^([A-Za-z_$][\w$]*)/)
  return idMatch ? idMatch[1] : null
}

/**
 * Ratchet comparison for one metric map.
 * New and increased counts block growth. Decreased and removed counts force a
 * baseline refresh so paid-down debt cannot leave a stale green snapshot.
 * When `parents` is set, a count that already matches any comparison commit and
 * is above the baseline is inherited debt: warn, do not fail.
 */
function compareMap(errors, warnings, current, baseline, parents, messageFor, comparisonRev) {
  const parentProvided = parents != null
  const files = new Set([
    ...Object.keys(current),
    ...Object.keys(baseline),
    ...(parentProvided ? parents.flatMap((parent) => Object.keys(parent)) : []),
  ])

  for (const file of [...files].sort((a, b) => a.localeCompare(b))) {
    const count = current[file]
    const previous = baseline[file]
    const inherited = parentProvided && parents.some((parent) => count === parent[file])

    if (inherited && count !== undefined && (previous === undefined || count > previous)) {
      warnings.push(inheritedGrowthWarning(file, count, previous, comparisonRev))
      continue
    }

    if (previous === undefined) {
      if (count === undefined) continue
      errors.push(messageFor('new', file, count))
    } else if (count === undefined) {
      errors.push(messageFor('removed', file, 0, previous))
    } else if (count > previous) {
      errors.push(messageFor('increased', file, count, previous))
    } else if (count < previous) {
      errors.push(messageFor('decreased', file, count, previous))
    }
  }
}

function inheritedGrowthWarning(file, count, previous, comparisonRev) {
  const recorded = previous === undefined ? 'no baseline entry' : `baseline ${previous}`
  const compared = comparisonRev || 'the comparison commit'
  return `${file} is ${count} on this tree and on ${compared} (${recorded}). Refresh the baseline only when ${compared} is the base branch. If this branch added the count, remove the debt or record the increase with \`pnpm arch:baseline:update\`.`
}

function baselineUpdateHint() {
  return 'Run `pnpm arch:baseline:update` in the same PR that paid down the debt.'
}

function baselineIncreaseHint() {
  return 'If this increase is intentional, run `pnpm arch:baseline:update` and commit the updated baseline in the same PR.'
}

function legacyStateMessage(kind, file, count, previous) {
  if (kind === 'removed') {
    return `legacy/state imports cleared in ${file} (was ${previous} bindings). ${baselineUpdateHint()}`
  }
  if (kind === 'decreased') {
    return `legacy/state imports in ${file} dropped from ${previous} to ${count} bindings. ${baselineUpdateHint()}`
  }
  const change =
    kind === 'new'
      ? `New legacy/state import in ${file} (${count} bindings).`
      : `legacy/state imports in ${file} grew from ${previous} to ${count} bindings.`
  return `${change} Do not add Redux store dependencies. Read or write a Jotai atom, or extend an existing pure helper. ${baselineIncreaseHint()}`
}

function hookOrchestrationMessage(kind, file, count, previous) {
  if (kind === 'removed') {
    return `Hook orchestration cleared in ${file} (was ${previous}). ${baselineUpdateHint()}`
  }
  if (kind === 'decreased') {
    return `${file} domain-hook orchestration dropped from ${previous} to ${count}. ${baselineUpdateHint()}`
  }
  const change =
    kind === 'new'
      ? `${file} orchestrates ${count} domain hooks inside useMemo/useCallback/useEffect.`
      : `${file} domain-hook orchestration grew from ${previous} to ${count}.`
  return `${change} Move the derivation into a Jotai atom under state/ or a pure function under utils/. ${baselineIncreaseHint()}`
}

function highMockMessage(kind, file, count, previous) {
  if (kind === 'removed') {
    return `High-mock render test cleared in ${file} (was ${previous} mocks). ${baselineUpdateHint()}`
  }
  if (kind === 'decreased') {
    return `${file} jest.mock() calls dropped from ${previous} to ${count} alongside render/renderHook. ${baselineUpdateHint()}`
  }
  const change =
    kind === 'new'
      ? `${file} has ${count} jest.mock() calls plus render/renderHook.`
      : `${file} jest.mock() calls grew from ${previous} to ${count} alongside render/renderHook.`
  return `${change} Test the pure function or atom with createStore() in a .test.ts file. render/renderHook is for a complex stateful container or a browser-only hook. ${baselineIncreaseHint()}`
}

function atomAliasMessage(kind, file, count, previous) {
  if (kind === 'removed') {
    return `Atom-alias hooks cleared in ${file} (was ${previous}). ${baselineUpdateHint()}`
  }
  if (kind === 'decreased') {
    return `${file} atom-alias hooks dropped from ${previous} to ${count}. ${baselineUpdateHint()}`
  }
  const change =
    kind === 'new'
      ? `${file} adds ${count} hook${count === 1 ? '' : 's'} that only forward useAtomValue, useSetAtom, or useAtom.`
      : `${file} atom-alias hooks grew from ${previous} to ${count}.`
  return `${change} Call useAtomValue, useSetAtom, or useAtom on the atom at the component. ${baselineIncreaseHint()}`
}

function updaterComponentsMessage(kind, file, count, previous) {
  if (kind === 'removed') {
    return `Updater components cleared in ${file} (was ${previous}). ${baselineUpdateHint()}`
  }
  if (kind === 'decreased') {
    return `${file} updater components dropped from ${previous} to ${count}. ${baselineUpdateHint()}`
  }
  const change =
    kind === 'new'
      ? `${file} adds ${count} updater component${count === 1 ? '' : 's'}.`
      : `${file} updater components grew from ${previous} to ${count}.`
  return `${change} Prefer atom-only logic in state/. A useEffect that writes state after render is the extra pass React tells you to remove when no external system is involved (https://react.dev/learn/you-might-not-need-an-effect). Setting an atom from useEffect should be avoided when the inputs can be atoms, because the Effect runs late; it stays valid only to bridge props or state from a library that cannot be an atom (https://github.com/pmndrs/jotai/discussions/1650). Use atom.onMount plus observe from jotai-effect (preferred) while the atom has listeners. A store-lifetime subscription is observe(effect, store). atomEffect is the mounted-atom form: it runs only while that atom has a subscriber, and cleanup runs when the last subscriber leaves (https://jotai.org/docs/extensions/effect). ${baselineIncreaseHint()}`
}

function moduleIndexOrStyledMessage(kind, moduleKey, count, previous) {
  if (kind === 'removed') {
    return `Module ${moduleKey} cleared all index.* / styled.* files (was ${previous}). ${baselineUpdateHint()}`
  }
  if (kind === 'decreased') {
    return `Module ${moduleKey} index.* / styled.* files dropped from ${previous} to ${count}. ${baselineUpdateHint()}`
  }
  const change =
    kind === 'new'
      ? `Module ${moduleKey} has ${count} index.* / styled.* file${count === 1 ? '' : 's'} (new to baseline).`
      : `Module ${moduleKey} index.* / styled.* files grew from ${previous} to ${count}.`
  return `${change} Prefer an explicit suffix (*.container.tsx, *.pure.tsx, Component.styled.ts) over a generic index or styled filename. ${baselineIncreaseHint()}`
}

function deprecatedTooltipModalMessage(kind, file, count, previous) {
  if (kind === 'removed') {
    return `Deprecated tooltip/modal imports cleared in ${file} (was ${previous} bindings). ${baselineUpdateHint()}`
  }
  if (kind === 'decreased') {
    return `${file} deprecated tooltip/modal imports dropped from ${previous} to ${count} bindings. ${baselineUpdateHint()}`
  }
  const change =
    kind === 'new'
      ? `New deprecated tooltip/modal import in ${file} (${count} bindings).`
      : `Deprecated tooltip/modal imports in ${file} grew from ${previous} to ${count} bindings.`
  return `${change} Use NewTooltip or Dialog from @cowprotocol/ui instead of InfoTooltip, Tooltip, CowModal, or common/pure/Modal. ${baselineIncreaseHint()}`
}

function normalizeParentSnapshots(parent) {
  if (parent == null) return null
  const snapshots = Array.isArray(parent) ? parent : [parent]
  return snapshots.map((snapshot) => normalizeBaseline(snapshot))
}

function normalizeBaseline(baseline) {
  const normalized = emptySnapshot()
  if (!baseline || typeof baseline !== 'object') return normalized

  for (const key of SNAPSHOT_KEYS) {
    const value = baseline[key]
    if (!value || typeof value !== 'object' || Array.isArray(value)) continue
    normalized[key] = value
  }

  return normalized
}

function sortRecord(record) {
  return Object.fromEntries(Object.entries(record).sort(([a], [b]) => a.localeCompare(b)))
}
