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
 * Detectors and examples: `architecture-and-tests-guardrail-lib.mjs`.
 * Policy: `docs/STATE_MANAGEMENT.md`, `docs/HARNESS_HARDENING.md`.
 */

import fs from 'node:fs'
import path from 'node:path'

import {
  analyzeFile,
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
const errors = diffBaseline(current, baseline)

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
    if (!entry.isFile()) continue
    if (!/\.tsx?$/.test(entry.name) || entry.name.endsWith('.d.ts')) continue
    files.push(absolutePath)
  }

  return files
}
