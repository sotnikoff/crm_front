import { createDirectoryRepository } from '../directories/directoryRepository.ts'

type WaybillLine = { nomenclatureId: string; quantity: number }
export const deliveryFields = {
  loadingAddress: 'Адрес погрузки',
  unloadingAddress: 'Адрес разгрузки',
  consignor: 'Грузоотправитель',
  consignee: 'Грузополучатель',
}
export const deliveryKeys = Object.keys(deliveryFields) as (keyof typeof deliveryFields)[]
export type Waybill = {
  id: string
  number: string
  consignorId?: string
  consigneeId?: string
  loadingAddressId?: string
  unloadingAddressId?: string
  lines?: WaybillLine[]
} & Partial<Record<keyof typeof deliveryFields, string>>

export function createWaybillRepository(storage: Pick<Storage, 'getItem' | 'setItem'>) {
  return createDirectoryRepository(storage, 'crm.waybills', (id, fields: Omit<Waybill, 'id'>) => ({ id, ...fields }))
}

export type WaybillRepository = ReturnType<typeof createWaybillRepository>
