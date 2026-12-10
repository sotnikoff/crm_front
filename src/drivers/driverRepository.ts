import { createDirectoryRepository } from '../directories/directoryRepository.ts'

export type Driver = { id: string; name: string }

export function createDriverRepository(storage: Pick<Storage, 'getItem' | 'setItem'>) {
  return createDirectoryRepository(storage, 'crm.drivers', (id, name) => ({ id, name }))
}

export type DriverRepository = ReturnType<typeof createDriverRepository>
