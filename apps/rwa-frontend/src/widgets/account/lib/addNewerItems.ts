export interface ItemsSnapshot<T> {
  items: T[]
  updatedAt: number
}

export function addNewerItems<T>(
  current: ItemsSnapshot<T>,
  others: ItemsSnapshot<T>[],
  getId: (item: T) => string,
  compare: (a: T, b: T) => number,
): T[] {
  const itemsById = new Map(current.items.map((item) => [getId(item), item]))

  for (const { items, updatedAt } of others) {
    if (updatedAt <= current.updatedAt) continue

    for (const item of items) {
      if (!itemsById.has(getId(item))) itemsById.set(getId(item), item)
    }
  }

  if (itemsById.size === current.items.length) return current.items

  return [...itemsById.values()].sort(compare)
}
