import { createDirectoryRepository } from '../directories/directoryRepository.ts'

export type Counterparty = { id: string; name: string }

export function createCounterpartyRepository(storage: Pick<Storage, 'getItem' | 'setItem'>) {
  return createDirectoryRepository(storage, 'crm.counterparties', (id, name) => ({ id, name }))
}

export type CounterpartyRepository = ReturnType<typeof createCounterpartyRepository>
