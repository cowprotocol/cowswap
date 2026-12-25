---
author: agents
status: active roadmap
last_reviewed: 2026-12-22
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
- The ratchet compares the current tree to the baseline in `tools/baselines/architecture-and-tests-baseline.json`. On a pull request it also compares to the base branch tip. On a local run it compares to `HEAD^` when the scanned counts match `HEAD`, and to `HEAD` when those counts differ. During a local merge, and after a local merge commit, a count that matches either parent is inherited debt. A count that matches that comparison commit and is above the baseline, or missing from it, is inherited debt: `arch:check` warns and stays green. A count above the comparison commit fails unless the baseline already records that count. The owner can record an intended increase with `pnpm arch:baseline:update`. A count below the baseline fails until `pnpm arch:baseline:update` records the new count. On a push to `develop` or `main`, the check compares to the baseline only. Locally, the comparison commit can be the author's own earlier commit. The Agent Harness checkout fetches the parent commit (`fetch-depth: 2`) so the pull-request compare works in CI. Step-by-step scenarios: [Architecture check walkthrough](#architecture-check-walkthrough).
- Commands: `pnpm arch:check`, `pnpm arch:baseline:update`. `pnpm agents:check` runs the check.
- `render` / `renderHook` imports from `@testing-library/react` in cowswap-frontend unit tests are ESLint warnings.
- Deadline waits stay prose in `docs/STATE_MANAGEMENT.md`: use `setTimeout` via `runCountdown` / `useRemainingSeconds` instead of `setInterval` when the wake-up time is known.

### Architecture check walkthrough

`pnpm arch:check` counts architecture debt in `apps/cowswap-frontend/src` and compares those counts to the baseline. Follow the scenario that matches where you are running the check.

The baseline refreshes on its own only for a local paydown commit. The pre-commit step reads the staged baseline and writes the new baseline when every mismatch is a drop or a cleared file, then stages that file with the commit. That step leaves the baseline unchanged when a count grew, when the only mismatch is inherited debt, when scanned files have unstaged edits, or when the baseline itself has unstaged edits. If a previous attempt already wrote the paydown baseline and staging failed, a retry stages that file. A count that grew fails the commit. The owner can still record an intended increase with `pnpm arch:baseline:update` and commit the updated baseline. Invalid baseline JSON also fails the commit. `git commit --no-verify` skips the step, and GitHub merge does not run it. When the step does not run, paydown still needs `pnpm arch:baseline:update` in the same PR. CI still requires the updated baseline in the PR. Every other scenario below leaves the baseline as committed until someone refreshes it on purpose.

1. A normal pull request.
   1. Open a PR against `develop`.
   2. CI checks the PR as if it were already merged into `develop`. The comparison commit is the tip of `develop`.
   3. If this PR adds debt, the check fails. Remove the new debt, or run `pnpm arch:baseline:update` and commit the updated baseline if the increase is intended.
   4. If the counts match `develop`, the PR is green.
2. A pull request that pays debt down.
   1. Remove some of the counted debt. The count drops.
   2. A local commit refreshes the baseline and stages it when the only mismatches are drops or cleared files.
   3. If that step did not run, `pnpm arch:check` fails while the baseline still records the old, higher count. Run `pnpm arch:baseline:update` and commit the new baseline in the same PR.
   4. The check then passes.
3. A pull request that was green, then `develop` moved.
   1. Another merge added debt on `develop` and left the baseline unchanged.
   2. This PR did not add that debt. The counts match `develop`.
   3. The PR check warns about the inherited debt and stays green, so this PR can still merge. The baseline stays unchanged.
4. That same pull request then merges.
   1. GitHub runs the check again as a push to `develop`.
   2. The push check looks only at the baseline.
   3. The extra debt is still above the baseline, so `develop` goes red. The merge does not refresh the baseline.
   4. Refresh the baseline and commit it. `develop` goes green again.
5. A push that lands more than one commit.
   1. An earlier commit in that push added debt.
   2. The tip of the branch still has that debt.
   3. The push check compares the tip to the baseline and fails. The baseline stays unchanged.
6. A local run.
   1. Run `pnpm arch:check`.
   2. If the scanned counts match the last commit, the check compares with the commit before it.
   3. If the scanned counts differ from the last commit, the check compares with the last commit.
   4. The comparison commit can be your own earlier commit. A warning means the count already matches that commit. The warning does not refresh the baseline. Refresh the baseline only when that commit is the base branch. If this branch added the count, remove the debt or run `pnpm arch:baseline:update` if the increase is intended.
7. A local merge of `develop` after `develop` moved.
   1. `develop` gained debt and the baseline was not refreshed.
   2. Merge `develop` into the feature branch. The feature branch itself added no debt.
   3. The merge result matches `develop`. The check warns and stays green. The pre-commit step does not treat that inherited debt as new local growth.
   4. After the merge commit, the local check compares with both parents. A count that matches either parent is inherited. The pull-request check still compares with the tip of `develop`.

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
