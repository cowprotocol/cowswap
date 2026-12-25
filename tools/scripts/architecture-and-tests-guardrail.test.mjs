import assert from 'node:assert/strict'
import { describe, it } from 'node:test'

import {
  analyzeFile,
  collectFromSources,
  countBindings,
  diffBaseline,
  domainHookLocals,
  emptySnapshot,
  moduleKeyForIndexOrStyledFile,
  paydownUpdateDecision,
} from './architecture-and-tests-guardrail-lib.mjs'

const HOOK_FILE = 'apps/cowswap-frontend/src/modules/trade/hooks/useExample.ts'
const STATE_FILE = 'apps/cowswap-frontend/src/modules/trade/state/exampleAtom.ts'
const TEST_FILE = 'apps/cowswap-frontend/src/modules/trade/hooks/useExample.test.ts'
const SPEC_FILE = 'apps/cowswap-frontend/src/modules/trade/hooks/useExample.spec.ts'

function baselineErrors(current, baseline, parent) {
  return diffBaseline(current, baseline, parent).errors
}

describe('countBindings', () => {
  it('counts named, default, and namespace bindings', () => {
    assert.equal(countBindings('{ Order, OrderStatus }'), 2)
    assert.equal(countBindings('Order, { OrderStatus }'), 2)
    assert.equal(countBindings('* as Orders'), 1)
    assert.equal(countBindings('{ type Order }'), 1)
  })
})

describe('domainHookLocals', () => {
  it('keeps useX locals and follows rename aliases', () => {
    assert.deepEqual(domainHookLocals('{ helper, useFoo, useBar as useBaz }'), ['useFoo', 'useBaz'])
    assert.deepEqual(domainHookLocals('useDefault, { useNamed }'), ['useNamed', 'useDefault'])
  })
})

describe('analyzeFile legacy/state imports', () => {
  it('counts value imports, export-from, bare, and dynamic bindings, and skips type-only', () => {
    const source = `
      import { Order, OrderStatus } from 'legacy/state/orders/actions'
      import type { OrdersState } from 'legacy/state/orders/reducer'
      import { type OrderKind, Field } from 'legacy/state/types'
      export { addPendingOrder } from 'legacy/state/orders/actions'
      export type { OrdersState } from 'legacy/state/orders/reducer'
      import 'legacy/state'
      const loader = () => import('legacy/state/orders/utils')
      import { unrelated } from 'legacy/stateMachine'
    `
    const result = analyzeFile(STATE_FILE, source)
    assert.equal(result.legacyStateImportBindings, 6)
  })

  it('counts relative paths that resolve into legacy/state', () => {
    const themeFile = 'apps/cowswap-frontend/src/theme/ThemeConfigUpdater.ts'
    const relative = `import { useIsDarkMode } from '../legacy/state/user/hooks'`
    assert.equal(analyzeFile(themeFile, relative).legacyStateImportBindings, 1)

    const mocksFile = 'apps/cowswap-frontend/src/modules/ethFlow/services/ethFlow/transactionsMocks.ts'
    const mocks = `
      import { cowSwapStore } from '../../../../legacy/state'
      import { addTransaction } from '../../../../legacy/state/enhancedTransactions/actions'
      const load = () => import('../../../../legacy/state/enhancedTransactions/reducer')
    `
    assert.equal(analyzeFile(mocksFile, mocks).legacyStateImportBindings, 3)
  })

  it('counts a bare side-effect import of legacy/state', () => {
    assert.equal(analyzeFile(STATE_FILE, `import 'legacy/state'`).legacyStateImportBindings, 1)
    assert.equal(analyzeFile(STATE_FILE, `import 'legacy/state/orders/actions'`).legacyStateImportBindings, 1)
  })

  it('does not let a bare import swallow the next import type', () => {
    const source = `
      import 'side-effect'
      import type { Order } from 'legacy/state/orders/actions'
    `
    assert.equal(analyzeFile(STATE_FILE, source).legacyStateImportBindings, 0)

    const valueImportAfterBare = `
      import 'side-effect'
      import { Order } from 'legacy/state/orders/actions'
    `
    assert.equal(analyzeFile(STATE_FILE, valueImportAfterBare).legacyStateImportBindings, 1)

    const bareLegacyBeforeType = `
      import 'legacy/state'
      import type { Order } from 'legacy/state/orders/actions'
    `
    assert.equal(analyzeFile(STATE_FILE, bareLegacyBeforeType).legacyStateImportBindings, 1)
  })

  it('ignores commented imports', () => {
    const source = `
      // import { Order } from 'legacy/state/orders/actions'
      /* import { OrderStatus } from 'legacy/state/orders/actions' */
      // import 'legacy/state'
    `
    assert.equal(analyzeFile(STATE_FILE, source).legacyStateImportBindings, 0)
  })

  it('ignores import-like text inside string and template literals', () => {
    const source = `
      const doubleQuoted = "import { Order } from 'legacy/state/orders/actions'"
      const singleQuoted = 'import "legacy/state"'
      const template = \`import('legacy/state/orders/utils')\`
      const escaped = "import { Order } from \\"legacy/state/orders/actions\\""
    `
    assert.equal(analyzeFile(STATE_FILE, source).legacyStateImportBindings, 0)
  })

  it('still counts a real legacy/state import next to import-like string text', () => {
    const source = `
      const doubleQuoted = "import { Order } from 'legacy/state/orders/actions'"
      const singleQuoted = 'import "legacy/state"'
      const template = \`import('legacy/state/orders/utils')\`
      import { Field } from 'legacy/state/types'
    `
    assert.equal(analyzeFile(STATE_FILE, source).legacyStateImportBindings, 1)
  })

  it('counts a dynamic import after // inside a string or template', () => {
    const singleQuoted = `
      const host = '//example.com'
      const load = () => import('legacy/state/orders/actions')
    `
    assert.equal(analyzeFile(STATE_FILE, singleQuoted).legacyStateImportBindings, 1)

    const template = `
      const host = \`//example.com\`
      const load = () => import('legacy/state/orders/actions')
    `
    assert.equal(analyzeFile(STATE_FILE, template).legacyStateImportBindings, 1)
  })
})

describe('analyzeFile hook orchestration', () => {
  it('flags a hook that calls three domain hooks inside useMemo', () => {
    const source = `
      import { useMemo } from 'react'
      import { useAtomValue } from 'jotai'
      import { useWalletInfo } from '@cowprotocol/wallet'
      import { useDerivedTradeState } from 'modules/trade'
      import { useTradeQuote } from './useTradeQuote'

      export function useExample() {
        return useMemo(() => {
          const wallet = useWalletInfo()
          const trade = useDerivedTradeState()
          const quote = useTradeQuote()
          return { wallet, trade, quote }
        }, [])
      }
    `
    assert.equal(analyzeFile(HOOK_FILE, source).hookOrchestration, 3)
  })

  it('ignores domain hooks called outside a memo or effect callback', () => {
    const source = `
      import { useMemo } from 'react'
      import { useWalletInfo } from '@cowprotocol/wallet'
      import { useDerivedTradeState } from 'modules/trade'
      import { useTradeQuote } from './useTradeQuote'
      export function useExample() {
        const wallet = useWalletInfo()
        const trade = useDerivedTradeState()
        const quote = useTradeQuote()
        return useMemo(() => ({ wallet, trade, quote }), [wallet, trade, quote])
      }
    `
    assert.equal(analyzeFile(HOOK_FILE, source).hookOrchestration, null)
  })

  it('ignores a listener-only useEffect that does not call domain hooks', () => {
    const source = `
      import { useEffect } from 'react'
      import { useSetAtom } from 'jotai'
      import { useWalletInfo } from '@cowprotocol/wallet'
      import { useDerivedTradeState } from 'modules/trade'
      import { useTradeQuote } from './useTradeQuote'
      export function useExample() {
        const wallet = useWalletInfo()
        const trade = useDerivedTradeState()
        const quote = useTradeQuote()
        const setValue = useSetAtom(valueAtom)
        useEffect(() => {
          setValue({ wallet, trade, quote })
        }, [wallet, trade, quote, setValue])
      }
    `
    assert.equal(analyzeFile(HOOK_FILE, source).hookOrchestration, null)
  })

  it('ignores the same imports when they are not combined with a memo or effect hook', () => {
    const source = `
      import { useWalletInfo } from '@cowprotocol/wallet'
      import { useDerivedTradeState } from 'modules/trade'
      import { useTradeQuote } from './useTradeQuote'
      export function useExample() {
        return [useWalletInfo(), useDerivedTradeState(), useTradeQuote()]
      }
    `
    assert.equal(analyzeFile(HOOK_FILE, source).hookOrchestration, null)
  })

  it('ignores React, Jotai, and Lingui hooks and stays under the limit at two domain hooks', () => {
    const source = `
      import { useMemo } from 'react'
      import { useAtomValue } from 'jotai'
      import { useLingui } from '@lingui/react/macro'
      import { useWalletInfo } from '@cowprotocol/wallet'
      import { useTradeQuote } from './useTradeQuote'
      export function useExample() {
        return useMemo(() => useWalletInfo().account, [])
      }
    `
    assert.equal(analyzeFile(HOOK_FILE, source).hookOrchestration, null)
  })

  it('does not treat files outside hooks/ or hook tests as orchestration', () => {
    const source = `
      import { useMemo } from 'react'
      import { useA } from './useA'
      import { useB } from './useB'
      import { useC } from './useC'
      export function useExample() {
        return useMemo(() => [useA(), useB(), useC()], [])
      }
    `
    assert.equal(analyzeFile(STATE_FILE, source).hookOrchestration, null)
    assert.equal(analyzeFile(TEST_FILE, source).hookOrchestration, null)
  })
})

describe('analyzeFile render tests', () => {
  it('flags more than three jest.mock calls together with renderHook', () => {
    const source = `
      import { renderHook } from '@testing-library/react'
      jest.mock('a')
      jest.mock('b')
      jest.mock('c')
      jest.mock('d')
    `
    assert.equal(analyzeFile(TEST_FILE, source).highMockRenderTests, 4)
  })

  it('allows three mocks, mock-only tests, and screen-only imports', () => {
    const withThreeMocks = `
      import { render } from '@testing-library/react'
      jest.mock('a')
      jest.mock('b')
      jest.mock('c')
    `
    const mocksWithoutRender = `
      jest.mock('a')
      jest.mock('b')
      jest.mock('c')
      jest.mock('d')
    `
    const screenOnly = `
      import { screen } from '@testing-library/react'
      jest.mock('a')
      jest.mock('b')
      jest.mock('c')
      jest.mock('d')
    `
    assert.equal(analyzeFile(TEST_FILE, withThreeMocks).highMockRenderTests, null)
    assert.equal(analyzeFile(TEST_FILE, mocksWithoutRender).highMockRenderTests, null)
    assert.equal(analyzeFile(TEST_FILE, screenOnly).highMockRenderTests, null)
  })

  it('flags a namespace testing-library import only when .render or .renderHook is used', () => {
    const withRender = `
      import * as rtl from '@testing-library/react'
      rtl.render(<App />)
      jest.mock('a')
      jest.mock('b')
      jest.mock('c')
      jest.mock('d')
    `
    const withRenderHook = `
      import * as rtl from '@testing-library/react'
      const view = rtl.renderHook(() => useExample())
      jest.mock('a')
      jest.mock('b')
      jest.mock('c')
      jest.mock('d')
    `
    const screenOnlyNamespace = `
      import * as rtl from '@testing-library/react'
      rtl.screen.getByText('ok')
      jest.mock('a')
      jest.mock('b')
      jest.mock('c')
      jest.mock('d')
    `
    assert.equal(analyzeFile(TEST_FILE, withRender).highMockRenderTests, 4)
    assert.equal(analyzeFile(TEST_FILE, withRenderHook).highMockRenderTests, 4)
    assert.equal(analyzeFile(TEST_FILE, screenOnlyNamespace).highMockRenderTests, null)
  })

  it('treats *.spec.ts(x) like *.test.ts(x)', () => {
    const highMock = `
      import { renderHook } from '@testing-library/react'
      jest.mock('a')
      jest.mock('b')
      jest.mock('c')
      jest.mock('d')
    `
    assert.equal(analyzeFile(SPEC_FILE, highMock).highMockRenderTests, 4)

    const alias = `
      export function useVolumeFee() {
        return useAtomValue(volumeFeeAtom)
      }
    `
    assert.equal(analyzeFile(SPEC_FILE, alias).atomAliasHooks, 0)

    const orchestration = `
      import { useMemo } from 'react'
      import { useA } from './useA'
      import { useB } from './useB'
      import { useC } from './useC'
    `
    assert.equal(analyzeFile(SPEC_FILE, orchestration).hookOrchestration, null)
  })

  it('treats test-utils and relative paths to it like @testing-library/react', () => {
    const aliasImport = `
      import { render } from 'test-utils'
      jest.mock('a')
      jest.mock('b')
      jest.mock('c')
      jest.mock('d')
    `
    assert.equal(analyzeFile(TEST_FILE, aliasImport).highMockRenderTests, 4)

    const relativeImport = `
      import { renderHook } from '../../../test-utils'
      jest.mock('a')
      jest.mock('b')
      jest.mock('c')
      jest.mock('d')
    `
    assert.equal(analyzeFile(TEST_FILE, relativeImport).highMockRenderTests, 4)

    const helperOnly = `
      import { WithMockedWeb3 } from 'test-utils'
      jest.mock('a')
      jest.mock('b')
      jest.mock('c')
      jest.mock('d')
    `
    assert.equal(analyzeFile(TEST_FILE, helperOnly).highMockRenderTests, null)
  })
})

describe('analyzeFile atom alias hooks', () => {
  it('counts a hook that only forwards useAtomValue, useSetAtom, or useAtom', () => {
    const source = `
      import { useAtom, useAtomValue, useSetAtom } from 'jotai'
      import { volumeFeeAtom } from '../state/volumeFeeAtom'
      import type { TradeDerivedState } from '../types'

      // TODO: Add proper return type annotation
      export function useVolumeFee() {
        return useAtomValue(volumeFeeAtom)
      }

      export function useDerivedTradeState(): TradeDerivedState | null {
        return useAtomValue(derivedTradeStateAtom)
      }

      export function useTokenListAddingError() {
        return useAtom(tokenListAddingErrorAtom)
      }

      export const useReset = (): (() => void) => {
        return useSetAtom(resetAtom)
      }

      export const useDirect = () => useAtomValue(directAtom)
    `
    assert.equal(analyzeFile(HOOK_FILE, source).atomAliasHooks, 5)
  })

  it('ignores projections, indexes, atom families, and unit tests, and still counts a returned temporary', () => {
    const source = `
      export function useInjectedWidgetParams(): Partial<CowSwapWidgetAppParams> {
        return useAtomValue(injectedWidgetParamsAtom).params
      }

      export function useWidgetPartnerFee(): PartnerFee | undefined {
        return useAtomValue(injectedWidgetPartnerFeeAtom)
      }

      export function useBlockNumber(): number | undefined {
        const { chainId } = useWalletInfo()
        return useAtomValue(blockNumberByChainIdAtom)[chainId]
      }

      export function useFamily(id: string) {
        return useAtomValue(family(id))
      }

      export function useWithFallback() {
        return useAtomValue(valueAtom) ?? null
      }

      export function useHeld() {
        const value = useAtomValue(valueAtom)
        return value
      }
    `
    assert.equal(analyzeFile(HOOK_FILE, source).atomAliasHooks, 2)

    const testSource = `
      export function useVolumeFee() {
        return useAtomValue(volumeFeeAtom)
      }
    `
    assert.equal(analyzeFile(TEST_FILE, testSource).atomAliasHooks, 0)
  })

  it('counts a parenthesized return and requires the temporary return name to match', () => {
    const parenthesized = `
      export function useVolumeFee() {
        return (useAtomValue(volumeFeeAtom))
      }
    `
    assert.equal(analyzeFile(HOOK_FILE, parenthesized).atomAliasHooks, 1)

    const mismatchedTemp = `
      export function useHeld() {
        const value = useAtomValue(valueAtom)
        return other
      }
    `
    assert.equal(analyzeFile(HOOK_FILE, mismatchedTemp).atomAliasHooks, 0)

    const matchedTemp = `
      export function useHeld() {
        const value = useAtomValue(valueAtom)
        return value
      }
    `
    assert.equal(analyzeFile(HOOK_FILE, matchedTemp).atomAliasHooks, 1)
  })

  it('skips an object return type brace and still finds the function body', () => {
    const source = `
      export function useParams(): { get: typeof useAtomValue } {
        return useAtomValue(paramsAtom)
      }

      export function useOther(): { get: typeof useAtomValue } {
        const value = useSomethingElse()
        return value
      }
    `
    assert.equal(analyzeFile(HOOK_FILE, source).atomAliasHooks, 1)
  })

  it('stops at the current function body so a listener does not count as the next alias', () => {
    const source = `
      function useListener() { useEffect(() => {}, []) }
      function useValue() { return useAtomValue(valueAtom) }
    `
    assert.equal(analyzeFile(HOOK_FILE, source).atomAliasHooks, 1)
  })

  it('fails a new alias file and an increased alias count', () => {
    const current = collectFromSources([
      {
        relPath: HOOK_FILE,
        source: `
          export function useVolumeFee() {
            return useAtomValue(volumeFeeAtom)
          }
          export function useOther() {
            return useSetAtom(otherAtom)
          }
        `,
      },
    ])
    const baseline = emptySnapshot()
    baseline.atomAliasHooks[HOOK_FILE] = 2
    assert.equal(baselineErrors(current, baseline).length, 0)

    baseline.atomAliasHooks[HOOK_FILE] = 1
    const increased = baselineErrors(current, baseline)
    assert.equal(increased.length, 1)
    assert.match(increased[0], /grew from 1 to 2/)
    assert.match(increased[0], /arch:baseline:update/)

    const fresh = baselineErrors(current, emptySnapshot())
    assert.equal(fresh.length, 1)
    assert.match(fresh[0], /useAtomValue, useSetAtom, or useAtom/)
    assert.match(fresh[0], /arch:baseline:update/)
  })
})

describe('analyzeFile updater components', () => {
  it('counts PascalCase Updater and Updaters declarations, including inner ones', () => {
    const source = `
      export function SwapUpdaters() {
        return null
      }
      export function PendingBridgeOrdersUpdater() {
        return null
      }
      function PendingOrderUpdater() {
        return null
      }
      const AppDataUpdater = () => null
      export function useCancellingOrderUpdater() {
        return null
      }
    `
    assert.equal(analyzeFile(HOOK_FILE, source).updaterComponents, 4)
  })

  it('counts a const updater with a type annotation before the assignment', () => {
    const source = `
      export const FooUpdater: FC = () => null
      const BarUpdaters: React.FC<Props> = () => null
      const PlainUpdater = () => null
    `
    assert.equal(analyzeFile(HOOK_FILE, source).updaterComponents, 3)
  })

  it('ignores unit tests', () => {
    const source = `export function FooUpdater() { return null }`
    assert.equal(analyzeFile(TEST_FILE, source).updaterComponents, 0)
    assert.equal(analyzeFile(SPEC_FILE, source).updaterComponents, 0)
  })

  it('fails a new updater and an increased count with atom guidance', () => {
    const file = 'apps/cowswap-frontend/src/modules/swap/updaters/SwapUpdaters.tsx'
    const current = collectFromSources([
      {
        relPath: file,
        source: `
          export function SwapUpdaters() { return null }
          function InnerUpdater() { return null }
        `,
      },
    ])
    const baseline = emptySnapshot()
    baseline.updaterComponents[file] = 2
    assert.equal(baselineErrors(current, baseline).length, 0)

    baseline.updaterComponents[file] = 1
    const increased = baselineErrors(current, baseline)
    assert.equal(increased.length, 1)
    assert.match(increased[0], /grew from 1 to 2/)
    assert.match(increased[0], /onMount/)
    assert.match(increased[0], /atomEffect/)
    assert.match(increased[0], /react\.dev\/learn\/you-might-not-need-an-effect/)
    assert.match(increased[0], /discussions\/1650/)
    assert.match(increased[0], /bridge props or state from a library that cannot be an atom/)
    assert.match(increased[0], /arch:baseline:update/)

    const fresh = baselineErrors(current, emptySnapshot())
    assert.equal(fresh.length, 1)
    assert.match(fresh[0], /adds 2 updater components/)
    assert.match(fresh[0], /arch:baseline:update/)
  })
})

describe('moduleIndexOrStyledFiles', () => {
  it('keys modules, entities, and top-level folders for index.* / styled.* only', () => {
    assert.equal(
      moduleKeyForIndexOrStyledFile('apps/cowswap-frontend/src/modules/swap/pure/Foo/index.tsx'),
      'modules/swap',
    )
    assert.equal(
      moduleKeyForIndexOrStyledFile('apps/cowswap-frontend/src/modules/swap/pure/Foo/styled.ts'),
      'modules/swap',
    )
    assert.equal(
      moduleKeyForIndexOrStyledFile('apps/cowswap-frontend/src/entities/bridgeOrders/index.ts'),
      'entities/bridgeOrders',
    )
    assert.equal(moduleKeyForIndexOrStyledFile('apps/cowswap-frontend/src/common/pure/Modal/index.tsx'), 'common')
    assert.equal(
      moduleKeyForIndexOrStyledFile('apps/cowswap-frontend/src/modules/swap/pure/Foo/Foo.styled.ts'),
      null,
    )
    assert.equal(moduleKeyForIndexOrStyledFile('apps/cowswap-frontend/src/modules/swap/pure/Foo/Foo.pure.tsx'), null)
  })

  it('ratchets per-module counts', () => {
    const current = collectFromSources([
      { relPath: 'apps/cowswap-frontend/src/modules/swap/pure/A/index.tsx', source: '' },
      { relPath: 'apps/cowswap-frontend/src/modules/swap/pure/B/styled.ts', source: '' },
      { relPath: 'apps/cowswap-frontend/src/modules/swap/pure/C/Foo.styled.ts', source: '' },
    ])
    assert.equal(current.moduleIndexOrStyledFiles['modules/swap'], 2)

    const baseline = emptySnapshot()
    baseline.moduleIndexOrStyledFiles['modules/swap'] = 2
    assert.equal(baselineErrors(current, baseline).length, 0)

    baseline.moduleIndexOrStyledFiles['modules/swap'] = 1
    const increased = baselineErrors(current, baseline)
    assert.equal(increased.length, 1)
    assert.match(increased[0], /Module modules\/swap/)
    assert.match(increased[0], /grew from 1 to 2/)
    assert.match(increased[0], /explicit suffix/)
    assert.match(increased[0], /arch:baseline:update/)
  })
})

describe('analyzeFile deprecated tooltip/modal imports', () => {
  it('counts InfoTooltip, Tooltip, CowModal, and common/pure/Modal imports', () => {
    const source = `
      import { InfoTooltip, NewTooltip, HoverTooltip } from '@cowprotocol/ui'
      import { Tooltip as OldTooltip } from '@cowprotocol/ui'
      import { CowModal as Modal } from 'common/pure/Modal'
      import type { InfoTooltip } from '@cowprotocol/ui'
      import { HelpTooltip } from '@cowprotocol/ui'
    `
    assert.equal(analyzeFile(HOOK_FILE, source).deprecatedTooltipModalImports, 3)
  })

  it('counts relative paths into common/pure/Modal', () => {
    const file = 'apps/cowswap-frontend/src/common/pure/ConfirmationPendingContent/ConfirmationPendingContent.cosmos.tsx'
    const source = `import { CowModal } from '../Modal'`
    assert.equal(analyzeFile(file, source).deprecatedTooltipModalImports, 1)
  })

  it('fails growth with a NewTooltip / Dialog hint', () => {
    const file = 'apps/cowswap-frontend/src/modules/trade/pure/ConfirmDetailsItem/ConfirmDetailsItem.pure.tsx'
    const current = collectFromSources([
      { relPath: file, source: `import { InfoTooltip, Tooltip } from '@cowprotocol/ui'` },
    ])
    const baseline = emptySnapshot()
    baseline.deprecatedTooltipModalImports[file] = 1
    const increased = baselineErrors(current, baseline)
    assert.equal(increased.length, 1)
    assert.match(increased[0], /grew from 1 to 2/)
    assert.match(increased[0], /NewTooltip or Dialog/)
    assert.match(increased[0], /arch:baseline:update/)
  })
})

describe('diffBaseline', () => {
  it('fails new files, increased counts, drops, and removals', () => {
    const current = collectFromSources([
      {
        relPath: STATE_FILE,
        source: `import { Order, OrderStatus } from 'legacy/state/orders/actions'`,
      },
      {
        relPath: HOOK_FILE,
        source: `
          import { useEffect } from 'react'
          import { useA } from './useA'
          import { useB } from './useB'
          import { useC } from './useC'
          import { useD } from './useD'
          export function useExample() {
            useEffect(() => {
              useA()
              useB()
              useC()
              useD()
            }, [])
          }
        `,
      },
    ])
    const baseline = emptySnapshot()
    baseline.legacyStateImportBindings[STATE_FILE] = 2
    baseline.hookOrchestration[HOOK_FILE] = 4

    const errors = baselineErrors(current, baseline)
    assert.equal(errors.length, 0)

    baseline.legacyStateImportBindings[STATE_FILE] = 1
    const increased = baselineErrors(current, baseline)
    assert.equal(increased.length, 1)
    assert.match(increased[0], /grew from 1 to 2/)
    assert.match(increased[0], /arch:baseline:update/)

    baseline.legacyStateImportBindings[STATE_FILE] = 2
    baseline.hookOrchestration[HOOK_FILE] = 5
    const decreased = baselineErrors(current, baseline)
    assert.equal(decreased.length, 1)
    assert.match(decreased[0], /dropped from 5 to 4/)
    assert.match(decreased[0], /arch:baseline:update/)

    const removedBaseline = emptySnapshot()
    removedBaseline.legacyStateImportBindings[STATE_FILE] = 2
    removedBaseline.legacyStateImportBindings['apps/cowswap-frontend/src/modules/trade/state/gone.ts'] = 1
    const removed = baselineErrors(
      collectFromSources([{ relPath: STATE_FILE, source: `import { Order, OrderStatus } from 'legacy/state/orders/actions'` }]),
      removedBaseline,
    )
    assert.equal(removed.length, 1)
    assert.match(removed[0], /cleared/)
    assert.match(removed[0], /arch:baseline:update/)

    const fresh = baselineErrors(current, emptySnapshot())
    assert.equal(fresh.length, 2)
    assert.match(fresh[0], /Jotai atom/)
    assert.match(fresh[0], /arch:baseline:update/)
    assert.match(fresh[1], /pure function/)
    assert.match(fresh[1], /arch:baseline:update/)
  })

  it('warns when the count is inherited from the comparison commit', () => {
    const current = emptySnapshot()
    current.legacyStateImportBindings[STATE_FILE] = 5
    const baseline = emptySnapshot()
    baseline.legacyStateImportBindings[STATE_FILE] = 4
    const parent = emptySnapshot()
    parent.legacyStateImportBindings[STATE_FILE] = 5

    const inherited = diffBaseline(current, baseline, parent, 'HEAD^')
    assert.deepEqual(inherited.errors, [])
    assert.equal(inherited.warnings.length, 1)
    assert.match(inherited.warnings[0], /on HEAD\^/)
    assert.match(inherited.warnings[0], /Refresh the baseline only when HEAD\^ is the base branch/)
    assert.match(inherited.warnings[0], /If this branch added the count, remove the debt or record the increase/)
    assert.match(inherited.warnings[0], /arch:baseline:update/)

    const unnamed = diffBaseline(current, baseline, parent)
    assert.equal(unnamed.warnings.length, 1)
    assert.match(unnamed.warnings[0], /on the comparison commit/)

    const missingFromBaseline = diffBaseline(current, emptySnapshot(), parent, 'HEAD^')
    assert.deepEqual(missingFromBaseline.errors, [])
    assert.equal(missingFromBaseline.warnings.length, 1)
    assert.match(missingFromBaseline.warnings[0], /no baseline entry/)
    assert.match(missingFromBaseline.warnings[0], /on HEAD\^/)
  })

  it('fails growth above the parent unless the baseline records the new count', () => {
    const current = emptySnapshot()
    current.legacyStateImportBindings[STATE_FILE] = 6
    const parent = emptySnapshot()
    parent.legacyStateImportBindings[STATE_FILE] = 5
    const stale = emptySnapshot()
    stale.legacyStateImportBindings[STATE_FILE] = 4

    const grew = diffBaseline(current, stale, parent)
    assert.equal(grew.errors.length, 1)
    assert.match(grew.errors[0], /grew from 4 to 6/)
    assert.match(grew.errors[0], /arch:baseline:update/)
    assert.deepEqual(grew.warnings, [])

    const accepted = diffBaseline(current, current, parent)
    assert.deepEqual(accepted.errors, [])
    assert.deepEqual(accepted.warnings, [])
  })

  it('treats a count that matches either merge parent as inherited', () => {
    const current = emptySnapshot()
    current.legacyStateImportBindings[STATE_FILE] = 5
    const baseline = emptySnapshot()
    baseline.legacyStateImportBindings[STATE_FILE] = 4
    const featureParent = emptySnapshot()
    featureParent.legacyStateImportBindings[STATE_FILE] = 4
    const developParent = emptySnapshot()
    developParent.legacyStateImportBindings[STATE_FILE] = 5

    const merged = diffBaseline(current, baseline, [featureParent, developParent], 'a merge parent')
    assert.deepEqual(merged.errors, [])
    assert.equal(merged.warnings.length, 1)
    assert.match(merged.warnings[0], /on a merge parent/)

    const onlyFeature = diffBaseline(current, baseline, featureParent)
    assert.equal(onlyFeature.errors.length, 1)
    assert.match(onlyFeature.errors[0], /grew from 4 to 5/)

    const beyondBoth = emptySnapshot()
    beyondBoth.legacyStateImportBindings[STATE_FILE] = 6
    const grew = diffBaseline(beyondBoth, baseline, [featureParent, developParent])
    assert.equal(grew.errors.length, 1)
    assert.match(grew.errors[0], /grew from 4 to 6/)
  })

  it('fails a paydown that is already on the comparison commit until the baseline records it', () => {
    const current = emptySnapshot()
    current.legacyStateImportBindings[STATE_FILE] = 4
    const baseline = emptySnapshot()
    baseline.legacyStateImportBindings[STATE_FILE] = 6
    const parent = emptySnapshot()
    parent.legacyStateImportBindings[STATE_FILE] = 4

    const paydown = diffBaseline(current, baseline, parent)
    assert.equal(paydown.errors.length, 1)
    assert.match(paydown.errors[0], /dropped from 6 to 4/)
    assert.match(paydown.errors[0], /arch:baseline:update/)
    assert.deepEqual(paydown.warnings, [])
  })
})

describe('paydownUpdateDecision', () => {
  it('writes only when every mismatch is a drop or a cleared file', () => {
    const current = emptySnapshot()
    current.legacyStateImportBindings[STATE_FILE] = 4
    const baseline = emptySnapshot()
    baseline.legacyStateImportBindings[STATE_FILE] = 6
    assert.equal(paydownUpdateDecision(current, baseline), 'write')

    const cleared = emptySnapshot()
    assert.equal(paydownUpdateDecision(cleared, baseline), 'write')
  })

  it('refuses growth, new counted files, and a paydown mixed with inherited debt', () => {
    const baseline = emptySnapshot()
    baseline.legacyStateImportBindings[STATE_FILE] = 4

    const grown = emptySnapshot()
    grown.legacyStateImportBindings[STATE_FILE] = 5
    assert.equal(paydownUpdateDecision(grown, baseline), 'fail')

    const added = emptySnapshot()
    added.legacyStateImportBindings[STATE_FILE] = 4
    added.legacyStateImportBindings['apps/cowswap-frontend/src/modules/trade/state/newAtom.ts'] = 1
    assert.equal(paydownUpdateDecision(added, baseline), 'fail')

    const mixedCurrent = emptySnapshot()
    mixedCurrent.legacyStateImportBindings[STATE_FILE] = 5
    mixedCurrent.hookOrchestration['apps/cowswap-frontend/src/modules/trade/hooks/useExample.ts'] = 3
    const mixedBaseline = emptySnapshot()
    mixedBaseline.legacyStateImportBindings[STATE_FILE] = 4
    mixedBaseline.hookOrchestration['apps/cowswap-frontend/src/modules/trade/hooks/useExample.ts'] = 4
    const mixedParent = emptySnapshot()
    mixedParent.legacyStateImportBindings[STATE_FILE] = 5
    mixedParent.hookOrchestration['apps/cowswap-frontend/src/modules/trade/hooks/useExample.ts'] = 3
    assert.equal(paydownUpdateDecision(mixedCurrent, mixedBaseline, mixedParent), 'fail')
  })

  it('leaves the baseline unchanged when the only mismatch is inherited debt', () => {
    const current = emptySnapshot()
    current.legacyStateImportBindings[STATE_FILE] = 5
    const baseline = emptySnapshot()
    baseline.legacyStateImportBindings[STATE_FILE] = 4
    const parent = emptySnapshot()
    parent.legacyStateImportBindings[STATE_FILE] = 5

    assert.equal(paydownUpdateDecision(current, baseline, parent), 'skip')
    assert.equal(paydownUpdateDecision(current, baseline), 'fail')
    assert.equal(paydownUpdateDecision(baseline, baseline, parent), 'skip')
  })

  it('treats merge debt that matches either parent as inherited', () => {
    const current = emptySnapshot()
    current.legacyStateImportBindings[STATE_FILE] = 5
    const baseline = emptySnapshot()
    baseline.legacyStateImportBindings[STATE_FILE] = 4
    const featureParent = emptySnapshot()
    featureParent.legacyStateImportBindings[STATE_FILE] = 4
    const developParent = emptySnapshot()
    developParent.legacyStateImportBindings[STATE_FILE] = 5

    assert.equal(paydownUpdateDecision(current, baseline, [featureParent, developParent]), 'skip')
    assert.equal(paydownUpdateDecision(current, baseline, featureParent), 'fail')
  })
})
