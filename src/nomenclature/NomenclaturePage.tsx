import { useState } from 'react'
import { Link } from 'react-router'
import type { NomenclatureItem, NomenclatureRepository } from './nomenclatureRepository.ts'

export function NomenclaturePage({ repository }: { repository: NomenclatureRepository }) {
  const [{ items, error }, setData] = useState<{ items: NomenclatureItem[]; error: string }>(() => {
    try {
      return { items: repository.list(), error: '' }
    } catch {
      return { items: [], error: 'Не удалось загрузить номенклатуру.' }
    }
  })

  function remove(id: string) {
    try {
      setData({ items: repository.delete(id), error: '' })
    } catch {
      setData({ items, error: 'Не удалось удалить позицию.' })
    }
  }

  return (
    <main>
      <h1>Номенклатура</h1>
      {error && <p role="alert">{error}</p>}
      <p><Link to="/nomenclature/new">Создать номенклатуру</Link></p>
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
                  <Link to={`/nomenclature/${item.id}/edit`}>Редактировать</Link>{' '}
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
