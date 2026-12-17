const { FlatCompat } = require('@eslint/eslintrc')
const js = require('@eslint/js')
const nextPlugin = require('@next/eslint-plugin-next')
const nxEslintPlugin = require('@nx/eslint-plugin')
const tseslint = require('@typescript-eslint/eslint-plugin')
const prettierConfig = require('eslint-config-prettier')
const eslintImport = require('eslint-plugin-import')
const pluginLingui = require('eslint-plugin-lingui')
const perfectionist = require('eslint-plugin-perfectionist')
const prettier = require('eslint-plugin-prettier')
const react = require('eslint-plugin-react')
const reactHooks = require('eslint-plugin-react-hooks')
const reactRefresh = require('eslint-plugin-react-refresh')
const unusedImports = require('eslint-plugin-unused-imports')

const SHARED_RESTRICTED_SYNTAX = [
  {
    selector: 'ImportExpression[source.value="@1inch/permit-signed-approvals-utils"]',
    message: 'Please import dynamically from @cowprotocol/permit-utils',
  },
  {
    selector:
      'ImportDeclaration[source.value=/\\.svg$/] > ImportDefaultSpecifier:not([local.name=/^(icon|svg)[A-Za-z0-9]+Src$/])',
    message:
      'Default import from .svg must be named iconSomethingSrc or svgSomethingSrc (camelCase body + Src suffix).',
  },
  {
    selector:
      'ImportDeclaration[source.value=/\\.svg$/] > ImportNamespaceSpecifier:not([local.name=/^(icon|svg)[A-Za-z0-9]+Src$/])',
    message:
      'Namespace import from .svg must be named iconSomethingSrc or svgSomethingSrc (camelCase body + Src suffix).',
  },
  {
    selector:
      'ImportDeclaration[source.value=/\\.svg$/] ImportSpecifier[imported.type=Identifier][imported.name=default]:not([local.name=/^(icon|svg)[A-Za-z0-9]+Src$/])',
    message:
      'Default re-export import from .svg must be named iconSomethingSrc or svgSomethingSrc (camelCase body + Src suffix).',
  },
]

/**
 * Value imports of `legacy/state` under `state/` and `utils/`.
 *
 * Prevents new Redux coupling in pure helpers and Jotai atoms. Absolute and
 * relative paths that contain `legacy/state` (path segment) are banned.
 * `import type { Order } from 'legacy/state/…'` is allowed — types do not load
 * the store. Prefer `import type` over `import { type Order }` so the whole
 * declaration is type-only.
 *
 * Implemented with `no-restricted-syntax` (not core `no-restricted-imports`
 * patterns) so type-only imports stay legal without replacing the frontend
 * `@typescript-eslint/no-restricted-imports` list (no `allowTypeImports` there).
 */
const LEGACY_STATE_VALUE_IMPORT_MESSAGE =
  'Do not import the legacy Redux store from state/ or utils/. Read or write a Jotai atom instead. Type-only imports (`import type`) are allowed.'

const LEGACY_STATE_VALUE_IMPORT_SYNTAX = [
  {
    // \x2f is `/` — esquery regex literals cannot contain an unescaped `/` in the body.
    selector: 'ImportDeclaration[importKind!="type"][source.value=/legacy\\x2fstate(\\x2f|$)/]',
    message: LEGACY_STATE_VALUE_IMPORT_MESSAGE,
  },
]

/**
 * Existing `state/` / `utils/` files that still import React or value `legacy/state`.
 * Do not add paths — new files must stay framework-agnostic.
 */
const STATE_UTILS_FRAMEWORK_IMPORT_ALLOWLIST = [
  'apps/cowswap-frontend/src/common/state/HydrateAtom.tsx',
  'apps/cowswap-frontend/src/common/state/receiverWalletBannerVisibility/hooks.ts',
  'apps/cowswap-frontend/src/common/state/totalSurplusState/hooks.ts',
  'apps/cowswap-frontend/src/common/state/totalSurplusState/updaters.ts',
  'apps/cowswap-frontend/src/common/utils/getIsBridgeOrder.ts',
  'apps/cowswap-frontend/src/common/utils/isOrderCancellable.ts',
  'apps/cowswap-frontend/src/common/utils/startTypingAnimation.ts',
  'apps/cowswap-frontend/src/common/utils/tradeSettingsTooltips.tsx',
  'apps/cowswap-frontend/src/entities/twap/state/eoaTwapOrdersAtom.ts',
  'apps/cowswap-frontend/src/modules/erc20Approve/state/customApproveAmountInputState.ts',
  'apps/cowswap-frontend/src/modules/hooksStore/utils/urlValidation.tsx',
  'apps/cowswap-frontend/src/modules/limitOrders/utils/getRecreatedOrderAmounts.utils.ts',
  'apps/cowswap-frontend/src/modules/orders/state/spotPricesAtom.ts',
  'apps/cowswap-frontend/src/modules/ordersTable/state/ordersTable.atoms.ts',
  'apps/cowswap-frontend/src/modules/ordersTable/state/ordersTable.types.ts',
  'apps/cowswap-frontend/src/modules/ordersTable/state/ordersTable.utils.ts',
  'apps/cowswap-frontend/src/modules/ordersTable/state/pendingEoaTwapOrders.atom.ts',
  'apps/cowswap-frontend/src/modules/ordersTable/state/permit/pendingOrdersPermitValidity.atom.ts',
  'apps/cowswap-frontend/src/modules/ordersTable/state/permit/updaters/LimitOrdersPermit.updater.tsx',
  'apps/cowswap-frontend/src/modules/ordersTable/state/permit/updaters/OrderPermit.updater.tsx',
  'apps/cowswap-frontend/src/modules/ordersTable/state/permit/updaters/OrdersPermit.updater.tsx',
  'apps/cowswap-frontend/src/modules/ordersTable/state/permit/updaters/TradeOrdersPermit.updater.tsx',
  'apps/cowswap-frontend/src/modules/ordersTable/state/redux/reduxOrders.atom.ts',
  'apps/cowswap-frontend/src/modules/ordersTable/state/redux/reduxOrders.utils.ts',
  'apps/cowswap-frontend/src/modules/ordersTable/utils/getFilteredOrders.ts',
  'apps/cowswap-frontend/src/modules/ordersTable/utils/getIsFallbackHandlerUnfillable.ts',
  'apps/cowswap-frontend/src/modules/ordersTable/utils/getOrdersTableList.ts',
  'apps/cowswap-frontend/src/modules/ordersTable/utils/groupOrdersTable.ts',
  'apps/cowswap-frontend/src/modules/ordersTable/utils/shouldShowDashForExpiration.ts',
  'apps/cowswap-frontend/src/modules/ordersTable/utils/url/getActivityUrl.ts',
  'apps/cowswap-frontend/src/modules/sounds/utils/sound.ts',
  'apps/cowswap-frontend/src/modules/tokensList/state/selectTokenWidgetAtom.ts',
  'apps/cowswap-frontend/src/modules/tokensList/state/tokensToSelectAtom.ts',
  'apps/cowswap-frontend/src/modules/tokensList/utils/filterTokensForSelector.ts',
  'apps/cowswap-frontend/src/modules/trade/state/alternativeOrder/hooks.ts',
  'apps/cowswap-frontend/src/modules/trade/state/signedOrderValidToAtom.ts',
  'apps/cowswap-frontend/src/modules/trade/utils/addPendingOrderStep.ts',
  'apps/cowswap-frontend/src/modules/trade/utils/analytics.ts',
  'apps/cowswap-frontend/src/modules/trade/utils/takeProfit.utils.ts',
  'apps/cowswap-frontend/src/modules/trade/utils/tradeFlowAnalytics.ts',
  'apps/cowswap-frontend/src/modules/twap/state/emulatedPartOrdersAtom.ts',
  'apps/cowswap-frontend/src/modules/twap/state/emulatedTwapOrdersAtom.ts',
  'apps/cowswap-frontend/src/modules/twap/state/twapOrdersListAtom.ts',
  'apps/cowswap-frontend/src/modules/twap/utils/buildEoaTwapConfirmationPendingSteps.tsx',
  'apps/cowswap-frontend/src/modules/twap/utils/getPartOrderStatus.ts',
  'apps/cowswap-frontend/src/modules/twap/utils/mapPartOrderToStoreOrder.ts',
  'apps/cowswap-frontend/src/utils/orderUtils/calculateAmountForRate.ts',
  'apps/cowswap-frontend/src/utils/orderUtils/getIsCustomRecipient.ts',
  'apps/cowswap-frontend/src/utils/orderUtils/getIsFinalizedOrder.ts',
  'apps/cowswap-frontend/src/utils/orderUtils/getOrderExecutedAmounts.ts',
  'apps/cowswap-frontend/src/utils/orderUtils/getOrderFeeAmount.ts',
  'apps/cowswap-frontend/src/utils/orderUtils/getOrderFilledAmount.ts',
  'apps/cowswap-frontend/src/utils/orderUtils/getOrderSurplus.ts',
  'apps/cowswap-frontend/src/utils/orderUtils/getUiOrderType.ts',
  'apps/cowswap-frontend/src/utils/orderUtils/isOrderFilled.ts',
  'apps/cowswap-frontend/src/utils/orderUtils/isPartiallyFilled.ts',
  'apps/cowswap-frontend/src/utils/orderUtils/parseOrder.ts',
  'apps/cowswap-frontend/src/utils/withModalProvider.tsx',
]

const compat = new FlatCompat({
  baseDirectory: __dirname,
  recommendedConfig: js.configs.recommended,
})

module.exports = [
  pluginLingui.configs['flat/recommended'],
  {
    ignores: [
      'static-files/',
      '.nx/',
      '**/.next/',
      '**/.next-cms-resilience/',
      'apps/rwa-frontend/next-env.d.ts',
      'build/',
      'dist/',
    ],
  },
  {
    plugins: {
      '@nx': nxEslintPlugin,
      'unused-imports': unusedImports,
      import: eslintImport,
      prettier: prettier,
    },
  },

  // All Project's rules
  {
    ...js.configs.recommended,
    files: ['**/*.ts', '**/*.tsx', '**/*.mts'],
    languageOptions: {
      parser: require('@typescript-eslint/parser'),
      parserOptions: {
        ecmaVersion: 'latest',
        sourceType: 'module',
      },
    },
    plugins: {
      '@typescript-eslint': tseslint, // register @typescript-eslint rules
      react: react,
      'react-hooks': reactHooks,
    },
    settings: {
      react: {
        version: 'detect',
      },
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
      'react-hooks/exhaustive-deps': 'error',
      'react-hooks/set-state-in-effect': 'off',

      // TypeScript strict rules
      '@typescript-eslint/explicit-function-return-type': [
        'error',
        {
          allowExpressions: true,
          allowTypedFunctionExpressions: true,
          allowHigherOrderFunctions: true,
          allowDirectConstAssertionInArrowFunctions: true,
        },
      ],

      // React antipatterns
      'react/no-unstable-nested-components': 'error',

      // Code quality rules for shorter functions
      complexity: ['error', 10],
      'max-lines-per-function': ['error', { max: 80, skipBlankLines: true, skipComments: true }],

      // Prevent unnecessary re-renders
      'react/jsx-no-bind': ['error', { allowArrowFunctions: true }],
    },
  },
  {
    files: ['**/*.{jsx,tsx}'],
    plugins: {
      'react-refresh': reactRefresh,
    },
    rules: {
      'react-refresh/only-export-components': 'warn',
    },
  },
  {
    files: ['**/*.{js,ts}', '**/*.{jsx,tsx}'],
    plugins: { perfectionist },
    rules: {
      'perfectionist/sort-modules': [
        'error',
        {
          groups: [
            ['export-interface', 'export-type'],
            'export-enum',
            ['interface', 'type'],
            'enum',
            'export-class',
            'export-function',
            'class',
            'function',
          ],
          order: 'asc',
        },
      ],
    },
  },

  // React components get higher complexity limit due to ternary operators
  {
    files: ['**/*.tsx'],
    rules: {
      complexity: ['error', 20],
      'max-lines-per-function': ['error', { max: 100, skipBlankLines: true, skipComments: true }],
    },
  },
  {
    files: ['**/*.{ts,tsx,js,jsx,mts}'],
    rules: {
      '@nx/enforce-module-boundaries': [
        'error',
        {
          enforceBuildableLibDependency: true,
          allow: ['../../tools/**'],
          checkDynamicDependenciesExceptions: ['@cowprotocol/analytics', '@cowprotocol/assets'],
          depConstraints: [
            {
              sourceTag: '*',
              onlyDependOnLibsWithTags: ['*'],
            },
          ],
        },
      ],
      '@typescript-eslint/no-explicit-any': 'error',
      'no-prototype-builtins': 'off',
      'react/jsx-no-useless-fragment': 'off',
      'no-irregular-whitespace': 'off',
      'no-case-declarations': 'off',
      'no-dupe-else-if': 'off',
      'jsx-a11y/accessible-emoji': 'off',
      'no-async-promise-executor': 'off',
      'no-constant-condition': 'off',
      '@typescript-eslint/no-restricted-imports': [
        'error',
        {
          paths: [
            {
              name: '@cowprotocol/cow-sdk',
              importNames: ['COW_PROTOCOL_SETTLEMENT_CONTRACT_ADDRESS', 'COW_PROTOCOL_VAULT_RELAYER_ADDRESS'],
              message:
                "Please import COW_PROTOCOL_SETTLEMENT_CONTRACT_ADDRESS and COW_PROTOCOL_VAULT_RELAYER_ADDRESS from '@cowprotocol/common-utils', which provides environment-aware versions of these constants.",
            },
            {
              name: 'styled-components',
              message: 'Please import from styled-components/macro.',
            },
            {
              name: '@1inch/permit-signed-approvals-utils',
              message: 'Please import from @cowprotocol/permit-utils.',
              allowTypeImports: true,
            },
            {
              name: '@safe-global/api-kit',
              message: 'Please use dynamic import.',
              allowTypeImports: true,
            },
          ],

          patterns: [
            {
              group: ['**/dist'],
              message: 'Do not import from dist/ - this is an implementation detail, and breaks tree-shaking.',
            },
            {
              group: ['!styled-components/macro'],
            },
          ],
        },
      ],
      'no-restricted-syntax': ['error', ...SHARED_RESTRICTED_SYNTAX],
      'no-unused-vars': 'off',
      'unused-imports/no-unused-imports': 'error',
      'unused-imports/no-unused-vars': [
        'error',
        {
          vars: 'all',
          varsIgnorePattern: '^_',
          args: 'after-used',
          argsIgnorePattern: '^_',
        },
      ],
      'import/no-duplicates': 'warn',
      'import/order': [
        'error',
        {
          pathGroups: [
            {
              pattern: '{react,jotai,jotai/*}',
              group: 'external',
              position: 'before',
            },
            {
              pattern: '{viem,wagmi,wagmi/*,@tanstack/*,@lingui/*}',
              group: 'external',
              position: 'before',
            },
            {
              pattern: '{@cowprotocol,@safe-global}/**',
              group: 'external',
              position: 'before',
            },
            {
              pattern: 'legacy/**',
              group: 'external',
              position: 'after',
            },
            {
              pattern: 'modules/**',
              group: 'builtin',
              position: 'after',
            },
            {
              pattern: '{api,abis,common,constants,lib,pages,types,utils}/**',
              group: 'internal',
              position: 'before',
            },
          ],
          pathGroupsExcludedImportTypes: ['react'],
          groups: ['external', 'builtin', 'internal', 'sibling', 'parent', 'object', 'index', 'type'],
          alphabetize: {
            order: 'asc',
            caseInsensitive: true,
          },
          'newlines-between': 'always',
        },
      ],
      'import/no-internal-modules': [
        'warn',
        {
          forbid: ['modules/*/**'],
        },
      ],
      'no-restricted-globals': [
        'error',
        'event',
        'name',
        'status',
        'length',
        'closed',
        'defaultStatus',
        'origin',
        'opener',
        'frames',
      ],
      'prefer-const': 'error',
      'no-unneeded-ternary': 'error',
      'no-var': 'error',
      'valid-typeof': ['error', { requireStringLiterals: true }],
      'prettier/prettier': 'warn',
    },
  },

  // CoW Swap's rules
  {
    files: ['apps/cowswap-frontend/**/*.{ts,tsx,js,jsx}'],
    rules: {
      '@typescript-eslint/no-restricted-imports': [
        'error',
        {
          paths: [
            {
              name: '@cowprotocol/cow-sdk',
              importNames: ['COW_PROTOCOL_SETTLEMENT_CONTRACT_ADDRESS', 'COW_PROTOCOL_VAULT_RELAYER_ADDRESS'],
              message:
                "Please import COW_PROTOCOL_SETTLEMENT_CONTRACT_ADDRESS and COW_PROTOCOL_VAULT_RELAYER_ADDRESS from '@cowprotocol/common-utils', which provides environment-aware versions of these constants.",
            },
            {
              name: 'react-router',
              importNames: ['useNavigate'],
              message: "Please import useNavigate from our own common package instead: 'common/hooks/useNavigate'",
            },
            {
              name: 'lottie-react',
              message: 'Please use dynamic import.',
              allowTypeImports: true,
            },
            {
              name: 'framer-motion',
              message: 'Please use dynamic import.',
              allowTypeImports: true,
            },
          ],

          patterns: [
            {
              group: ['**/dist'],
              message: 'Do not import from dist/ - this is an implementation detail, and breaks tree-shaking.',
            },
            {
              group: ['!styled-components/macro'],
            },
          ],
        },
      ],
    },
  },
  /**
   * Restrict modules/** imports inside common/** dir
   * @see CONTRIBUTING.md
   */
  {
    files: ['apps/cowswap-frontend/src/common/**/*.{ts,tsx,js,jsx}'],
    rules: {
      '@typescript-eslint/no-restricted-imports': [
        'error',
        {
          paths: [
            {
              name: 'cowswap-frontend/modules',
              message:
                'common/** must stay module-agnostic. Move domain logic into modules/<domain> or extract shared logic into common/lib.',
            },
            {
              name: '@cowprotocol/cow-sdk',
              importNames: ['COW_PROTOCOL_SETTLEMENT_CONTRACT_ADDRESS', 'COW_PROTOCOL_VAULT_RELAYER_ADDRESS'],
              message:
                "Please import COW_PROTOCOL_SETTLEMENT_CONTRACT_ADDRESS and COW_PROTOCOL_VAULT_RELAYER_ADDRESS from '@cowprotocol/common-utils', which provides environment-aware versions of these constants.",
            },
          ],
          patterns: ['modules/*'],
        },
      ],
    },
  },

  // cowProtocolContracts.ts is the only file allowed to import these directly from @cowprotocol/cow-sdk
  {
    files: ['libs/common-utils/src/cowProtocolContracts.ts'],
    rules: {
      '@typescript-eslint/no-restricted-imports': 'off',
    },
  },

  // Tests
  {
    files: ['**/*.test.{ts,tsx,js,jsx}'],
    rules: {
      complexity: ['error', 100],
      'max-lines-per-function': ['error', { max: 300, skipBlankLines: true, skipComments: true }],
      '@typescript-eslint/no-restricted-imports': 'warn',
    },
  },

  // Playwright E2E spec files contain large describe blocks of scaffolded placeholders.
  {
    files: ['apps/cowswap-e2e-tests/src/**/*.spec.ts'],
    rules: {
      complexity: ['error', 100],
      'max-lines-per-function': 'off',
    },
  },

  // cow-fi Next.js config
  {
    files: ['apps/cow-fi/**/*.{ts,tsx,js,jsx}'],
    plugins: {
      '@next/next': nextPlugin,
    },
    rules: {
      ...nextPlugin.configs.recommended.rules,
      ...nextPlugin.configs['core-web-vitals'].rules,
      '@next/next/no-html-link-for-pages': ['error', 'apps/cow-fi/pages'],
    },
  },
  // rwa-frontend Next.js config
  {
    files: ['apps/rwa-frontend/**/*.{ts,tsx,js,jsx}'],
    plugins: {
      '@next/next': nextPlugin,
    },
    rules: {
      ...nextPlugin.configs.recommended.rules,
      ...nextPlugin.configs['core-web-vitals'].rules,
      '@next/next/no-html-link-for-pages': 'off',
      'react-refresh/only-export-components': 'off',
      // Core rule on purpose: the global `@typescript-eslint/no-restricted-imports` list stays in effect
      'no-restricted-imports': [
        'error',
        { name: 'swr', message: 'rwa-frontend fetches data with jotai-tanstack-query `atomWithQuery`.' },
      ],
    },
  },
  // TODO: remove this once the errors have been fixed
  {
    files: ['apps/cow-fi/**/*.{ts,tsx,js,jsx}'],
    plugins: {
      // Ensure plugin-scoped rules remain resolvable after upstream filtering
      react: react,
      'react-hooks': reactHooks,
    },
    rules: {
      '@typescript-eslint/explicit-function-return-type': 'warn',
      '@typescript-eslint/no-explicit-any': 'warn',
      '@typescript-eslint/no-unused-vars': 'warn',
      'unused-imports/no-unused-imports': 'warn',
      'unused-imports/no-unused-vars': 'warn',
      'import/order': 'warn',
      'max-lines-per-function': 'warn',
      complexity: 'warn',
      'react/no-unstable-nested-components': 'warn',
      'react-hooks/rules-of-hooks': 'warn',
      'react-hooks/exhaustive-deps': 'warn',
      'react-hooks/purity': 'warn',
      '@next/next/no-img-element': 'warn',
      '@typescript-eslint/no-restricted-imports': 'warn',
    },
  },
  ...compat.config({ extends: ['plugin:@nx/typescript'] }).map((config) => ({
    ...config,
    files: ['**/*.ts', '**/*.tsx'],
    rules: {},
  })),
  ...compat.config({ extends: ['plugin:@nx/javascript'] }).map((config) => ({
    ...config,
    files: ['**/*.js', '**/*.jsx'],
    rules: {},
  })),
  ...compat.config({ env: { jest: true } }).map((config) => ({
    ...config,
    files: ['**/*.spec.ts', '**/*.spec.tsx', '**/*.spec.js', '**/*.spec.jsx'],
  })),
  /**
   * Framework-agnostic `state/` and `utils/` (`.ts`/`.tsx` only).
   *
   * Prevents React/Redux in pure functions and Jotai atoms so derivations stay
   * testable without the tree. Skips `*.test.ts(x)`, `src/legacy/**`, and the
   * allowlist above. `react` / `react-redux` use core `no-restricted-imports` so
   * the global `@typescript-eslint/no-restricted-imports` list is not replaced.
   * Value `legacy/state` uses `LEGACY_STATE_VALUE_IMPORT_SYNTAX`. Thin-hook and
   * alias debt are ratcheted by `pnpm arch:check`, not by raising hook complexity here.
   */
  {
    files: ['apps/cowswap-frontend/src/**/state/**/*.{ts,tsx}', 'apps/cowswap-frontend/src/**/utils/**/*.{ts,tsx}'],
    ignores: [
      '**/*.test.ts',
      '**/*.test.tsx',
      'apps/cowswap-frontend/src/legacy/**',
      ...STATE_UTILS_FRAMEWORK_IMPORT_ALLOWLIST,
    ],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: [
            {
              name: 'react',
              message:
                'State and utils modules must stay framework-agnostic. Use pure functions or Jotai atoms (`get`/`set`) instead of React hooks or Redux.',
            },
            {
              name: 'react-redux',
              message:
                'State and utils modules must stay framework-agnostic. Use pure functions or Jotai atoms (`get`/`set`) instead of React hooks or Redux.',
            },
          ],
        },
      ],
      // Re-list shared selectors: a later no-restricted-syntax entry replaces the global one for these files.
      'no-restricted-syntax': ['error', ...SHARED_RESTRICTED_SYNTAX, ...LEGACY_STATE_VALUE_IMPORT_SYNTAX],
    },
  },
  /**
   * Soft nudge away from RTL mounts in unit tests. Hard limit (mock count +
   * render) is the `highMockRenderTests` ratchet in `pnpm arch:check`.
   */
  {
    files: ['apps/cowswap-frontend/src/**/*.test.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'warn',
        {
          paths: [
            {
              name: '@testing-library/react',
              importNames: ['render', 'renderHook'],
              message:
                'Prefer testing pure functions or Jotai atoms via createStore() in .test.ts. Only use render/renderHook for complex stateful containers or browser-API hooks.',
            },
          ],
        },
      ],
    },
  },
  { ignores: ['.next/**/*'] },
  prettierConfig,
]
