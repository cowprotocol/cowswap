import { normalizeError } from '@cowprotocol/common-utils'
import { localForageJotai } from '@cowprotocol/core'
import { SupportedChainId } from '@cowprotocol/cow-sdk'

import { ListState, TokenListsByChainState } from '../../types'
import { getListStorageKey, getSourceAsKey } from '../../utils/getSourceAsKey'

interface RetiredListsStep {
  oldKey: string
  newKey: string
  retiredSources: string[]
  retiredPrefixes?: string[]
  scopeWidgetLists?: boolean
}

/**
 * `getSourceAsKey` drops the git ref of a GitHub raw URL, so one entry covers every pin of that file.
 * It only normalizes GitHub raw URLs, so for `files.cow.fi` an old and a new name are different keys
 * and `dropRepinnedDuplicates` cannot pair them up.
 */
const MIGRATION_LOCK_NAME = 'migrateRetiredTokenLists'

const STEPS: RetiredListsStep[] = [
  {
    // The migrated default lists are loaded from the CoW CDN; retain other sources.
    oldKey: 'allTokenListsInfoAtom:v6',
    newKey: 'allTokenListsInfoAtom:v7',
    retiredSources: [],
    retiredPrefixes: [
      'https://raw.githubusercontent.com/cowprotocol/token-lists/main/src/public/',
      'https://raw.githubusercontent.com/cowprotocol/token-lists/refs/heads/main/src/public/',
    ],
  },
  {
    // `NearSolana.json` was retired, the other two were renamed to the `<Category>.<chainId>.json` convention
    oldKey: 'allTokenListsInfoAtom:v7',
    newKey: 'allTokenListsInfoAtom:v8',
    retiredSources: [
      'https://files.cow.fi/token-lists/NearSolana.json',
      'https://files.cow.fi/token-lists/SolanaDefault.json',
      'https://files.cow.fi/token-lists/SolanaRwa.json',
    ],
  },
  {
    // Issuer RWA lists, replaced by the per-chain `CoinGeckoRwa.<chainId>.json` lists
    oldKey: 'allTokenListsInfoAtom:v8',
    newKey: 'allTokenListsInfoAtom:v9',
    retiredSources: [
      'https://raw.githubusercontent.com/ondoprotocol/cowswap-global-markets-token-list/main/tokenlist.json',
      'https://raw.githubusercontent.com/backed-fi/cowswap-xstocks-tokenlist/main/tokenlist.json',
      'https://raw.githubusercontent.com/InverterNetwork/brix-token-list/main/tokenlist.json',
      'https://raw.githubusercontent.com/afahdenCB/coinbase-tokenized-stocks/main/CowSwap.json',
      'https://raw.githubusercontent.com/ST0x-Technology/st0x.registry/main/token-lists/base.json',
      'https://raw.githubusercontent.com/reserve-protocol/dtf-interface/main/packages/dtf-catalog/tokenlists/index-dtf/restricted/bnb.tokenlist.json',
      'https://files.cow.fi/token-lists/Rwa.1000000001.json',
    ],
  },
  {
    oldKey: 'allTokenListsInfoAtom:v9',
    newKey: 'allTokenListsInfoAtom:v10',
    retiredSources: [],
    scopeWidgetLists: true,
  },
]

/**
 * Drops retired list sources from stored lists state, one key bump per step.
 *
 * Nothing prunes a stored list when its source leaves the config: `upsertListsAtom` spreads the stored
 * state back in, and `dropRepinnedDuplicates` only collapses sources sharing a key. Left behind, a
 * retired list keeps rendering in the lists manager with the tokens it held when it was removed.
 *
 * Done as a key bump rather than an in-place rewrite because `listsStatesByChainAtom` loads with
 * `getOnInit` and is re-persisted wholesale on upsert, so a write behind jotai's back is clobbered by
 * the in-memory copy read before it. Nothing has read the new key yet, so there is nothing to clobber.
 *
 * A step no-ops once its key or any later one exists, so it is safe to call on every load: an older
 * build, or a tab still running one, writes the old key again, and migrating that a second time would
 * put its stale state over everything the user has changed since. Retain v9 for rollback to the
 * previous build. This snapshot does not synchronize changes made by older tabs after migration.
 *
 * Held under a cross-tab lock: two tabs opened together could otherwise both pass the existence check,
 * and the slower one would write its snapshot over the state the faster one has already initialized.
 */
export async function migrateRetiredTokenLists(): Promise<string | void> {
  return withMigrationLock(async () => {
    for (let index = 0; index < STEPS.length; index++) {
      const laterKeys = STEPS.slice(index).map((step) => step.newKey)

      const fallback = await runStep(STEPS[index], laterKeys)
      if (fallback !== undefined) {
        const converted = STEPS.slice(index + 1).reduce((state, step) => migrateChainStates(state, step), fallback)
        return JSON.stringify(converted)
      }
    }
    return undefined
  })
}

function isListsStateShape(value: unknown): value is Partial<TokenListsByChainState> {
  if (!isPlainObject(value)) return false

  return Object.values(value).every(
    (chainState) =>
      chainState === null ||
      chainState === undefined ||
      (isPlainObject(chainState) &&
        Object.values(chainState).every((listState) => listState === 'deleted' || isPlainObject(listState))),
  )
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function migrateChainStates(
  stored: Partial<TokenListsByChainState>,
  { retiredSources, retiredPrefixes, scopeWidgetLists }: RetiredListsStep,
): Partial<TokenListsByChainState> {
  const retiredKeys = new Set(retiredSources.map(getSourceAsKey))
  const migrated: Partial<TokenListsByChainState> = {}

  for (const chainIdStr of Object.keys(stored)) {
    const chainId = Number(chainIdStr) as SupportedChainId
    const chainState = stored[chainId]

    if (!chainState) continue

    const newChainState: { [source: string]: ListState | 'deleted' } = {}

    for (const [source, listState] of Object.entries(chainState)) {
      if (!retiredKeys.has(getSourceAsKey(source)) && !retiredPrefixes?.some((prefix) => source.startsWith(prefix))) {
        const key =
          scopeWidgetLists && listState !== 'deleted' && typeof listState.widgetAppCode === 'string'
            ? getListStorageKey(source, listState.widgetAppCode)
            : source
        newChainState[key] = listState
      }
    }

    migrated[chainId] = newChainState
  }

  return migrated
}

function parseStoredLists(raw: string, key: string): Partial<TokenListsByChainState> | undefined {
  try {
    const stored: unknown = JSON.parse(raw)
    if (isListsStateShape(stored)) return stored
  } catch (err: unknown) {
    const error = normalizeError(err)
    console.error(`[Migration] Invalid JSON in ${key}:`, error)
    return
  }
  console.error(`[Migration] Unexpected shape of ${key}, leaving it in place`)
  return undefined
}

async function runStep(step: RetiredListsStep, laterKeys: string[]): Promise<Partial<TokenListsByChainState> | void> {
  const { oldKey, newKey, scopeWidgetLists } = step
  for (const key of laterKeys) {
    if (await localForageJotai.getItem(key)) return
  }
  const storedRaw = await localForageJotai.getItem<string>(oldKey)
  if (!storedRaw) return
  const stored = parseStoredLists(storedRaw, oldKey)
  if (!stored) return

  const converted = migrateChainStates(stored, step)
  try {
    await localForageJotai.setItem(newKey, JSON.stringify(converted))
  } catch (err: unknown) {
    const error = normalizeError(err)
    // Do not allow startup to replace uncopied preferences with an empty v10 map.
    console.error(`[Migration] Failed to write ${newKey}, using converted preferences:`, error)
    return converted
  }
  if (!scopeWidgetLists) {
    try {
      await localForageJotai.removeItem(oldKey)
    } catch (err: unknown) {
      const error = normalizeError(err)
      console.error(`[Migration] Could not clean up ${oldKey}:`, error)
    }
  }
  return undefined
}

async function withMigrationLock<T>(run: () => Promise<T>): Promise<T> {
  const locks = typeof navigator === 'undefined' ? undefined : navigator.locks
  return locks ? locks.request(MIGRATION_LOCK_NAME, run) : run()
}
