import type { Transportation, TransportationFields } from '../model/transportation.ts'

export interface TransportationAdapter {
  list(): Transportation[]
  create(item: TransportationFields): void
  update(item: Transportation): void
  delete(id: number): void
}

export function createTransportationRepository(adapter: TransportationAdapter) {
  return {
    list: () => adapter.list(),
    create: (item: TransportationFields) => adapter.create(item),
    update: (item: Transportation) => adapter.update(item),
    delete: (id: number) => adapter.delete(id),
  }
}

export type TransportationRepository = ReturnType<typeof createTransportationRepository>
