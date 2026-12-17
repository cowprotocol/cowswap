import { createStore } from 'jotai/vanilla'

import { setOnBffRateLimited } from '@cowprotocol/common-utils'

import { bffRateLimitedAtom } from './bffRateLimitedAtom'

jest.mock('@cowprotocol/common-utils', () => ({
  ...jest.requireActual('@cowprotocol/common-utils'),
  setOnBffRateLimited: jest.fn(),
}))

const setOnBffRateLimitedMock = jest.mocked(setOnBffRateLimited)

describe('bffRateLimitedAtom', () => {
  it('is set by a BFF rate limit while it has readers, and stops listening without them', () => {
    const store = createStore()
    const unsubscribe = store.sub(bffRateLimitedAtom, () => undefined)

    setOnBffRateLimitedMock.mock.calls[0][0]?.()
    expect(store.get(bffRateLimitedAtom)).toBe(true)

    unsubscribe()
    expect(setOnBffRateLimitedMock).toHaveBeenLastCalledWith(null)
  })
})
