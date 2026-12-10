import { createDirectoryRepository } from '../directories/directoryRepository.ts'

export type NomenclatureItem = { id: string; name: string }

export function createNomenclatureRepository(storage: Pick<Storage, 'getItem' | 'setItem'>) {
  return createDirectoryRepository(storage, 'crm.nomenclature', (id, name) => ({ id, name }))
}

export type NomenclatureRepository = ReturnType<typeof createNomenclatureRepository>
