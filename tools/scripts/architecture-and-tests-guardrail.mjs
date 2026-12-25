#!/usr/bin/env node

/**
 * CLI for `pnpm arch:check`, `pnpm arch:baseline:update`, and the pre-commit
 * `--update-paydown` path.
 *
 * Prevents cowswap-frontend architecture debt from growing unnoticed by comparing
 * counts against `tools/baselines/architecture-and-tests-baseline.json`:
 * - legacy Redux value imports
 * - domain-hook orchestration inside memo/effect callbacks
 * - atom-alias hooks
 * - mock-heavy `render` / `renderHook` tests
 * - updater components
 * - per-module `index.*` / `styled.*` files
 * - deprecated tooltip/modal imports
 *
 * Why a ratchet (not a hard ban): existing debt stays until paid down; new or
 * grown debt fails CI unless the owner records the new count with `--update`
 * in the same PR. A drop or cleared file also fails until that update, so the
 * baseline tracks real progress.
 *
 * Pull request and local runs also compare the tree to a comparison commit.
 * On a pull request that commit is the base branch tip. Locally it is `HEAD^`
 * when the scanned counts match `HEAD`, and `HEAD` when those counts differ.
 * During a local merge, and after a local merge commit, a count that matches
 * either parent is inherited. A count that matches the
 * comparison commit and is above the baseline is inherited debt: the check
 * warns and stays green. A count above the comparison commit fails unless the
 * baseline already records that count. Locally the comparison commit can be
 * the author's own earlier commit.
 *
 * On a push (`GITHUB_EVENT_NAME=push`) the check compares the tree to the
 * baseline only.
 *
 * Detectors and examples: `architecture-and-tests-guardrail-lib.mjs`.
 * Policy: `docs/STATE_MANAGEMENT.md`, `docs/HARNESS_HARDENING.md`.
 * Walkthrough: `docs/HARNESS_HARDENING.md`.
 */

import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'

import {
  analyzeFile,
  collectFromSources,
  diffBaseline,
  emptySnapshot,
  moduleKeyForIndexOrStyledFile,
  paydownUpdateDecision,
  sortSnapshot,
} from './architecture-and-tests-guardrail-lib.mjs'

const repoRoot = process.cwd()
const baselinePath = path.join(repoRoot, 'tools/baselines/architecture-and-tests-baseline.json')
const sourceRoot = path.join(repoRoot, 'apps/cowswap-frontend/src')
const update = process.argv.includes('--update')
const updatePaydown = process.argv.includes('--update-paydown')

if (!fs.existsSync(sourceRoot)) {
  console.error(
    `❌ arch:check failed: missing ${path.relative(repoRoot, sourceRoot)}. Expected the cowswap-frontend source tree.`,
  )
  process.exit(1)
}

const current = sortSnapshot(collectFrontendSnapshot(sourceRoot, repoRoot))

if (updatePaydown) {
  process.exit(runPaydownUpdate(repoRoot, baselinePath))
}

if (update) {
  fs.mkdirSync(path.dirname(baselinePath), { recursive: true })
  fs.writeFileSync(baselinePath, `${JSON.stringify(current, null, 2)}\n`)
  console.log(`arch:baseline:update wrote ${path.relative(repoRoot, baselinePath)}`)
  process.exit(0)
}

if (!fs.existsSync(baselinePath)) {
  console.error(
    `❌ arch:check failed: missing ${path.relative(repoRoot, baselinePath)}. Run pnpm arch:baseline:update after reviewing the snapshot.`,
  )
  process.exit(1)
}

const baseline = JSON.parse(fs.readFileSync(baselinePath, 'utf8'))
// A push's HEAD^ is already the previous commit on the branch, so a parent compare would miss debt added earlier in the same push.
const comparison = process.env.GITHUB_EVENT_NAME === 'push' ? null : loadParentSnapshot(repoRoot, current)
const { errors, warnings } = diffBaseline(
  current,
  baseline,
  comparison?.snapshots ?? null,
  comparison?.rev ?? null,
)

if (warnings.length > 0) {
  console.log('arch:check warnings:')
  for (const warning of warnings) {
    console.log(`- ${warning}`)
  }
}

if (errors.length > 0) {
  console.error('❌ arch:check failed:')
  for (const error of errors) {
    console.error(`- ${error}`)
  }
  process.exit(1)
}

const legacyCount = Object.keys(current.legacyStateImportBindings).length
const hookCount = Object.keys(current.hookOrchestration).length
const testCount = Object.keys(current.highMockRenderTests).length
const aliasCount = Object.keys(current.atomAliasHooks).length
const updaterCount = Object.keys(current.updaterComponents).length
const updaterDecls = Object.values(current.updaterComponents).reduce((sum, n) => sum + n, 0)
const indexStyledModules = Object.keys(current.moduleIndexOrStyledFiles).length
const indexStyledFiles = Object.values(current.moduleIndexOrStyledFiles).reduce((sum, n) => sum + n, 0)
const deprecatedCount = Object.keys(current.deprecatedTooltipModalImports).length
console.log('✅ arch:check passed')
console.log(`- legacy/state files: ${legacyCount}`)
console.log(`- hook orchestration: ${hookCount}`)
console.log(`- high-mock render tests: ${testCount}`)
console.log(`- atom-alias hooks: ${aliasCount}`)
console.log(`- updater components: ${updaterDecls} in ${updaterCount} files`)
console.log(`- index/styled files: ${indexStyledFiles} across ${indexStyledModules} modules`)
console.log(`- deprecated tooltip/modal files: ${deprecatedCount}`)

function collectFrontendSnapshot(root, repo) {
  const snapshot = emptySnapshot()

  for (const absolutePath of walkTypeScriptFiles(root)) {
    const relPath = path.relative(repo, absolutePath).split(path.sep).join('/')
    const source = fs.readFileSync(absolutePath, 'utf8')
    const result = analyzeFile(relPath, source)

    if (result.legacyStateImportBindings > 0) {
      snapshot.legacyStateImportBindings[relPath] = result.legacyStateImportBindings
    }
    if (result.hookOrchestration !== null) {
      snapshot.hookOrchestration[relPath] = result.hookOrchestration
    }
    if (result.highMockRenderTests !== null) {
      snapshot.highMockRenderTests[relPath] = result.highMockRenderTests
    }
    if (result.atomAliasHooks > 0) {
      snapshot.atomAliasHooks[relPath] = result.atomAliasHooks
    }
    if (result.updaterComponents > 0) {
      snapshot.updaterComponents[relPath] = result.updaterComponents
    }
    if (result.deprecatedTooltipModalImports > 0) {
      snapshot.deprecatedTooltipModalImports[relPath] = result.deprecatedTooltipModalImports
    }

    const moduleKey = moduleKeyForIndexOrStyledFile(relPath)
    if (moduleKey) {
      snapshot.moduleIndexOrStyledFiles[moduleKey] = (snapshot.moduleIndexOrStyledFiles[moduleKey] || 0) + 1
    }
  }

  return snapshot
}

function walkTypeScriptFiles(directory) {
  const files = []

  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    if (entry.name === 'node_modules' || entry.name === 'locales') continue
    const absolutePath = path.join(directory, entry.name)
    if (entry.isDirectory()) {
      files.push(...walkTypeScriptFiles(absolutePath))
      continue
    }
    if (!entry.isFile() || !isScannedSourceFile(entry.name)) continue
    files.push(absolutePath)
  }

  return files
}

function isScannedSourceFile(name) {
  return /\.tsx?$/.test(name) && !name.endsWith('.d.ts')
}

function isScannedSourcePath(relPath) {
  const parts = relPath.split('/')
  if (parts.includes('node_modules') || parts.includes('locales')) return false
  return isScannedSourceFile(parts[parts.length - 1] ?? '')
}

function runPaydownUpdate(repoRoot, baselinePath) {
  const baselineRelPath = path.relative(repoRoot, baselinePath)

  if (!fs.existsSync(baselinePath)) {
    console.error(`arch:baseline paydown skipped: missing ${baselineRelPath}.`)
    return 1
  }

  if (scannedFilesHaveUnstagedEdits(repoRoot)) {
    console.log('arch:baseline paydown skipped: scanned files have unstaged edits.')
    return 0
  }

  const committed = loadIndexSnapshot(repoRoot)
  if (!committed) {
    console.log('arch:baseline paydown skipped: could not read the staged tree.')
    return 0
  }

  const stagedBaseline = loadIndexBaseline(repoRoot, baselineRelPath)
  if (!stagedBaseline) {
    console.log('arch:baseline paydown skipped: could not read the staged baseline.')
    return 0
  }

  const worktreeBaseline = loadWorktreeBaseline(baselinePath)
  if (worktreeBaseline === null) {
    console.error(`arch:baseline paydown failed: ${baselineRelPath} is not valid JSON.`)
    return 1
  }

  const parentSnapshots = loadPaydownParentSnapshots(repoRoot)
  const decision = paydownUpdateDecision(committed, stagedBaseline, parentSnapshots)

  if (decision === 'fail') {
    console.error(
      'arch:baseline paydown refused: a count grew, a counted file is new, or a paydown is mixed with inherited debt. The baseline was left unchanged. Remove the new debt, or run `pnpm arch:baseline:update` if the increase is intentional.',
    )
    return 1
  }

  if (decision === 'skip') return 0

  const worktreeMatchesIndex = snapshotsEqual(worktreeBaseline, stagedBaseline)
  if (!worktreeMatchesIndex) {
    if (snapshotsEqual(worktreeBaseline, committed)) {
      runGit(repoRoot, ['add', '--', baselineRelPath])
      console.log(`arch:baseline paydown staged ${baselineRelPath}`)
      return 0
    }
    console.log('arch:baseline paydown skipped: the baseline has unstaged edits.')
    return 0
  }

  writeBaselineAtomically(baselinePath, `${JSON.stringify(committed, null, 2)}\n`)
  runGit(repoRoot, ['add', '--', baselineRelPath])
  console.log(`arch:baseline paydown wrote and staged ${baselineRelPath}`)
  return 0
}

function writeBaselineAtomically(baselinePath, contents) {
  const tempPath = `${baselinePath}.${process.pid}.tmp`
  try {
    fs.writeFileSync(tempPath, contents)
    fs.renameSync(tempPath, baselinePath)
  } catch (err) {
    fs.rmSync(tempPath, { force: true })
    throw err
  }
}

function loadIndexBaseline(repoRoot, baselineRelPath) {
  try {
    const text = runGit(repoRoot, ['show', `:${baselineRelPath}`], { encoding: 'utf8' })
    return sortSnapshot(JSON.parse(text))
  } catch {
    return null
  }
}

function loadWorktreeBaseline(baselinePath) {
  try {
    return sortSnapshot(JSON.parse(fs.readFileSync(baselinePath, 'utf8')))
  } catch {
    return null
  }
}

function scannedFilesHaveUnstagedEdits(repoRoot) {
  try {
    const unstaged = runGit(repoRoot, ['diff', '--name-only', '-z', '--', 'apps/cowswap-frontend/src'], {
      encoding: 'utf8',
    })
    const untracked = runGit(
      repoRoot,
      ['ls-files', '--others', '--exclude-standard', '-z', '--', 'apps/cowswap-frontend/src'],
      { encoding: 'utf8' },
    )
    return `${unstaged}${untracked}`.split('\0').some((relPath) => relPath && isScannedSourcePath(relPath))
  } catch {
    return true
  }
}

function loadIndexSnapshot(repoRoot) {
  try {
    const listed = runGit(repoRoot, ['ls-files', '-s', '-z', '--', 'apps/cowswap-frontend/src'], {
      encoding: 'utf8',
      maxBuffer: 32 * 1024 * 1024,
    })
    const relPaths = regularIndexPaths(listed)
    if (relPaths.length === 0) return sortSnapshot(emptySnapshot())

    const batch = runGit(repoRoot, ['cat-file', '--batch'], {
      input: `${relPaths.map((relPath) => `:${relPath}`).join('\n')}\n`,
      maxBuffer: 128 * 1024 * 1024,
    })
    const files = parseCatFileBatch(batch, relPaths)
    if (!files) return null
    return sortSnapshot(collectFromSources(files))
  } catch {
    return null
  }
}

function regularIndexPaths(listed) {
  const relPaths = []

  for (const record of listed.split('\0')) {
    if (!record) continue
    const tabIndex = record.indexOf('\t')
    if (tabIndex < 0) continue
    const mode = record.slice(0, tabIndex).split(' ')[0]
    if (mode !== '100644' && mode !== '100755') continue
    const relPath = record.slice(tabIndex + 1)
    if (!isScannedSourcePath(relPath)) continue
    relPaths.push(relPath)
  }

  return relPaths
}

function loadParentSnapshot(repoRoot, current) {
  const revs = resolveComparisonRevs(repoRoot, current)
  if (!revs) return null

  const snapshots = revs.map((rev) => loadGitSnapshot(repoRoot, rev))
  if (snapshots.some((snapshot) => !snapshot)) return null
  return { snapshots, rev: revs.length > 1 ? 'a merge parent' : revs[0] }
}

function loadPaydownParentSnapshots(repoRoot) {
  const mergeRevs = inProgressMergeRevs(repoRoot)
  const revs = mergeRevs ?? ['HEAD']
  const snapshots = revs.map((rev) => loadGitSnapshot(repoRoot, rev))
  if (snapshots.some((snapshot) => !snapshot)) return null
  return snapshots
}

function resolveComparisonRevs(repoRoot, current) {
  try {
    runGit(repoRoot, ['rev-parse', '--is-inside-work-tree'], { stdio: 'ignore' })
    // Pull-request CI checks out a merge ref whose second parent is the PR head.
    // Comparing that parent would treat debt added on the PR as inherited.
    const localMergeParents = process.env.GITHUB_EVENT_NAME !== 'pull_request'
    if (localMergeParents) {
      const mergeRevs = inProgressMergeRevs(repoRoot)
      if (mergeRevs) return mergeRevs
    }

    const headSnapshot = loadGitSnapshot(repoRoot, 'HEAD')
    if (!headSnapshot) return null
    if (!snapshotsEqual(current, headSnapshot)) {
      runGit(repoRoot, ['rev-parse', '--verify', '--quiet', 'HEAD^{commit}'], { stdio: 'ignore' })
      return ['HEAD']
    }

    if (localMergeParents) {
      const parents = commitParents(repoRoot, 'HEAD')
      if (parents.length > 1) return parents
    }
    runGit(repoRoot, ['rev-parse', '--verify', '--quiet', 'HEAD^'], { stdio: 'ignore' })
    return ['HEAD^']
  } catch {
    // Missing git history falls back to a baseline-only compare.
    return null
  }
}

function inProgressMergeRevs(repoRoot) {
  try {
    const mergeHeadPath = runGit(repoRoot, ['rev-parse', '--git-path', 'MERGE_HEAD'], { encoding: 'utf8' }).trim()
    if (!fs.existsSync(path.resolve(repoRoot, mergeHeadPath))) return null
    const mergeHeads = fs
      .readFileSync(path.resolve(repoRoot, mergeHeadPath), 'utf8')
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
    if (mergeHeads.length === 0) return null
    return ['HEAD', ...mergeHeads]
  } catch {
    return null
  }
}

function commitParents(repoRoot, rev) {
  const listed = runGit(repoRoot, ['rev-list', '--parents', '-n', '1', rev], { encoding: 'utf8' }).trim()
  return listed.split(/\s+/).slice(1)
}

function loadGitSnapshot(repoRoot, rev) {
  try {
    // `-z` records are `mode SP type SP object TAB path`. `--name-only` would hide the mode.
    const listed = runGit(repoRoot, ['ls-tree', '-r', '-z', rev, '--', 'apps/cowswap-frontend/src'], {
      encoding: 'utf8',
      maxBuffer: 32 * 1024 * 1024,
    })
    const relPaths = regularBlobPaths(listed)
    if (relPaths.length === 0) return sortSnapshot(emptySnapshot())

    const batch = runGit(repoRoot, ['cat-file', '--batch'], {
      input: `${relPaths.map((relPath) => `${rev}:${relPath}`).join('\n')}\n`,
      maxBuffer: 128 * 1024 * 1024,
    })
    const files = parseCatFileBatch(batch, relPaths)
    if (!files) return null
    return sortSnapshot(collectFromSources(files))
  } catch {
    // A failed Git read falls back to a baseline-only compare.
    return null
  }
}

function regularBlobPaths(listed) {
  const relPaths = []

  for (const record of listed.split('\0')) {
    if (!record) continue
    const tabIndex = record.indexOf('\t')
    if (tabIndex < 0) continue
    const mode = record.slice(0, tabIndex).split(' ')[0]
    // 100644 / 100755 are regular files. Skip symlink 120000 so both scans see the same paths.
    if (mode !== '100644' && mode !== '100755') continue
    const relPath = record.slice(tabIndex + 1)
    if (!isScannedSourcePath(relPath)) continue
    relPaths.push(relPath)
  }

  return relPaths
}

function snapshotsEqual(left, right) {
  // Both snapshots are key-sorted, so JSON text is a stable equality check.
  return JSON.stringify(left) === JSON.stringify(right)
}

function parseCatFileBatch(buffer, relPaths) {
  // `git cat-file --batch` writes `<oid> blob <size>\n<contents>\n` for each object, in request order.
  const files = []
  let offset = 0

  for (const relPath of relPaths) {
    const headerEnd = buffer.indexOf(0x0a, offset)
    if (headerEnd < 0) return null
    const header = buffer.toString('utf8', offset, headerEnd)
    if (header.endsWith(' missing')) return null
    const sizeMatch = header.match(/ (\d+)$/)
    if (!sizeMatch) return null
    const size = Number(sizeMatch[1])
    const contentStart = headerEnd + 1
    if (contentStart + size >= buffer.length || buffer[contentStart + size] !== 0x0a) return null
    files.push({ relPath, source: buffer.toString('utf8', contentStart, contentStart + size) })
    offset = contentStart + size + 1
  }

  return files
}

function runGit(repoRoot, args, options) {
  return execFileSync('git', args, { cwd: repoRoot, ...options })
}
