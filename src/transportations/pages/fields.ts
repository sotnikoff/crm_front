import type { TransportationFields } from '../model/transportation.ts'

export const fields = {
  documentNumber: 'ТТН/ТрН',
  documentDate: 'Дата ТТН/ТрН',
  vehicle: 'Автомобиль',
  driver: 'Водитель',
  loadingAddress: 'Адрес погрузки',
  unloadingAddress: 'Адрес разгрузки',
  consignee: 'Грузополучатель',
  distance: 'Расстояние (км)',
  cargo: 'Наименование груза',
  netWeight: 'Вес нетто (т)',
} satisfies Record<keyof TransportationFields, string>

export const fieldNames = Object.keys(fields) as (keyof TransportationFields)[]
export const emptyFields = Object.fromEntries(fieldNames.map((name) => [name, ''])) as TransportationFields

