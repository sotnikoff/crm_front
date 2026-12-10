export function createDirectoryRepository<T extends { id: string }, Value = string>(
  storage: Pick<Storage, 'getItem' | 'setItem'>,
  key: string,
  makeItem: (id: string, value: Value) => T,
) {
  const list = (): T[] => JSON.parse(storage.getItem(key) ?? '[]')
  const write = (items: T[]) => storage.setItem(key, JSON.stringify(items))

  return {
    list,
    save(id: string | null, value: Value) {
      const items = list()
      if (id === null) {
        items.push(makeItem(crypto.randomUUID(), value))
      } else {
        const item = items.find((item) => item.id === id)
        if (!item) throw new Error('Запись не найдена.')
        Object.assign(item, makeItem(id, value))
      }
      write(items)
      return items
    },
    delete(id: string) {
      const items = list().filter((item) => item.id !== id)
      write(items)
      return items
    },
  }
}
