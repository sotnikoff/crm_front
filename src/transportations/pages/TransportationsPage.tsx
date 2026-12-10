import { useState } from 'react'
import { Link } from 'react-router'
import { fields, fieldNames } from './fields.ts'
import type { TransportationRepository } from '../repositories/transportationRepository.ts'
import type { Transportation } from '../model/transportation.ts'

export function TransportationsPage({ repository }: { repository: TransportationRepository }) {
  const [{ items, error }, setData] = useState<{ items: Transportation[]; error: string }>(() => {
    try {
      return { items: repository.list(), error: '' }
    } catch {
      return { items: [], error: 'Не удалось загрузить рейсы.' }
    }
  })

  function remove(id: number) {
    try {
      repository.delete(id)
      setData({ items: repository.list(), error: '' })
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
              <th scope="col">Действия</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={item.id}>
                <td>{item.id}</td>
                {fieldNames.map((name) => <td key={name}>{item[name]}</td>)}
                <td>
                  <Link to={`/trips/${item.id}/edit`}>Редактировать</Link>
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
