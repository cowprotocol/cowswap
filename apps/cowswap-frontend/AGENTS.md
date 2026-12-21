---
author: agents
status: normative
last_reviewed: 2026-08-28
source_of_truth_scope: cowswap-frontend-specific architecture and module overrides
---

# cowswap-frontend AGENTS.md

Root rules: [`../../AGENTS.md`](../../AGENTS.md) (global safety, workflow, and verification baseline).

## App commands
- Start dev server: `pnpm start` or `pnpm start:cowswap`
- Build: `pnpm build:cowswap`
- Preview: `pnpm preview`
- Lint: `pnpx nx run cowswap-frontend:lint`
- Test: `pnpx nx run cowswap-frontend:test`
- Single test file: `pnpm exec jest --config apps/cowswap-frontend/jest.config.mjs --runTestsByPath apps/cowswap-frontend/src/path/to/file.test.ts --runInBand`
- Test folder: `pnpm exec jest --config apps/cowswap-frontend/jest.config.mjs --runInBand src/path/to/folder` (`--runTestsByPath` only accepts files)
- i18n (app-only): `pnpx nx run cowswap-frontend:i18n`
- Cosmos: `pnpm start:cosmos`

## Localization catalogs

- `src/locales/en-US.po` is the source catalog and MUST be updated through the i18n extraction command, not manually.
- Non-source `src/locales/*.po` catalogs are managed by Crowdin and MUST NOT be edited in feature or fix PRs; manual changes will be overwritten.
- Submit translation additions or corrections through Crowdin or the localization maintainers. See the [localization guide](./src/lib/README-LOCALIZATION.md).

## Architecture principles
- Apply Dependency Inversion Principle: higher-level modules should depend on abstractions, not concrete low-level details.
- Abstractions should not depend on details; concrete details should depend on abstractions.
- If code is shared by two or more apps, move it to `libs/`; if it is used by one app only, keep it in that app.

## Security notes
- Safe API client token handling is documented in [`docs/safe-api-token.md`](./docs/safe-api-token.md). Treat `REACT_APP_SAFE_API_AUTH_TOKEN` as an intentional public client token unless that document changes.
- BFF requests (`BFF_BASE_URL`), including those in shared libs CoW Swap uses, `SHOULD` go through `bffFetch` or `BffApiClient` from `@cowprotocol/common-utils` so they carry the captcha JWT. See [`src/modules/captcha/README.md`](./src/modules/captcha/README.md).

## Module structure and boundaries
- Organize domain code by module under `src/modules/<domain>/`.
- Typical module entities:
  - `containers/` (smart components)
  - `pure/` (presentational components)
  - `hooks/`
  - `state/` (Jotai atoms)
  - `updaters/` (legacy/internal pattern to avoid duplicate execution; see state notes below)
  - `index.ts` (module entry for public exports)
- Treat `src/common` as a shared module namespace; do not put domain-specific logic there.
- Before adding code to `src/common`, verify it is truly cross-domain/shared and not owned by a specific module.
- `src/common` should follow module-like structure too (`containers/`, `pure/`, `hooks/`, `state/`) when applicable.
- Default to directory-per-entity instead of loose files directly inside entity folders; tightly coupled nesting is acceptable.
- Modules may include additional directories (`utils/`, `constants/`, `types/`) when needed.

## File naming and exports
- Prefer explicit suffixes: `*.container.tsx`, `*.pure.tsx`, `*.modal.tsx`, `*.input.tsx`, `*.updater.tsx`, `*.styled.ts`, `*.atoms.ts`, `*.types.ts`, `*.constants.ts`, `*.utils.ts`, `*.service.ts`, `*.test.ts`.
- Non-barrel files should use an explicit approved suffix; hooks remain the naming exception.
- Hooks are the naming exception: use descriptive `useX.ts`/`useX.tsx` filenames.
- Avoid generic filenames like `styled` or `index` unless the file is an actual barrel export.
- Avoid generic type names like `Props`/`Options`; use specific names (for example, `TradeWidgetContainerProps`).
- Use named exports only (no default exports).
- In component files, export only components and their interfaces to preserve React Fast Refresh behavior.
- Simple components can keep very small styling/type definitions in the same file; split only when complexity grows.
- Suffix guidance is pragmatic: small mixed-category files are acceptable when tightly related, but large type/style blocks should be split out.

## File contents and typing
- Use explicit return types where they improve safety/readability. Keep local trivial internals inferred; keep exported APIs aligned with root `AGENTS.md` requirements.
- Prefer `as const`, `satisfies`, and `as const satisfies` where they improve literal safety.
- Prefer `unknown` to `any`.

## Import rules
- Inside a module, import module internals relatively.
- Shared code must be imported from root aliases (for example `common/...`), not via long relative traversals.
- Public module API must be re-exported via the module `index.ts`.
- Imports from another module must go through that module's `index.ts` barrel (for example `modules/trade`), not deep internal paths.
- Keep module hierarchy acyclic: once a generic module is used by another module, it must not depend back on that module.
- Barrel imports have performance and circular-dependency tradeoffs: keep barrels narrow and re-check dependency direction before adding exports.

## Module hierarchy guidance
- Main trade-widget modules include `swap`, `limitOrders`, `twap`, `yield`, and `hooks`; keep their boundaries aligned with the existing trade-widget architecture.
- Treat widget-specific modules (for example `swap`, `limitOrders`, `twap`) as high-level/dead-end modules: they may depend on generic modules, but generic modules must not depend on them.
- Treat shared domains (for example `trade`, `usdAmount`) as generic modules and keep them independent of consumer widgets.
- If a generic module needs a widget-owned implementation detail, extract that detail into a new lower-level shared module and import it from both sides.

## Frontend module hygiene
- `index.tsx` should be entry/export only where possible.
- Put component logic in `*.container.tsx`.
- Put styles in `*.styled.ts`.
- Import styles as `import * as styledEl from './X.styled'`.

## Typography
- `SHOULD` use the `font()` mixin from `@cowprotocol/ui` for size, line-height, and weight in styled-components (`${font('FONT_NORMAL', 'semibold')}`), not `Font.weight` / `Font.family*` and not one-off `font-size` px values.
- `SHOULD` wrap multi-paragraph or list prose in `SimpleStyledText` from `@cowprotocol/ui` (`$spacing="wide"` for body/help copy; default/`tight` for compact tooltips). Do not rely on browser `p` margins (globally reset to `0`).
- `SHOULD` use `var(${UI.FONT_FAMILY_PRIMARY})` (Inter) for family; use `var(${UI.FONT_SIZE_*})` only when the mixin cannot be used. Studio Feixen Sans (`fontFamilyBrand`) is an allowlisted brand exception only — exact component list in [`docs/FONT_CONVENTIONS.md`](../../docs/FONT_CONVENTIONS.md). Feixen Mono is removed; do not reintroduce it.
- `MUST NOT` introduce a size 1px off an existing token (especially ≥16px) or a one-off size used in a single component. Add a real new step only via `FONT_SIZING` + `UI.FONT_SIZE_*` + `ThemeColorVars`.
- Full rule: [`docs/FONT_CONVENTIONS.md`](../../docs/FONT_CONVENTIONS.md). Do not migrate existing `Font.*` / raw sizes unless already editing that style.

## State management notes
- Prefer managing side effects with `jotai-effect` rather than updaters.
- Use `atom.onMount` to subscribe to external sources when needed.
- Both SWR and `jotai/query` (`atomWithQuery`) are acceptable for data fetching; the team is evaluating migration.
