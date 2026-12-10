import { useState } from 'react'
import { Link } from 'react-router'
import type { Vehicle, VehicleRepository } from './vehicleRepository.ts'

export function VehiclesPage({ repository }: { repository: VehicleRepository }) {
  const [{ items, error }, setData] = useState<{ items: Vehicle[]; error: string }>(() => {
    try {
      return { items: repository.list(), error: '' }
    } catch {
      return { items: [], error: 'Не удалось загрузить автомобили.' }
    }
  })

  function remove(id: string) {
    try {
      setData({ items: repository.delete(id), error: '' })
    } catch {
      setData({ items, error: 'Не удалось удалить автомобиль.' })
    }
  }

  return (
    <main>
      <h1>Автомобили</h1>
      {error && <p role="alert">{error}</p>}
      <p><Link to="/vehicles/new">Добавить автомобиль</Link></p>
      {items.length > 0 ? (
        <table>
          <thead>
            <tr><th scope="col">Госномер</th><th scope="col">Действия</th></tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={item.id}>
                <th scope="row">{item.name}</th>
                <td>
                  <Link to={`/vehicles/${item.id}/edit`}>Редактировать</Link>{' '}
                  <button type="button" onClick={() => remove(item.id)}>Удалить</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : !error && <p>Справочник пока пуст.</p>}
    </main>
  )
}
