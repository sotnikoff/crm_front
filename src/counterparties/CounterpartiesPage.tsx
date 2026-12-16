import { useState } from 'react'
import { Link } from 'react-router'
import type { Counterparty, CounterpartyRepository } from './counterpartyRepository.ts'

export function CounterpartiesPage({ repository }: { repository: CounterpartyRepository }) {
  const [{ items, error }, setData] = useState<{ items: Counterparty[]; error: string }>(() => {
    try {
      return { items: repository.list(), error: '' }
    } catch {
      return { items: [], error: 'Не удалось загрузить контрагентов.' }
    }
  })

  function remove(id: string) {
    try {
      setData({ items: repository.delete(id), error: '' })
    } catch {
      setData({ items, error: 'Не удалось удалить контрагента.' })
    }
  }

  return (
    <main>
      <h1>Контрагенты</h1>
      {error && <p role="alert">{error}</p>}
      <p><Link to="/counterparties/new">Добавить контрагента</Link></p>
      {items.length > 0 ? (
        <table>
          <thead>
            <tr><th scope="col">Наименование</th><th scope="col">Действия</th></tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={item.id}>
                <th scope="row">{item.name}</th>
                <td>
                  <Link to={`/counterparties/${item.id}/edit`}>Редактировать</Link>{' '}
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
