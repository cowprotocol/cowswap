import { addNewerItems, type ItemsSnapshot } from './addNewerItems'

function add(current: ItemsSnapshot<string>, others: ItemsSnapshot<string>[]): string[] {
  return addNewerItems(
    current,
    others,
    (item) => item,
    (a, b) => b.localeCompare(a),
  )
}

describe('addNewerItems', () => {
  it('adds the missing items of a newer snapshot in order', () => {
    expect(add({ items: ['a'], updatedAt: 1 }, [{ items: ['a', 'b'], updatedAt: 2 }])).toEqual(['b', 'a'])
  })

  it('ignores an older snapshot', () => {
    const items = ['a']

    expect(add({ items, updatedAt: 2 }, [{ items: ['b'], updatedAt: 1 }])).toBe(items)
  })
})
