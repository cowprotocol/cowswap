---
author: agents
status: active roadmap
last_reviewed: 2026-10-30
source_of_truth_scope: next steps to move from partial checks to fully enforced contributor harnesses
---

# Harness Hardening Roadmap

Purpose: track the next steps to move from "documented guidance + partial checks" to "fully enforced, measurable, and continuously maintained" contributor harnesses.

## Current State

Implemented:

- Root AGENTS is compact and acts as a TOC.
- `pnpm agents:check` validates AGENTS/doc harness integrity.
- CI job `agent-harness` enforces these checks on PRs/pushes.
- Atom-first logic ratchet for cowswap-frontend (see Track 1).

### Atom-first logic (enforced)

Business logic stays in pure functions and Jotai atoms. The rules live in root `AGENTS.md`, `docs/STATE_MANAGEMENT.md`, and `apps/cowswap-frontend/AGENTS.md`.

- `eslint.config.js` uses core `no-restricted-imports` for `react` / `react-redux` so the existing `@typescript-eslint/no-restricted-imports` list stays intact. Value imports of `legacy/state` (absolute or relative) under `state/` and `utils/` are banned with `no-restricted-syntax`; `import type` is allowed. Existing violators are an allowlist in that config.
- `tools/scripts/architecture-and-tests-guardrail.mjs` ratchets these counts against `tools/baselines/architecture-and-tests-baseline.json`:
  - `legacy/state` value-import bindings anywhere under `apps/cowswap-frontend/src` (type-only imports are skipped; relative paths that resolve into `legacy/state` count)
  - domain-hook orchestration: `hooks/` files under `modules/`, `entities/`, or `common/` that call 3 or more domain hooks inside a `useMemo` / `useCallback` / `useEffect` / `useLayoutEffect` callback (React, Jotai, SWR, and Lingui hooks do not count; a listener-only effect that does not call domain hooks does not count)
  - atom-alias hooks: a `useX` function or `const useX` arrow whose body only forwards `useAtomValue` / `useSetAtom` / `useAtom` of a bare atom identifier (a property access, an index, or an atom-family call stays allowed)
  - unit tests with more than 3 `jest.mock()` calls plus `render` / `renderHook` from `@testing-library/react` or `test-utils`
  - updater components: PascalCase `*Updater` / `*Updaters` declarations (including composition shells and inner components). New work uses `atom.onMount` + `observe` from `jotai-effect` (preferred) or `atomEffect`
  - per-module counts of files named `index.*` or `styled.*` (not `Foo.styled.ts`)
  - deprecated tooltip/modal imports: named `InfoTooltip` / `Tooltip` / `CowModal`, or any value import from `common/pure/Modal`
- The ratchet fails on growth above the parent commit and on a drop or cleared file. Paying down debt requires `pnpm arch:baseline:update` in the same PR. A count that already matches the parent and is higher than the baseline, or missing from it, is inherited debt: `arch:check` warns and does not fail. Anything above the parent still fails unless the baseline records that count. A count below the baseline still fails until the baseline is updated. The Agent Harness checkout fetches the parent commit (`fetch-depth: 2`) so this compare works in CI.
- Commands: `pnpm arch:check`, `pnpm arch:baseline:update`. `pnpm agents:check` runs the check.
- `render` / `renderHook` imports from `@testing-library/react` in cowswap-frontend unit tests are ESLint warnings.
- Deadline waits stay prose in `docs/STATE_MANAGEMENT.md`: use `setTimeout` via `runCountdown` / `useRemainingSeconds` instead of `setInterval` when the wake-up time is known.

Still pending:

- More architecture constraints are prose or warning-only, not blocking.
- No scenario-based eval harness with pass-rate trend tracking.
- No scheduled drift-maintenance automation that opens maintenance PRs.

## Track 1: Architecture As Code

Goal: convert boundary guidance into blocking checks with safe rollout.

### Pending Work

- Add a baseline-backed guardrail for `common/** -> modules/**` imports.
- Promote selected warning-level boundary rules to error-level where safe.
- Encode critical module dependency direction rules as machine checks.

### Implementation Shape

1. Add `tools/scripts/common-modules-guardrail.mjs` with baseline support.
2. Add `tools/baselines/common-to-modules-baseline.txt`.
3. Add scripts:
   - `common-modules:check`
   - `common-modules:baseline:update`
4. Wire `common-modules:check` into `agents:check`.
5. Incrementally tighten lint rules in `eslint.config.js`:
   - start with narrow, high-confidence denies
   - keep remediation text actionable

### Exit Criteria

- New `common -> modules` violations fail CI.
- Selected boundary rules promoted from warning to error with no broad breakage.
- Legacy violations visible via baseline files and trendable counts.

## Track 2: Eval Harness

Goal: measure agent/code-change quality with repeatable tasks and score trends.

### Pending Work

- Create executable scenario suite for representative repo tasks.
- Add pass/fail assertions and metrics output.
- Run smoke evals on PR and full evals on schedule.

### Implementation Shape

1. Add `tools/harness/scenarios/` with 10-20 scoped tasks:
   - boundary fix
   - data fetching pattern slice
   - typed bugfix
   - small refactor with tests
2. Add `tools/harness/run.mjs`:
   - executes scenarios
   - emits JSON report with pass rate and regressions
3. Add CI integration:
   - PR: smoke subset
   - nightly: full suite
4. Store historical reports as workflow artifacts or committed snapshots.

### Exit Criteria

- Harness pass-rate and regressions are visible over time.
- Failing scenarios are actionable and link to exact checks.
- Scenario set is maintained as architecture/rules evolve.

## Track 3: Drift Automation

Goal: pay down harness/codebase drift continuously with small automated maintenance loops.

### Pending Work

- Add scheduled workflow that runs harness and drift scans.
- Auto-open maintenance PRs for safe updates.
- Keep quality grades and plan status fresh.

### Implementation Shape

1. Add scheduled workflow (weekly):
   - run `pnpm agents:check`
   - run architecture drift scripts
   - scan stale `.plans/active` entries
2. Generate/update:
   - `docs/QUALITY.md` freshness section
   - baseline drift summaries
3. Auto-open a maintenance PR with constrained file scope.
4. Require normal CI + owner review for merge.

### Exit Criteria

- Weekly maintenance PR is generated reliably.
- Quality ledger and baselines stay current with minimal manual effort.
- Drift backlog no longer accumulates silently.

## Sequencing

Recommended order:

1. Track 1 (highest risk-reduction and immediate enforcement value)
2. Track 2 (adds measurable quality signal)
3. Track 3 (sustains long-term health with lower manual overhead)

## Reporting

- Update this roadmap when milestone status changes.
- Mirror key progress in `docs/QUALITY.md`.
- For active execution, create/maintain a concrete plan under `.plans/active/`.
