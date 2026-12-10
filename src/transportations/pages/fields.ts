import type { TransportationFields } from '../model/transportation.ts'

export const fields = {
  vehicle: 'Автомобиль',
  driver: 'Водитель',
  loadingAddress: 'Адрес погрузки',
  unloadingAddress: 'Адрес разгрузки',
  consignor: 'Грузоотправитель',
  consignee: 'Грузополучатель',
  distance: 'Расстояние (км)',
  cargo: 'Наименование груза',
  netWeight: 'Вес нетто (т)',
} satisfies Record<keyof TransportationFields, string>

export const fieldNames = Object.keys(fields) as (keyof TransportationFields)[]
export const emptyFields = Object.fromEntries(fieldNames.map((name) => [name, ''])) as TransportationFields

