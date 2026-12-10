import { createDirectoryRepository } from '../directories/directoryRepository.ts'

export type Vehicle = { id: string; name: string }

export function createVehicleRepository(storage: Pick<Storage, 'getItem' | 'setItem'>) {
  return createDirectoryRepository(storage, 'crm.vehicles', (id, name) => ({ id, name }))
}

export type VehicleRepository = ReturnType<typeof createVehicleRepository>
