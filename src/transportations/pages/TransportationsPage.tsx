import { useState } from 'react'
import type { DriverRepository } from '../../drivers/driverRepository.ts'
import type { VehicleRepository } from '../../vehicles/vehicleRepository.ts'
import { Link } from 'react-router'
import { fields, fieldNames } from './fields.ts'
import type { TransportationRepository } from '../repositories/transportationRepository.ts'
import type { Transportation } from '../model/transportation.ts'
import type { WaybillRepository } from '../../waybills/waybillRepository.ts'

export function TransportationsPage({ repository, waybills, drivers, vehicles }: {
  repository: TransportationRepository; waybills: WaybillRepository; drivers: DriverRepository; vehicles: VehicleRepository
}) {
  function listTrips() {
    const driverNames = new Map(drivers.list().map((entry) => [entry.id, entry.name]))
    const vehicleNames = new Map(vehicles.list().map((entry) => [entry.id, entry.name]))
    return repository.list().map((trip) => ({
      ...trip,
      driver: driverNames.get(trip.driverId ?? '') ?? trip.driver,
      vehicle: vehicleNames.get(trip.vehicleId ?? '') ?? trip.vehicle,
    }))
  }
  const [{ items, numbers, error }, setData] = useState(() => {
    try {
      return { items: listTrips(), numbers: new Map(waybills.list().map((bill) => [bill.id, bill.number])), error: '' }
    } catch {
      return { items: [] as Transportation[], numbers: new Map<string, string>(), error: 'Не удалось загрузить рейсы.' }
    }
  })

  function remove(id: number) {
    try {
      repository.delete(id)
      setData({ items: listTrips(), numbers, error: '' })
    } catch {
      setData((current) => ({ ...current, error: 'Не удалось удалить рейс.' }))
    }
  }

  return (
    <main>
      <h1>Рейсы</h1>
      {error && <p role="alert">{error}</p>}
      <p><Link to="/trips/new">Создать рейс</Link></p>
      {items.length === 0 ? <p>Рейсов пока нет.</p> : (
        <table>
          <thead>
            <tr>
              <th scope="col">Номер рейса</th>
              {fieldNames.map((name) => <th key={name} scope="col">{fields[name]}</th>)}
              <th scope="col">Накладные</th>
              <th scope="col">Действия</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={item.id}>
                <th scope="row">{item.id}</th>
                {fieldNames.map((name) => <td key={name}>{item[name]}</td>)}
                <td>{item.waybillIds.map((id) => numbers.get(id) ?? 'Удалённая накладная').join(', ')}</td>
                <td>
                  <Link to={`/trips/${item.id}/edit`}>Редактировать</Link>{' '}
                  <button type="button" onClick={() => remove(item.id)}>Удалить</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </main>
  )
}
