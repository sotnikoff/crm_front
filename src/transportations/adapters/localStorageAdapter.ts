import type { TransportationAdapter } from '../repositories/transportationRepository.ts'
import type { Transportation } from '../model/transportation.ts'

export function createLocalStorageAdapter(
  storage: Pick<Storage, 'getItem' | 'setItem'>,
): TransportationAdapter {
  const key = 'crm.transportations'
  const list = (): Transportation[] => JSON.parse(storage.getItem(key) ?? '[]')
  const write = (items: Transportation[]) => storage.setItem(key, JSON.stringify(items))

  return {
    list,
    create: (item) => write([...list(), item]),
    update: (item) => write(list().map((current) => current.id === item.id ? item : current)),
    delete: (id) => write(list().filter((item) => item.id !== id)),
  }
}
