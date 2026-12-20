import { spawnSync } from 'node:child_process'
import { existsSync, readdirSync } from 'node:fs'

const skippedApps = new Set(['cowswap-frontend'])

const apps = readdirSync('apps', { withFileTypes: true })
  .filter((entry) => entry.isDirectory() && !skippedApps.has(entry.name))
  .map((entry) => ({
    name: entry.name,
    tsconfig: `apps/${entry.name}/${entry.name === 'cowswap-e2e-tests' ? 'tsconfig.json' : 'tsconfig.app.json'}`,
  }))
  .filter((project) => existsSync(project.tsconfig))
  .sort((a, b) => a.name.localeCompare(b.name))

const libs = readdirSync('libs', { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .filter((entry) => existsSync(`libs/${entry.name}/tsconfig.lib.json`))
  .map((entry) => ({
    name: entry.name,
    tsconfig: `libs/${entry.name}/tsconfig.lib.json`,
  }))
  .sort((a, b) => a.name.localeCompare(b.name))

console.log(`🚨 Skipping apps: ${Array.from(skippedApps).sort().join(', ')}`)

for (const project of [...apps, ...libs]) {
  console.log(`\n> typecheck ${project.name}`)

  const result = spawnSync('pnpm', ['exec', 'tsc', '-p', project.tsconfig, '--noEmit', '--pretty', 'false'], {
    stdio: 'inherit',
  })

  if (result.status !== 0) {
    process.exit(result.status ?? 1)
  }
}
