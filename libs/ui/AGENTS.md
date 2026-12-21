---
author: agents
status: normative
last_reviewed: 2026-12-18
source_of_truth_scope: shared UI library typography tokens, font mixin, and SimpleStyledText prose spacing
---

# ui AGENTS.md

Root rules: [`../../AGENTS.md`](../../AGENTS.md) (global safety, workflow, and verification baseline).
This file: additive typography rules for `@cowprotocol/ui`.

## Typography
- `SHOULD` apply size, line-height, and weight with `font()` from `src/utils/font.ts` in styled-components, not `Font` constants in component CSS.
- `SHOULD` wrap multi-paragraph or list prose in `SimpleStyledText` (`src/pure/SimpleStyledText/`) rather than relying on browser `p` margins (globally reset to `0`). Use `$spacing="wide"` for body/help copy; default/`tight` for compact tooltips and notifications. Links inside it are underlined, and the underline is removed on hover.
- `fontFamilyBrand` is a cowswap-frontend-only allowlisted exception (see [`docs/FONT_CONVENTIONS.md`](../../docs/FONT_CONVENTIONS.md)). `MUST NOT` apply it to shared `libs/ui` components. Feixen Mono is removed from CoW Swap; `MUST NOT` reintroduce it.
- New sizes `MUST` be shared tokens: `FONT_SIZING` (size + line-height) in `src/consts.ts`, `UI.FONT_SIZE_*` in `src/enum.ts`, and the CSS variable in `ThemeColorVars`. `MUST NOT` add a step 1px from an existing one (especially ≥16px) or a one-off used in a single component.
- Details: [`docs/FONT_CONVENTIONS.md`](../../docs/FONT_CONVENTIONS.md). Do not migrate existing call sites unless the task already touches that style.
