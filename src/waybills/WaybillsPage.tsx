import { useState } from 'react'
import { Link } from 'react-router'
import { deliveryFields, deliveryKeys, type Waybill, type WaybillRepository } from './waybillRepository.ts'

export function WaybillsPage({ repository }: { repository: WaybillRepository }) {
  const [{ items, error }, setData] = useState<{ items: Waybill[]; error: string }>(() => {
    try {
      return { items: repository.list(), error: '' }
    } catch {
      return { items: [], error: 'Не удалось загрузить накладные.' }
    }
  })

  function remove(id: string) {
    try {
      setData({ items: repository.delete(id), error: '' })
    } catch {
      setData({ items, error: 'Не удалось удалить накладную.' })
    }
  }

  return (
    <main>
      <h1>Накладные</h1>
      {error && <p role="alert">{error}</p>}
      <p><Link to="/waybills/new">Создать накладную</Link></p>
      {items.length > 0 ? (
        <table>
          <thead>
            <tr>
              <th scope="col">Номер накладной</th>
              {deliveryKeys.map((key) => <th key={key} scope="col">{deliveryFields[key]}</th>)}
              <th scope="col">Действия</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={item.id}>
                <th scope="row">{item.number}</th>
                {deliveryKeys.map((key) => <td key={key}>{item[key]}</td>)}
                <td>
                  <Link to={`/waybills/${item.id}/edit`}>Редактировать</Link>{' '}
                  <button type="button" onClick={() => remove(item.id)}>Удалить</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : !error && <p>Накладных пока нет.</p>}
    </main>
  )
}
