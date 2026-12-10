import type { Transportation } from '../model/transportation.ts'

export interface TransportationAdapter {
  list(): Transportation[]
  create(item: Transportation): void
  update(item: Transportation): void
  delete(id: string): void
}

export function createTransportationRepository(adapter: TransportationAdapter) {
  return {
    list: () => adapter.list(),
    create: (item: Transportation) => adapter.create(item),
    update: (item: Transportation) => adapter.update(item),
    delete: (id: string) => adapter.delete(id),
  }
}

export type TransportationRepository = ReturnType<typeof createTransportationRepository>
