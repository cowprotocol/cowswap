---
author: agents
status: normative
last_reviewed: 2026-10-30
source_of_truth_scope: Jotai usage, query patterns, persistence, and migration conventions
---

# State Management

## Defaults

- Use Jotai for entity/shared state in frontend apps.
- Use focused atoms/selectors to avoid broad rerender cascades.
- Keep ownership local to the module that mutates the state.

## Business logic placement

Derived state and state transitions belong outside React.

- `utils/` and `services/`: pure functions. No React, no Redux, no Jotai.
- `state/`: Jotai primitive atoms, derived atoms (`atom((get) => ...)`), write atoms (`atom(null, (get, set, payload) => ...)`), and `observe` effects from `jotai-effect`.
- `hooks/`: browser or React lifecycle integration (DOM, focus, observers), or logic that is not a single atom read. A hook must not chain domain hooks through `useMemo`, `useCallback`, `useEffect`, or `useLayoutEffect` to compute domain state.
- A hook whose body only returns `useAtomValue(atom)`, `useSetAtom(atom)`, or `useAtom(atom)` is an alias, including a temporary that is returned immediately. Call the Jotai hook at the component. A property access, an index, or an atom-family argument is extra logic and can stay a hook.

Canonical derived atom: `apps/cowswap-frontend/src/modules/volumeFee/state/volumeFeeAtom.ts` (`volumeFeeAtom`). Callers use `useAtomValue(volumeFeeAtom)`.

New files under `state/` and `utils/` must not import `react`, `react-redux`, or value bindings from `legacy/state` (including relative paths into that tree). ESLint enforces that. `import type` from `legacy/state` is allowed. Existing value-import violators are allowlisted in `eslint.config.js`. `pnpm arch:check` ratchets `legacy/state` value imports anywhere in `apps/cowswap-frontend`, and ratchets alias hooks: a new file, or a higher alias count in an existing file, fails unless the owner records the new count with `pnpm arch:baseline:update`. A lower count or a cleared file also fails until that update runs in the same PR.

Thin-hook pressure is the orchestration ratchet in `pnpm arch:check`: a `hooks/` file that calls 3 or more domain hooks inside a `useMemo`, `useCallback`, `useEffect`, or `useLayoutEffect` callback cannot be introduced or grown. A listener-only effect that does not call domain hooks is not orchestration.

## Side effects

- `SHOULD` run a side effect that reads or writes atoms with `observe` from `jotai-effect`, inside `state/`. `observe` subscribes to the atoms it reads and writes on change, with no component mounted.
- `SHOULD NOT` add an updater for that job. An updater waits until React renders, then runs an effect and writes state. That ties the update to the tree. Existing `updaters/` files stay until a focused migration. `pnpm arch:check` blocks a new PascalCase `*Updater` or `*Updaters` component (including an inner one in the same file).
- Prefer `atom.onMount` plus `observe` while the atom has listeners. A store-lifetime subscription is `observe(effect, store)`. `atomEffect` is the mounted-atom form: it runs only while that atom has a subscriber, and cleanup runs when the last subscriber leaves. An Effect is an escape hatch for synchronizing with an external system ([You Might Not Need an Effect](https://react.dev/learn/you-might-not-need-an-effect)); updating state because other state changed does not need one. Setting an atom from `useEffect` should be avoided when the inputs can be atoms, because the Effect runs late; it stays valid only to bridge props or state from a library that cannot be an atom ([Jotai discussion 1650](https://github.com/pmndrs/jotai/discussions/1650)). See also [Jotai Effect](https://jotai.org/docs/extensions/effect).
- `atom.onMount` is the subscription that should live only while the atom has listeners.
- Example: `apps/cowswap-frontend/src/entities/twap/state/twapOrdersTokensAtom.ts` (`observe(observeTwapOrdersTokensCache, jotaiStore)`).

## Deadlines

- `SHOULD` wait for a deadline by scheduling `setTimeout` for that moment.
- `SHOULD NOT` use `setInterval` to poll until a known time: the period drifts from the deadline and keeps waking after the value is unchanged.
- `libs/common-hooks/src/runCountdown.ts` sleeps until the next whole second and stops at zero. `useRemainingSeconds` re-renders only when that second changes. `useCountdown` writes the text into the DOM and does not re-render; use it when the value is only displayed as text.
- An interval remains appropriate when the source has no known wake-up time (a poll of a remote API). A deadline is not that case.

## Unit tests

- Test pure functions and atoms in `*.test.ts`. Atoms use `createStore()` from `jotai`.
- `*.test.tsx`, `render()`, and `renderHook()` are for a complex stateful container or a browser-only hook. The PR notes must say why.
- A unit test that uses `render` / `renderHook` should not stack `jest.mock()` calls. `pnpm arch:check` fails when a new test, or a test whose mock count grew, has more than 3 `jest.mock()` calls together with `render` / `renderHook` (from `@testing-library/react` or `test-utils`), unless the owner records the new count with `pnpm arch:baseline:update`. A drop also requires that update.
- Importing `render` or `renderHook` from `@testing-library/react` in a cowswap-frontend unit test is an ESLint warning.
- Component markup and visual behavior belong in Cosmos and Playwright, not in unit tests.

## Remote Data Fetching

- Both SWR and Jotai `atomWithQuery` (from `jotai/query`) are acceptable for data fetching.
- The team is evaluating a phased migration from SWR to `atomWithQuery`; no forced migration yet.
- When using SWR:
  - SWR keys must include every response-defining parameter.
  - Memoize key parameter objects.
  - Use no-refresh options when revalidation causes UX flicker.

## Persistence

- Do not use manual `localStorage` synchronization with `useState` + `useEffect`.
- Use `atomWithStorage` for persisted entities.
- Persistence keys must follow `camelCaseBase:v{number}`.

Reference implementations:

- `apps/cowswap-frontend/src/entities/bridgeOrders/state/bridgeOrdersAtom.ts`
- `libs/tokens/src/state/tokens/favoriteTokensAtom.ts`
- `apps/cowswap-frontend/src/modules/tokensList/state/recentTokensAtom.ts`

## Migrations

- Place migrations under `state/migrations/*` in the owning module.
- Parse persisted data defensively; malformed state must not crash startup.
- Add cleanup TODO dates for migration removal.

## Performance Guardrails

- Memoize object-returning hooks where reference identity matters.
- Avoid overlapping async writes for polling/loop flows.
- Split large provider payloads into focused slices/selectors.
