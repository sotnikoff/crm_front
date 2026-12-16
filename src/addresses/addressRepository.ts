import { createDirectoryRepository } from '../directories/directoryRepository.ts'

export type Address = { id: string; name: string; counterpartyIds: string[] }

export function createAddressRepository(storage: Pick<Storage, 'getItem' | 'setItem'>) {
  const key = 'crm.addresses'
  const directory = createDirectoryRepository(storage, key, (id, fields: Omit<Address, 'id'>) => ({
    id,
    name: fields.name,
    counterpartyIds: [...new Set(fields.counterpartyIds)],
  }))

  return {
    ...directory,
    setForCounterparty(counterpartyId: string, addressIds: string[]) {
      const selected = new Set(addressIds)
      const addresses = directory.list()
      let changed = false
      for (const address of addresses) {
        const linked = address.counterpartyIds.includes(counterpartyId)
        if (linked === selected.has(address.id)) continue
        if (linked) {
          address.counterpartyIds = address.counterpartyIds.filter((id) => id !== counterpartyId)
        } else {
          address.counterpartyIds.push(counterpartyId)
        }
        changed = true
      }
      if (changed) storage.setItem(key, JSON.stringify(addresses))
    },
  }
}

export type AddressRepository = ReturnType<typeof createAddressRepository>
