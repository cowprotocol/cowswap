---
author: agents
status: normative
last_reviewed: 2026-12-22
source_of_truth_scope: root coordination contract for AI and human contributors
review_cadence: weekly during active frontend work, otherwise bi-weekly
---

# CoW Protocol Agent Harness (Root AGENTS.md)

This file is the root coordination contract for AI and human contributors in this monorepo.
Keep this file compact and route detailed guidance to docs.

## Scope

- Applies to the whole repository unless a closer `AGENTS.md` defines additive overrides.
- A closer `AGENTS.md` may tighten rules for its subtree, but must not relax root safety rules.
- Repository layout: `apps/`, `libs/`, `tools/`, `testing/`.

## Rule Precedence

1. Nearest additive `AGENTS.md` to the changed file.
2. Root [`AGENTS.md`](./AGENTS.md).
3. Referenced docs and standards (for example [`CONTRIBUTING.md`](./CONTRIBUTING.md)).

Normative language:
- `MUST`/`MUST NOT`: mandatory and blocking.
- `SHOULD`/`SHOULD NOT`: expected by default; deviations must be justified in PR notes.
- `MAY`: optional.

## Non-Negotiables

- `MUST NOT` use `any` or non-null assertions (`!`) in production code.
- `MUST NOT` run `pnpm lint --fix`.
- `MUST` keep diffs scoped to the task and avoid unrelated edits.
- `MUST` preserve module boundaries and import direction constraints already enforced by lint.
- `MUST` prefer existing shared utilities/hooks over creating near-duplicates.
- `SHOULD` put business logic, state derivations, and state transitions in pure functions (`utils/`, `services/`) or Jotai atoms (`state/`). `SHOULD NOT` put that logic in React components or custom hooks. `SHOULD NOT` add a hook whose body only forwards `useAtomValue`, `useSetAtom`, or `useAtom`; call those at the component. Hooks are for browser lifecycle or logic that is not an atom read. See [`docs/STATE_MANAGEMENT.md`](./docs/STATE_MANAGEMENT.md).
- `SHOULD` subscribe to atom changes with `observe` from `jotai-effect` (with `atom.onMount` while the atom has listeners) or use `atomEffect`. `SHOULD NOT` add a React updater for that write: an updater runs only after a render, and `pnpm arch:check` fails a new `*Updater` / `*Updaters` component. An Effect stays valid only to bridge a library that cannot be an atom ([discussion 1650](https://github.com/pmndrs/jotai/discussions/1650); [You Might Not Need an Effect](https://react.dev/learn/you-might-not-need-an-effect); [Jotai Effect](https://jotai.org/docs/extensions/effect)).
- `SHOULD` wait for a deadline with `setTimeout` until that moment (`runCountdown`, `useRemainingSeconds` in `@cowprotocol/common-hooks`). `SHOULD NOT` poll a known deadline with `setInterval`.
- `SHOULD` unit-test pure functions and Jotai atoms in `.test.ts` (`createStore()`). `SHOULD NOT` add `.test.tsx`, `render()`, or `renderHook()` unless the subject is a complex stateful container or a browser-only hook, with the reason in the PR notes.
- `MUST` pin dependency versions in `package.json` files (exact semver) for `dependencies`, `devDependencies`, `optionalDependencies`, `resolutions`, and `pnpm.overrides`; `workspace:*` and explicit package artifact sources (`https://...tgz`, `file:`, `link:`, `portal:`, `patch:`) are allowed. `peerDependencies` MAY use semver ranges because they express integrator compatibility.
- `MUST` run targeted verification (lint/tests/typecheck) for the touched area.
- `MUST NOT` test log messages or logger calls; they do not need test coverage.
- `MUST` type promise rejection values explicitly as `(err: unknown)` and normalize them once with `const error = normalizeError(err)` before use.
- Both SWR and Jotai `atomWithQuery` are acceptable for data fetching. The team is evaluating migration; no forced migration yet.
- Avoid introducing new `common/** -> modules/**` imports; treat existing cases as legacy debt and track cleanup in `docs/QUALITY.md`.

## Address Handling

- `MUST NOT` normalize addresses with `address.toLowerCase()`; use `getAddressKey` from `@cowprotocol/cow-sdk`.
- `MUST NOT` compare addresses with `===`, `toLowerCase()`, or manual string comparison; use `areAddressesEqual` from `@cowprotocol/cow-sdk`.

## Comments

- `MUST` limit comments to two cases: a **workaround** (a specific bug, an upstream quirk, an invariant the code cannot state) or **difficult math** (a formula, unit conversion, or derivation whose correctness cannot be checked by reading the expression).
- `MUST NOT` write a comment that repeats the identifier below it: `// Convert to BPS` above `const slippageBps = percentageToBps(...)` adds nothing the name does not already say.
- `MUST NOT` restate a guard or a type, narrate the change being made, or reference a task, ticket, or PR.
- `MUST` update or delete the comment beside code you change, in the same edit. A comment that outlived the code it described misleads the next reader, which is worse than no comment.
- `SHOULD` keep comments compact.
- Doc comments on exported API are the exception, and only for what a type cannot express: range, default, unit.

## Command Baseline

- Install: `pnpm install`
- i18n: `pnpm i18n`
- Start: `pnpm start`, `pnpm start:cowswap`, `pnpm start:explorer`, `pnpm start:widget`, `pnpm start:cowfi`, `pnpm start:rwa`
- Lint/test/typecheck: `pnpm lint`, `pnpm test`, `pnpm typecheck`
- Project target: `pnpx nx run <project>:<target>`
- Harness checks: `pnpm agents:check`

## Where To Look

- Architecture and dependency map: [`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md)
- Naming, file structure, imports, component shape: [`docs/MODULE_CONVENTIONS.md`](./docs/MODULE_CONVENTIONS.md)
- Typography tokens, `font()` mixin, `SimpleStyledText` prose spacing, Feixen allowlist: [`docs/FONT_CONVENTIONS.md`](./docs/FONT_CONVENTIONS.md)
- Shared UI typography (`font()` mixin, `FONT_SIZING`): [`libs/ui/AGENTS.md`](./libs/ui/AGENTS.md)
- Jotai/query, persistence, migrations: [`docs/STATE_MANAGEMENT.md`](./docs/STATE_MANAGEMENT.md)
- Quality grades and known gaps: [`docs/QUALITY.md`](./docs/QUALITY.md)
- Hardening roadmap (next enforcement steps): [`docs/HARNESS_HARDENING.md`](./docs/HARNESS_HARDENING.md)
- Frontend-specific additive rules: [`apps/cowswap-frontend/AGENTS.md`](./apps/cowswap-frontend/AGENTS.md)
- Other app-local commands/overrides: `apps/*/AGENTS.md`
- E2E tests (Playwright): `apps/cowswap-e2e-tests/AGENTS.md`

## Branch-Scoped AGENTS Task Protocol

Use this protocol only when explicitly asked to "apply/fix AGENTS.md rules in this branch."

1. Compute touched files:
   ```bash
   git diff --name-only $(git merge-base HEAD develop)..HEAD
   ```
2. Load context:
   - root [`AGENTS.md`](./AGENTS.md)
   - nearest additive `AGENTS.md` for each touched file
3. Audit touched files for violations; keep scope to touched files by default.
4. Allow extra files only when required for correctness; list each with one-line justification.
5. Verify with file-level lint + targeted tests.

Required response format for this task:
1. Findings first (severity order) with `file:line`
2. Exact fixes made
3. Additional files changed with justification
4. Commands run and pass/fail
5. Residual risks/gaps

## Enforcement

Mechanical checks are preferred over prose.

- ESLint + Nx rules are the first enforcement layer:
  - module boundaries (`@nx/enforce-module-boundaries`)
  - restricted imports (`@typescript-eslint/no-restricted-imports`)
  - import order and restricted internal module paths
- Run `pnpm agents:check` to verify AGENTS/doc harness integrity.
- `pnpm arch:check` ratchets legacy Redux imports, multi-hook orchestration, atom-alias hooks, mock-heavy `render`/`renderHook` tests, updater components, per-module `index.*`/`styled.*` files, and deprecated tooltip/modal imports (`tools/baselines/architecture-and-tests-baseline.json`). Walkthrough: [`docs/HARNESS_HARDENING.md`](./docs/HARNESS_HARDENING.md#architecture-check-walkthrough).
- CI enforcement: `.github/workflows/ci.yml` job `agent-harness` runs `pnpm agents:check` on push and PR.
- If adding new architectural rules, add machine checks (lint rule, script, or test) in the same PR.

## Drift Detection

- If you spot architecture or convention drift, open a focused cleanup PR instead of piggybacking unrelated fixes.
- Update [`docs/QUALITY.md`](./docs/QUALITY.md) when domain health improves/regresses.
- Keep plan files current:
  - active execution plans in `.plans/active/`
  - completed plans in `.plans/completed/`
  - debt items in `.plans/debt/`

## Agent Artifacts

- Plans are first-class artifacts for medium/large work.
- Use templates in `.plans/` and keep decision logs in version control.
- Close or move stale active plans during related feature work.
