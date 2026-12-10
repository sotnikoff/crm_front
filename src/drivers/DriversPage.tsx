import { useState } from 'react'
import { Link } from 'react-router'
import type { Driver, DriverRepository } from './driverRepository.ts'

export function DriversPage({ repository }: { repository: DriverRepository }) {
  const [{ items, error }, setData] = useState<{ items: Driver[]; error: string }>(() => {
    try {
      return { items: repository.list(), error: '' }
    } catch {
      return { items: [], error: 'Не удалось загрузить водителей.' }
    }
  })

  function remove(id: string) {
    try {
      setData({ items: repository.delete(id), error: '' })
    } catch {
      setData({ items, error: 'Не удалось удалить водителя.' })
    }
  }

  return (
    <main>
      <h1>Водители</h1>
      {error && <p role="alert">{error}</p>}
      <p><Link to="/drivers/new">Добавить водителя</Link></p>
      {items.length > 0 ? (
        <table>
          <thead>
            <tr><th scope="col">ФИО</th><th scope="col">Действия</th></tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={item.id}>
                <th scope="row">{item.name}</th>
                <td>
                  <Link to={`/drivers/${item.id}/edit`}>Редактировать</Link>{' '}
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
