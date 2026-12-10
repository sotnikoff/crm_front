import type { TransportationFields } from '../model/transportation.ts'

export const fields = {
  vehicle: 'Автомобиль',
  driver: 'Водитель',
  distance: 'Расстояние (км)',
  loadingWeight: 'Вес загрузки (т)',
  unloadingWeight: 'Вес разгрузки (т)',
} satisfies Record<Exclude<keyof TransportationFields, 'waybillIds' | 'driverId' | 'vehicleId'>, string>

export const fieldNames = Object.keys(fields) as (keyof typeof fields)[]
export const emptyFields: TransportationFields = {
  ...Object.fromEntries(fieldNames.map((name) => [name, ''])) as Record<keyof typeof fields, string>,
  waybillIds: [],
}

