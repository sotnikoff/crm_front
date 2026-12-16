import { createDirectoryRepository } from '../directories/directoryRepository.ts'
import { createAddressRepository } from '../addresses/addressRepository.ts'

export type Counterparty = { id: string; name: string }

export function createCounterpartyRepository(
  storage: Pick<Storage, 'getItem' | 'setItem'>,
  addresses = createAddressRepository(storage),
) {
  const key = 'crm.counterparties'
  const directory = createDirectoryRepository(storage, key, (id, name) => ({ id, name }))

  function updateLinks(id: string, addressIds: string[], previous: string | null) {
    try {
      addresses.setForCounterparty(id, addressIds)
    } catch (error) {
      storage.setItem(key, previous ?? '[]')
      throw error
    }
  }

  return {
    list: directory.list,
    save(id: string | null, name: string, addressIds?: string[]) {
      const previous = storage.getItem(key)
      const items = directory.save(id, name)
      if (addressIds) updateLinks(id ?? items[items.length - 1].id, addressIds, previous)
      return items
    },
    delete(id: string) {
      const previous = storage.getItem(key)
      const items = directory.delete(id)
      updateLinks(id, [], previous)
      return items
    },
  }
}

export type CounterpartyRepository = ReturnType<typeof createCounterpartyRepository>
