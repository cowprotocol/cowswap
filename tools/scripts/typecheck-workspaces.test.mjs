import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { delimiter, dirname, join } from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

const runner = fileURLToPath(new URL('./typecheck-workspaces.mjs', import.meta.url))

// The runner spawns pnpm directly, so use an executable fixture on Unix.
test('typechecks the E2E app and all previously skipped libraries', { skip: process.platform === 'win32' }, (t) => {
  const root = mkdtempSync(join(tmpdir(), 'workspace-typecheck-'))
  t.after(() => rmSync(root, { recursive: true, force: true }))

  const configs = [
    'apps/cowswap-e2e-tests/tsconfig.json',
    'apps/explorer/tsconfig.app.json',
    'libs/balances-and-allowances/tsconfig.lib.json',
    'libs/core/tsconfig.lib.json',
    'libs/snackbars/tsconfig.lib.json',
    'libs/tokens/tsconfig.lib.json',
    'libs/ui/tsconfig.lib.json',
    'libs/wallet/tsconfig.lib.json',
  ]

  for (const config of [...configs, 'apps/cowswap-frontend/tsconfig.app.json', 'apps/other/tsconfig.json']) {
    const path = join(root, config)
    mkdirSync(dirname(path), { recursive: true })
    writeFileSync(path, '{}')
  }

  const bin = join(root, 'bin')
  mkdirSync(bin)
  writeFileSync(join(bin, 'pnpm'), '#!/bin/sh\nprintf "checked %s\\n" "$4"\n', { mode: 0o755 })

  const result = spawnSync(process.execPath, [runner], {
    cwd: root,
    env: { ...process.env, PATH: `${bin}${delimiter}${process.env.PATH}` },
    encoding: 'utf8',
  })

  assert.equal(result.status, 0, result.stderr)
  assert.deepEqual(
    result.stdout.split('\n').filter((line) => line.startsWith('checked ')),
    configs.map((config) => `checked ${config}`),
  )
})
