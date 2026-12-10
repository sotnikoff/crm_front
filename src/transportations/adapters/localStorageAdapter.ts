import type { TransportationAdapter } from '../repositories/transportationRepository.ts'
import type { Transportation } from '../model/transportation.ts'

type StoredTransportation = Omit<Transportation, 'id' | 'loadingWeight' | 'unloadingWeight' | 'waybillIds'> & {
  waybillIds?: string[]
  id: string | number
  cargo?: string
  loadingWeight?: string
  unloadingWeight?: string
  netWeight?: string
}

export function createLocalStorageAdapter(
  storage: Pick<Storage, 'getItem' | 'setItem'>,
): TransportationAdapter {
  const key = 'crm.transportations'
  const counterKey = `${key}.lastId`
  const write = (items: Transportation[]) => storage.setItem(key, JSON.stringify(items))
  const list = (): Transportation[] => {
    const items: StoredTransportation[] = JSON.parse(storage.getItem(key) ?? '[]')
    let lastId = items.reduce((max, item) => typeof item.id === 'number' ? Math.max(max, item.id) : max,
      Number(storage.getItem(counterKey) ?? 0))
    const migrated = items.map(({ cargo: _cargo, netWeight, ...item }) => ({
      ...item,
      id: typeof item.id === 'number' ? item.id : ++lastId,
      loadingWeight: item.loadingWeight ?? netWeight ?? '',
      unloadingWeight: item.unloadingWeight ?? '',
      waybillIds: item.waybillIds ?? [],
    }))
    if (items.some((item) => typeof item.id === 'string')) {
      storage.setItem(counterKey, String(lastId))
      write(migrated)
    }
    return migrated
  }

  return {
    list,
    create: (item) => {
      const items = list()
      const id = items.reduce((max, item) => Math.max(max, item.id),
        Number(storage.getItem(counterKey) ?? 0)) + 1
      storage.setItem(counterKey, String(id))
      write([...items, { ...item, id }])
    },
    update: (item) => write(list().map((current) => current.id === item.id ? item : current)),
    delete: (id) => write(list().filter((item) => item.id !== id)),
  }
}
