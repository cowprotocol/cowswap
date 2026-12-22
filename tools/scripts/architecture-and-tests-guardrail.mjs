#!/usr/bin/env node

/**
 * CLI for `pnpm arch:check` and `pnpm arch:baseline:update`.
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
 * grown debt fails CI. A drop or cleared file also fails until this script is
 * re-run with `--update` in the same PR, so the baseline tracks real progress.
 *
 * Pull request and local runs also compare the tree to a comparison commit.
 * On a pull request that commit is the base branch tip. Locally it is `HEAD^`
 * when the scanned files match `HEAD`, and `HEAD` when those files have
 * uncommitted changes. A count that matches the comparison commit and is above
 * the baseline is inherited debt: the check warns and stays green. A count
 * above the comparison commit fails. Locally the comparison commit can be the
 * author's own earlier commit.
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
  sortSnapshot,
} from './architecture-and-tests-guardrail-lib.mjs'

const repoRoot = process.cwd()
const baselinePath = path.join(repoRoot, 'tools/baselines/architecture-and-tests-baseline.json')
const sourceRoot = path.join(repoRoot, 'apps/cowswap-frontend/src')
const update = process.argv.includes('--update')

if (!fs.existsSync(sourceRoot)) {
  console.error(
    `arch:check failed: missing ${path.relative(repoRoot, sourceRoot)}. Expected the cowswap-frontend source tree.`,
  )
  process.exit(1)
}

const current = sortSnapshot(collectFrontendSnapshot(sourceRoot, repoRoot))

if (update) {
  fs.mkdirSync(path.dirname(baselinePath), { recursive: true })
  fs.writeFileSync(baselinePath, `${JSON.stringify(current, null, 2)}\n`)
  console.log(`arch:baseline:update wrote ${path.relative(repoRoot, baselinePath)}`)
  process.exit(0)
}

if (!fs.existsSync(baselinePath)) {
  console.error(
    `arch:check failed: missing ${path.relative(repoRoot, baselinePath)}. Run pnpm arch:baseline:update after reviewing the snapshot.`,
  )
  process.exit(1)
}

const baseline = JSON.parse(fs.readFileSync(baselinePath, 'utf8'))
const parent = loadParentSnapshot(repoRoot)
const { errors, warnings } = diffBaseline(current, baseline, parent)

if (warnings.length > 0) {
  console.log('arch:check warnings:')
  for (const warning of warnings) {
    console.log(`- ${warning}`)
  }
}

if (errors.length > 0) {
  console.error('arch:check failed:')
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
console.log(
  `arch:check passed (legacy/state files ${legacyCount}, hook orchestration ${hookCount}, high-mock render tests ${testCount}, atom-alias hooks ${aliasCount}, updater components ${updaterDecls} in ${updaterCount} files, index/styled ${indexStyledFiles} files across ${indexStyledModules} modules, deprecated tooltip/modal files ${deprecatedCount})`,
)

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

function loadParentSnapshot(repoRoot) {
  const rev = resolveParentRev(repoRoot)
  if (!rev) return null

  try {
    const listed = runGit(repoRoot, ['ls-tree', '-r', '-z', '--name-only', rev, '--', 'apps/cowswap-frontend/src'], {
      encoding: 'utf8',
      maxBuffer: 32 * 1024 * 1024,
    })
    const relPaths = listed.split('\0').filter((relPath) => relPath && isScannedSourcePath(relPath))
    if (relPaths.length === 0) return sortSnapshot(emptySnapshot())

    const batch = runGit(repoRoot, ['cat-file', '--batch'], {
      input: `${relPaths.map((relPath) => `${rev}:${relPath}`).join('\n')}\n`,
      maxBuffer: 128 * 1024 * 1024,
    })
    const files = parseCatFileBatch(batch, relPaths)
    if (!files) return null
    return sortSnapshot(collectFromSources(files))
  } catch {
    return null
  }
}

function resolveParentRev(repoRoot) {
  try {
    runGit(repoRoot, ['rev-parse', '--is-inside-work-tree'], { stdio: 'ignore' })
    const status = runGit(repoRoot, ['status', '--porcelain'], { encoding: 'utf8' })
    const rev = status.length > 0 ? 'HEAD' : 'HEAD^'
    runGit(repoRoot, ['rev-parse', '--verify', '--quiet', `${rev}^{commit}`], { stdio: 'ignore' })
    return rev
  } catch {
    return null
  }
}

function parseCatFileBatch(buffer, relPaths) {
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
