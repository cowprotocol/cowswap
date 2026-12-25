---
author: agents
status: normative
last_reviewed: 2026-10-30
source_of_truth_scope: lightweight quality/freshness signal for autonomous contributors
---

# Quality Ledger

## Grade Scale

- `A`: boundaries and tests are healthy; no meaningful structural debt.
- `B`: mostly healthy with isolated debt.
- `C`: repeated drift or missing coverage; remediation needed.
- `D`: unstable architecture/testing posture; prioritize cleanup work.

## Domain Grades

| Domain/Layer | Grade | Notes |
| --- | --- | --- |
| cowswap-frontend `swap` | B | Healthy core flow; continue reducing deep cross-module imports. |
| cowswap-frontend `limitOrders` | B | Stable behavior; data fetching pattern under evaluation. |
| cowswap-frontend `common` | C | Guard against domain logic leakage from modules. |
| cowswap-frontend `trade` | B | Orchestrator role is useful but import direction should be reviewed regularly. |
| cow-fi app | B | Lint/type strictness still partially downgraded in eslint config. |
| explorer app | B | Stable baseline; keep additive AGENTS/docs aligned with root harness. |

## Known Cross-Cutting Gaps

- Some architectural boundaries are still documented more strongly than they are lint-enforced.
- New cowswap-frontend business logic is ratcheted toward Jotai atoms and pure functions (`pnpm arch:check`). Baselined debt (growth fails unless the owner records the new count with `pnpm arch:baseline:update`; a drop needs that update):
  - legacy Redux value imports
  - atom-alias hooks
  - mock-heavy render tests
  - updater components
  - per-module `index.*` / `styled.*` files
  - deprecated tooltip/modal imports
- Hook orchestration currently has no baseline entries under the call-inside-memo/effect detector. `setInterval` deadline waits are discouraged in `docs/STATE_MANAGEMENT.md` and are not yet ratcheted.
- Data fetching pattern (SWR vs `atomWithQuery`) migration is under evaluation.
- Domain grading should be refreshed continuously with targeted evidence.
- Hardening roadmap and milestones live in `docs/HARNESS_HARDENING.md`.

## Update Rules

- Update this file whenever a cleanup/refactor materially improves or regresses domain health.
- Add one sentence of evidence in the notes column when changing a grade.
- If no quality review happened in 30 days, open a maintenance issue and refresh grades.
