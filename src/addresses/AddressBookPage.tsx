import { useState } from 'react'
import { Link } from 'react-router'
import { directories, readAddressBook, type AddressBookProps } from './addressBook.ts'

export function AddressBookPage(props: AddressBookProps) {
  const { kind } = props
  const directory = directories[kind]
  const [{ items, options, error }, setData] = useState(() => {
    try {
      return { ...readAddressBook(props), error: '' }
    } catch {
      return { items: [], options: [], error: 'Не удалось загрузить справочник.' }
    }
  })
  const names = new Map(options.map((entry) => [entry.id, entry.name]))

  function remove(id: string) {
    try {
      props[kind].delete(id)
      setData({ ...readAddressBook(props), error: '' })
    } catch {
      setData((current) => ({ ...current, error: 'Не удалось удалить запись.' }))
    }
  }

  return (
    <main>
      <h1>{directory.title}</h1>
      {error && <p role="alert">{error}</p>}
      <p><Link to={`/${kind}/new`}>{directory.add}</Link></p>
      {items.length > 0 ? (
        <table>
          <thead>
            <tr>
              <th scope="col">{directory.field}</th>
              <th scope="col">{directories[directory.related].title}</th>
              <th scope="col">Действия</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={item.id}>
                <th scope="row">{item.name}</th>
                <td>
                  {item.relatedIds.map((id) => (
                    <div key={id}><Link to={`/${directory.related}/${id}/edit`}>{names.get(id)}</Link></div>
                  ))}
                </td>
                <td>
                  <Link to={`/${kind}/${item.id}/edit`}>Редактировать</Link>{' '}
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
